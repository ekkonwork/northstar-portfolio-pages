/* A deliberately narrow WebGL reader for the original single-mesh Blender exports.
 * Only the hardcoded inline atlases and fixed, same-origin bin files are supported.
 */
(()=>{
  'use strict';
  const files=Object.freeze({
    arc:'media/furniture/arc.glb',meridian:'media/accessories/meridian.glb',
    vela:'media/vela/vela.glb',pull:'media/fashion/pull.glb',vyra:'media/soda/vyra.glb','vyra-peach':'media/soda/vyra-peach.glb'
  });
  let offline=Promise.resolve();
  async function getBuffer(stem){
    // Local file origins cannot fetch sibling GLBs. Same bytes, packaged as a lazy script.
    if(location.protocol==='file:'){
      const next=offline.then(()=>new Promise((resolve,reject)=>{
        const js=document.createElement('script');js.src='js/'+stem+'-offline.js';
        js.onload=()=>{
          try{const b=atob(window.EXHIBIT_GLB);delete window.EXHIBIT_GLB;resolve(Uint8Array.from(b,c=>c.charCodeAt(0)).buffer);}
          catch(e){reject(e);}
          js.remove();
        };
        js.onerror=reject;document.head.append(js);
      }));
      offline=next.then(()=>{},()=>{});return next;
    }
    const response=await fetch(files[stem],{credentials:'omit'});
    if(!response.ok)throw Error('Missing model');
    return response.arrayBuffer();
  }
  function glb(buffer){
    const header=new DataView(buffer);
    if(header.getUint32(0,true)!==0x46546c67||header.getUint32(4,true)!==2)throw Error('Expected binary glTF 2.0');
    const jsonLength=header.getUint32(12,true),offset=28+jsonLength;
    const desc=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,jsonLength)));
    function view(id){
      const v=desc.bufferViews[id];return new Uint8Array(buffer,offset+(v.byteOffset||0),v.byteLength);
    }
    return {desc,view};
  }
  async function atlas(gl,{desc,view}){
    const image=desc.images[0];
    const url=URL.createObjectURL(new Blob([view(image.bufferView)],{type:image.mimeType}));
    const tex=new Image();tex.src=url;
    try{await tex.decode();}finally{URL.revokeObjectURL(url);}
    const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    if(!(tex.width&(tex.width-1))&&!(tex.height&(tex.height-1))){
      gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    }
    return texture;
  }
  async function open(canvas,stem,{installation=false}={}){
    if(!Object.hasOwn(files,stem))throw Error('Unknown exhibit');
    const watch=stem==='meridian',lamp=stem==='vela',chair=stem==='arc';
    const metal=watch||stem==='pull'||stem==='vyra';
    const gl=canvas.getContext('webgl',{antialias:true,alpha:true,depth:true,powerPreference:'low-power'});
    if(!gl)throw Error('No WebGL');
    const {desc,view}=glb(await getBuffer(stem));
    const texture=await atlas(gl,{desc,view});
    // The geometry and atlas never change. Optional, checked group IDs move the
    // same physical parts before projection, including the corresponding normals.
    let rig=null;
    try{rig=window.NorthstarParts?.bind(stem,desc)||null;}
    catch(_){ /* A stale sidecar must not disable the static viewer. */ }
    let peachTexture=null,peachRequest=null;
    const vert=`
      precision highp float;
      attribute vec3 position;
      attribute vec3 normal;
      attribute vec2 uv;
      uniform vec3 eye;
      uniform vec3 center;
      uniform vec3 right;
      uniform vec2 projection;
      uniform float distanceToEye;
      uniform float rollAngle;
      ${rig?.declare||''}
      varying vec3 vWorld;
      varying vec3 vNormal;
      varying vec2 vUV;
      void main(){
        mat4 pose=mat4(1.);
        ${rig?.select||''}
        vec3 moved=(pose*vec4(position,1.)).xyz;
        vec3 local=moved-center;
        float z=distanceToEye-dot(local,eye);
        vec2 screen=vec2(dot(local,right),dot(local,cross(eye,right)));
        float c=cos(rollAngle),s=sin(rollAngle);
        screen=mat2(c,s,-s,c)*screen;
        gl_Position=vec4(screen*projection,z*1.005-.1,z);
        vWorld=moved;
        vNormal=mat3(pose)*normal;
        vUV=uv;
      }`;
    const frag=`
      precision highp float;
      uniform sampler2D albedo;
      uniform float distanceToEye;
      uniform vec3 eye;
      uniform vec3 center;
      uniform vec2 surface;
      uniform float metalStudio;
      uniform float floorPass;
      uniform float railGap;
      uniform float lamp;
      uniform float brightness;
      uniform float shade;
      uniform vec3 finish;
      varying vec3 vWorld;
      varying vec3 vNormal;
      varying vec2 vUV;
      void main(){
        if(floorPass>1.5){
          // A dark unlit well just under the lid. The lightweight GLB omits
          // this normally hidden surface, exposed as the scored panel folds in.
          gl_FragColor=vec4(.12941,.03529,.06667,1.);
          return;
        }
        if(floorPass>0.5){
          vec2 offset=vWorld.xz;
          if(lamp>.5){
            vec2 d=abs(offset)-vec2(.124,.041);
            float border=length(max(d,vec2(0.)))+min(max(d.x,d.y),0.)-.031;
            float floorShadow=.38*exp(-155.*max(border,0.))+.3*exp(-21.*max(border,0.));
            gl_FragColor=vec4(.155,.085,.026,floorShadow);
            return;
          }
          vec2 contact=abs(offset)-vec2(.376+railGap,.363);
          float broad=exp(-4.2*dot(offset,offset));
          float diffuseShadow=exp(-13.0*dot(offset,offset));
          float foot=exp(-68.*length(contact));
          gl_FragColor=vec4(.15,.105,.055,.20*broad+.23*diffuseShadow+.48*foot);
          return;
        }
        vec3 al=texture2D(albedo,vUV).rgb*finish;
        vec3 n=normalize(vNormal);if(!gl_FrontFacing)n=-n;
        vec3 V=normalize(eye*distanceToEye-(vWorld-center));
        vec3 L=normalize(vec3(-.6,.91,.7));
        vec3 rim=normalize(vec3(.8,.75,-.4));
        float a=max(0.,dot(n,L));
        float b=max(0.,dot(n,rim));
        float hemi=.58+.16*n.y;
        float ao=mix(smoothstep(.0,.32,vWorld.y),1.,metalStudio);
        vec3 diffuse=al*(hemi+.34*a+.20*b)*(.81+.19*ao);
        float shiny=pow(max(0.,dot(n,normalize(V+L))),mix(95.,6.,surface.y));
        float edge=pow(1.-clamp(dot(n,V),0.,1.),4.);
        vec3 spec=mix(vec3(1.,.945,.84),al,surface.x);
        vec3 color=diffuse+spec*((.3+surface.x*.5)*shiny+.19*edge)*(1.-surface.y);
        if(metalStudio>.5){
          vec3 ray=reflect(-V,n);
          vec3 lightCard=normalize(vec3(-.84,.38,.41));
          float card=smoothstep(.1,.92,dot(ray,lightCard));
          float strip=1.-smoothstep(.10,.19+surface.y*.25,abs(dot(ray,normalize(vec3(.91,.18,-.21)))-.15));
          float edgeLight=1.-smoothstep(.0,.135+surface.y*.24,abs(ray.y-.73));
          float env=.64+.18*ray.y+.35*card+(.33*strip+.36*edgeLight)*(1.-surface.y);
          color=mix(color,al*env+spec*(.08*edge+.25*shiny),.75*surface.x);
          // Bright panels and a dark flag make the polished watch rim read as
          // metal, without washing out the printed dial or the baked fabric.
          if(surface.x>.7){
            float rough=surface.y;
            float sky=smoothstep(-.44,.72,ray.y);
            float west=1.-smoothstep(.055,.105+rough*.25,abs(dot(ray,normalize(vec3(.86,-.14,.36)))+.53));
            float floorLine=1.-smoothstep(.025,.079+rough*.16,abs(ray.y+.24));
            float fill=.28+.38*sky+.34*card+(.63*strip+.72*edgeLight+1.12*west+.25*floorLine)*(1.-rough);
            vec3 radiance=al*fill+vec3(.11,.095,.082)*(shiny+edge);
            vec3 high=max(radiance-vec3(.78),vec3(0.));
            vec3 soft=min(vec3(.78),radiance)+vec3(.24)*(1.-exp(-high*4.3));
            color=mix(color,soft,smoothstep(.70,.99,surface.x)*.82);
          }
        }
        if(lamp>.5){
          vec3 bulb=vec3(0.,.2335,0.);
          vec3 delta=bulb-vWorld;
          float incidence=max(dot(normalize(delta),n),0.);
          float spill=incidence/(1.+80.*dot(delta,delta));
          vec3 glow=vec3(1.,.693,.327);
          vec3 room=color*(1.-.24*brightness)+brightness*spill*glow*(.59+.47*al);
          vec3 opal=mix(color,glow*(1.025+.21*al.r+.103*dot(n,V))+.07*color,brightness);
          color=mix(room,opal,shade);
        }
        gl_FragColor=vec4(color,1.);
      }`;
    function compile(type,src){
      const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('Unsupported shader: '+gl.getShaderInfoLog(s));return s;
    }
    const program=gl.createProgram();
    const vs=compile(gl.VERTEX_SHADER,vert),fs=compile(gl.FRAGMENT_SHADER,frag);
    gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Unsupported program: '+gl.getProgramInfoLog(program));
    gl.deleteShader(vs);gl.deleteShader(fs);gl.useProgram(program);
    function upload(type,values){
      const b=gl.createBuffer();gl.bindBuffer(type,b);gl.bufferData(type,values,gl.STATIC_DRAW);return b;
    }
    function attr(id){
      const a=desc.accessors[id];
      if(a.componentType!==5126)throw Error('Unexpected mesh layout');
      return upload(gl.ARRAY_BUFFER,view(a.bufferView));
    }
    const primitives=desc.meshes[0].primitives.map((p,i)=>{
      const element=desc.accessors[p.indices];
      if(element.componentType!==5123)throw Error('Unexpected element width');
      const material=desc.materials[p.material],mat=material.pbrMetallicRoughness;
      const tint=material.name==='Stone'?[.19,.27,.32]:['Trim','Switch'].includes(material.name)?[.86,.72,.70]:[1,1,1];
      return {tag:rig?upload(gl.ARRAY_BUFFER,rig.groups[i]):null,p:attr(p.attributes.POSITION),n:attr(p.attributes.NORMAL),uv:attr(p.attributes.TEXCOORD_0),
        indices:upload(gl.ELEMENT_ARRAY_BUFFER,view(element.bufferView)),count:element.count,
        metal:mat.metallicFactor??1,rough:mat.roughnessFactor??1,tint,isShade:material.name==='Shade'};
    });
    const floor=upload(gl.ARRAY_BUFFER,new Float32Array([-1.9,-.002,-1.9,-1.9,-.002,1.9,1.9,-.002,-1.9,1.9,-.002,1.9]));
    let well=null;
    if(stem==='vyra'&&rig?.record.well){
      const [x,y,z,r]=rig.record.well;
      const points=[x,y,z];
      for(let i=0;i<=64;i++){
        const a=i/32*Math.PI;
        points.push(x+r*Math.sin(a),y,z+r*Math.cos(a));
      }
      well=upload(gl.ARRAY_BUFFER,new Float32Array(points));
    }
    const loc=Object.fromEntries(['railGap','eye','right','projection','distanceToEye','rollAngle','albedo','floorPass','surface','center','metalStudio','lamp','brightness','shade','finish'].map(k=>[k,gl.getUniformLocation(program,k)]));
    const attrib=Object.fromEntries(['position','normal','uv'].map(k=>[k,gl.getAttribLocation(program,k)]));
    const matrices=rig?rig.names.map(n=>gl.getUniformLocation(program,n)):[];
    const groupAttr=rig?gl.getAttribLocation(program,'layer'):-1;
    function setBuffer(i,b,width=3){
      gl.enableVertexAttribArray(i);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.vertexAttribPointer(i,width,gl.FLOAT,false,0,0);
    }
    gl.uniform1i(loc.albedo,0);
    gl.uniform1f(loc.metalStudio,Number(metal));
    gl.uniform1f(loc.lamp,Number(lamp));
    const acc=desc.meshes[0].primitives.map(p=>desc.accessors[p.attributes.POSITION]);
    const lo=[0,1,2].map(i=>Math.min(...acc.map(a=>a.min[i])));
    const hi=[0,1,2].map(i=>Math.max(...acc.map(a=>a.max[i])));
    const center=chair?[0,.397,-.018]:lamp?[0,.202,0]:lo.map((x,i)=>(x+hi[i])/2);
    gl.uniform3f(loc.center,...center);
    const extent=Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]);
    const focal=chair?3.63:lamp?9.0:3.77/extent;
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    const render=(az,el,scale,{ink=false,light=0,peach=false,reach=2.48,roll=0,parts=0,detail=false}={})=>{
      gl.bindTexture(gl.TEXTURE_2D,peach&&peachTexture?peachTexture:texture);
      const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
      const limit=installation?870:1550;
      const ratio=Math.min(installation?1.32:2,window.devicePixelRatio||1,limit/w,limit/h);
      const width=Math.round(w*ratio),height=Math.round(h*ratio);
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
      gl.viewport(0,0,width,height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(loc.eye,Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
      gl.uniform3f(loc.right,Math.cos(az),0,-Math.sin(az));
      let fit=1;
      if(rig){
        const t=Math.max(0,Math.min(1,lamp?light:parts));
        const values=rig.matrices(t);
        matrices.forEach((location,i)=>gl.uniformMatrix4fv(location,false,values[i]));
        if(chair)gl.uniform1f(loc.railGap,values[1][12]);
        let frame=t;
        if(rig.record.framing){
          const [a,b]=rig.record.framing;
          const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
          frame=u*u*(3-2*u);
        }
        if(rig.record.center)gl.uniform3f(loc.center,...center.map((v,k)=>v+rig.record.center[k]*frame));
        if(well)gl.uniform3f(loc.center,...(detail?[0,.43,0]:center));
        fit=1+((rig.record.fit||1)-1)*frame;
      }
      const f=focal*scale*fit*Math.min(1,(lamp?1.14:1)*w/h);
      gl.uniform2f(loc.projection,f*h/w,f);
      gl.uniform1f(loc.distanceToEye,reach);gl.uniform1f(loc.rollAngle,roll);
      gl.uniform1f(loc.brightness,light);
      if(chair||(!installation&&lamp)||well){
        gl.uniform1f(loc.floorPass,well?2:1);
        gl.disableVertexAttribArray(attrib.normal);gl.disableVertexAttribArray(attrib.uv);
        if(groupAttr>=0){gl.disableVertexAttribArray(groupAttr);gl.vertexAttrib1f(groupAttr,0);}
        setBuffer(attrib.position,well||floor);
        if(well)gl.drawArrays(gl.TRIANGLE_FAN,0,66);
        else gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      }
      gl.uniform1f(loc.floorPass,0);
      for(const prim of primitives){
        if(groupAttr>=0){
          gl.enableVertexAttribArray(groupAttr);
          gl.bindBuffer(gl.ARRAY_BUFFER,prim.tag);
          gl.vertexAttribPointer(groupAttr,1,gl.UNSIGNED_BYTE,false,0,0);
        }
        setBuffer(attrib.position,prim.p);setBuffer(attrib.normal,prim.n);setBuffer(attrib.uv,prim.uv,2);
        gl.uniform2f(loc.surface,prim.metal,prim.rough);
        gl.uniform3f(loc.finish,...(lamp&&ink?prim.tint:[1,1,1]));
        gl.uniform1f(loc.shade,Number(prim.isShade));
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,prim.indices);gl.drawElements(gl.TRIANGLES,prim.count,gl.UNSIGNED_SHORT,0);
      }
    };
    render.parts=rig?.record||null;
    if(stem==='vyra')render.loadPeach=async()=>{
      if(peachTexture)return;
      if(!peachRequest){
        // Release tests require equal vertex, normal, UV and index buffers on both editions.
        // Keep the exact same mesh and camera. Only the baked atlas changes.
        peachRequest=getBuffer('vyra-peach').then(bytes=>atlas(gl,glb(bytes)))
          .then(tex=>{peachTexture=tex;}).finally(()=>{peachRequest=null;});
      }
      return peachRequest;
    };
    return render;
  }
  window.NorthstarMesh=Object.freeze({open});
})();
