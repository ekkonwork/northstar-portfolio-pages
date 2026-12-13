/* An open, semi-circular gallery in camera space. World units are viewport heights.
 * The product prints belong to the artists; the surrounding architecture is drawn live.
 * CSS projection and both renderers share the same camera. No scroll interception.
 */
(() => {
  'use strict';
  const scene=document.getElementById('spatialScene');
  if(!scene)return;
  const shell=scene.parentElement;
  const tabs=Array.from(scene.querySelectorAll('[data-tab]'));
  const panels=Array.from(scene.querySelectorAll('[data-station]'));
  const planes=Array.from(scene.querySelectorAll('[data-plane]'));
  let surface=document.getElementById('galleryCanvas');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktop=window.matchMedia('(min-width: 861px) and (min-height: 640px)');
  const mouse=window.matchMedia('(hover: hover) and (pointer: fine)');
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  function smooth(a,b,t){const x=clamp((t-a)/(b-a));return x*x*(3-2*x);}
  const themes=[[.19,.47,.52],[.56,.22,.21],[.44,.52,.25],[.60,.39,.24]];
  const pi=Math.PI;
  const N=planes.length-1, spacing=1.58;
  let index=0,flight=false,visible=true,frame=0,last=0;
  let target=0,current=0,x=0,y=0,toX=0,toY=0,entered=0,hover=false;
  let room=null,cacheH=0,cacheW=0,slowFrames=0,light=false;

  // Three-dimensional interludes share the exhibition camera's progress. The meshes
  // are the unmodified geometry from the respective Blender scenes. They are loaded
  // after forward movement, never required for navigation or the print fallback.
  const sculptures=Array.from(scene.querySelectorAll('[data-installation]')||[]).map(el=>{
    const canvas=el.querySelector('canvas'),stem=el.dataset.mesh;
    const entry={el,canvas,stem,index:Number(el.dataset.installation),status:'idle',draw:null,started:0};
    canvas.addEventListener('webglcontextlost',event=>{
      event.preventDefault();entry.status='failed';entry.draw=null;entry.el.hidden=true;request();
    });
    canvas.addEventListener('webglcontextrestored',()=>{
      entry.status='idle';request();
    });
    return entry;
  });
  const constrained=()=>window.navigator?.connection?.saveData||['slow-2g','2g'].includes(window.navigator?.connection?.effectiveType);
  const allowModels=()=>!!window.NorthstarMesh&&sculptures.length>0&&flight&&!constrained();
  const exitDrift=()=>liveGL&&allowModels()&&sculptures.some(x=>x.index===N) ? .48 : 0;
  let liveGL=false;
  async function prepare(entry){
    if(entry.status!=='idle')return;
    entry.status='pending';
    try{
      const draw=await window.NorthstarMesh.open(entry.canvas,entry.stem,{installation:true});
      if(entry.status!=='pending')return;
      entry.draw=draw;entry.status='ready';entry.started=performance.now();request();
    }catch(_){entry.status='failed';entry.el.hidden=true;}
  }
  function hideSculpture(entry){
    if(entry.el.hidden)return;
    if(entry.el===document.activeElement)tabs[index].focus({preventScroll:true});
    entry.el.hidden=true;
  }
  function swapStory(on){
    if((scene.dataset.presenting==='model')===on)return;
    const wasFocused=panels[index].contains(document.activeElement);
    scene.dataset.presenting=on?'model':'print';
    scene.classList.toggle('sculpted',on);
    if(wasFocused)tabs[index].focus({preventScroll:true});
  }
  function sculpture(pose){
    let weight=0;
    for(const entry of sculptures){
      const offset=current-entry.index;
      if(!liveGL||!allowModels()||offset<-.16||offset>.69||(entry.index===0&&offset<.001)){
        hideSculpture(entry);continue;
      }
      if(entry.status==='idle')prepare(entry);
      if(!entry.draw||offset<.12||offset>.67){hideSculpture(entry);continue;}
      const born=smooth(0,125,performance.now()-entry.started);
      if(born<1)request();
      const transit=smooth(.12,.67,offset);
      const alpha=smooth(.12,.33,offset)*(1-smooth(.53,.67,offset))*born;
      if(alpha<.001){hideSculpture(entry);continue;}
      const watch=entry.stem==='meridian',chair=entry.stem==='arc',label=entry.stem==='vyra';
      // The room advances along Z while the photographed product gives way
      // to the actual mesh. Motion here is reversible, tied only to travel.
      const parts=watch?1-smooth(.306,.535,offset):chair?1-smooth(.275,.45,offset):
        label?smooth(.255,.535,offset):smooth(.152,.619,offset);
      const turn=(watch?-.97*parts:0)+mix(watch?-.6:chair?-.33:label?-1.4:-.9,watch?.95:chair?1.32:label?1.2:.88,transit)+.13*x;
      const tilt=(chair?.24:watch?-.2:label?.14:.04)+.09*y-.13*Math.sin(2*pi*transit)
        +(label?.84*smooth(.25,.36,offset)*(1-smooth(.401,.53,offset)):0);
      const reach=mix(4.05,chair?1.96:2.07,transit);
      const bank=pose.roll+(chair?.01:watch?-.12:.12)*Math.sin(pi*transit);
      const lateral=mix(-.045,.04,transit)+.019*x+.18*smooth(.52,.67,offset);
      const height=.012*y+pose.y*.26-.033*Math.sin(pi*transit);
      entry.el.hidden=false;
      entry.el.tabIndex=alpha>.7?0:-1;
      entry.el.style.opacity=alpha.toFixed(4);
      entry.el.style.pointerEvents=alpha>.7?'auto':'none';
      entry.el.style.setProperty('--shift-x',(lateral*cacheH).toFixed(2)+'px');
      entry.el.style.setProperty('--shift-y',(height*cacheH).toFixed(2)+'px');
      try{
        entry.draw(turn,tilt,chair?.88:1,{reach,roll:bank,parts});
        weight=Math.max(weight,alpha);
      }catch(_){
        entry.draw=null;entry.status='failed';hideSculpture(entry);
      }
    }
    swapStory(weight>.38);
    return weight;
  }

  function framePose(t,px,py,aspect) {
    const n=Math.min(Math.floor(t),N-1),f=clamp(t-Math.min(Math.floor(t),N));
    const turn=Math.sin(pi*f),offset=turn*turn;
    return {
      t,aspect,
      x: .145*offset + px*.027,
      y: .052*Math.sin(2*pi*f) - py*.022,
      z: t*spacing,
      center: .705-.102*offset,
      pitch: .477+.024*offset,
      roll: .035*Math.sin(2*pi*t),
      theme: t>=N?themes[N]:themes[n].map((v,i)=>mix(v,themes[n+1][i],smooth(.1,.83,f)))
    };
  }
  function glRoom(canvas) {
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,powerPreference:'low-power',preserveDrawingBuffer:false});
    if(!gl)return null;
    const vert=`
      precision highp float;
      attribute vec3 ring;
      uniform vec3 camera;
      uniform vec4 projection;
      uniform float reflectPass;
      uniform vec3 tint;
      varying vec4 vColor;
      varying float vLevel;
      void main(){
        float phase = ring.x;
        float id = ring.z;
        float ridge = ring.y;
        float radius = 0.690 + 0.034*cos(id*.59);
        float w = 0.015 + .006*pow(abs(sin(id*.71)),2.);
        // The metal dial opens into fabric folds, then a café arcade and squared timber frames.
        // Changes are functions of world-space depth, never tied to a scroll event or frame count.
        float foldZone=smoothstep(9.,13.,id)-smoothstep(16.,20.,id);
        float cafeZone=smoothstep(16.,20.,id)-smoothstep(24.,28.,id);
        float woodZone=smoothstep(24.,28.,id);
        vec2 circle=vec2(cos(phase),sin(phase));
        float corner=1.-.39*cafeZone-.67*woodZone;
        vec2 rounded=sign(circle)*pow(max(abs(circle),vec2(.0001)),vec2(corner));
        float wave=1.+foldZone*.056*cos(11.*phase+id*.50);
        rounded.x*=(1.12-.13*foldZone+.05*woodZone);
        rounded.y*=(1.+.096*foldZone+.03*cafeZone);
        vec3 axis = vec3(rounded*wave,0.);
        float bend = .048*sin(id*.43);
        vec3 pos=axis*(radius + w*(1.+.50*foldZone+.38*woodZone)*cos(ridge));
        pos.x += bend;
        pos.z = id*.205 + .033*sin(ridge) + .018*cos(phase*3.0+id*.43)*(1.-woodZone);
        vec2 n=sign(circle)*pow(max(abs(circle),vec2(.0001)),vec2(2.-corner));
        vec3 norm=normalize(vec3(n*cos(ridge),sin(ridge)*.59));
        vLevel=pos.y+.392;
        vec3 V=normalize(camera-pos);
        vec3 R=reflect(-V,norm);
        float flood=.4+.6*max(0.,dot(norm,normalize(vec3(-.2,.8,-.4))));
        float fres=pow(max(0.,1.0-abs(dot(norm,V))),3.);
        float key=pow(max(0.,dot(R,normalize(vec3(-.63,.65,-.4)))),12.);
        float strip=pow(max(0.,1.-abs(R.z+.49)),6.);
        float warm=.48+.42*sin(id*.77+1.3);
        vec3 metal=mix(tint,vec3(.76,.55,.31),warm);
        vec3 light=mix(vec3(.77,.91,1.),vec3(1.,.80,.52),warm);
        vec3 base=vec3(.022,.032,.031)+metal*(.18*flood+.11*fres);
        vec3 col=base+light*(.255*strip+.57*key)+metal*.065*cos(ridge*3.0);
        float profile=exp(-92.*abs(ridge-3.90));
        float bank=pow(max(0.,cos(id*.86)),3.);
        col+=light*(.21+.53*bank)*profile;
        col=mix(col,col*vec3(1.38,.67,.67)+vec3(.11,.022,.018)*flood,foldZone*.84);
        col=mix(col,col*vec3(1.,1.16,.83)+vec3(.08,.075,.016)*flood,cafeZone*.90);
        col=mix(col,col*vec3(1.22,.93,.68)+vec3(.11,.058,.032)*flood,woodZone*.8);
        col*=.81+.19*cos(id*.84-.5);
        if(reflectPass>.5)pos.y=-.784-pos.y;
        vec3 view=pos-camera;
        float c=cos(projection.w),s=sin(projection.w);
        vec2 xy=mat2(c,s,-s,c)*view.xy;
        float fade = 1.-smoothstep(1.7,4.25,view.z);
        col=mix(tint*.24,col,fade);
        if(reflectPass>.5)col*=.58;
        float alpha=smoothstep(.15,.43,view.z)*(1.0-smoothstep(2.8,4.30,view.z));
        if(reflectPass>.5)alpha*=.48*exp(-max(0.,vLevel)*3.);
        vColor=vec4(col,alpha);
        vec2 origin=vec2(2.0*projection.y-1.,1.-2.*projection.z);
        vec2 clip=xy*vec2(2.10/projection.x,2.10)+origin*view.z;
        gl_Position=vec4(clip,view.z*1.004-.1002,view.z);
      }`;
    const frag=`
      precision highp float;
      varying vec4 vColor;
      varying float vLevel;
      void main(){
        if(vLevel<0. || vColor.a<.005)discard;
        gl_FragColor=vColor;
      }`;
    function compile(type,src){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error('Gallery shader unavailable: '+gl.getShaderInfoLog(shader));
      return shader;
    }
    const program=gl.createProgram();
    const vertex=compile(gl.VERTEX_SHADER,vert),fragment=compile(gl.FRAGMENT_SHADER,frag);
    gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Gallery program unavailable: '+gl.getProgramInfoLog(program));
    gl.deleteShader(vertex);gl.deleteShader(fragment);gl.useProgram(program);
    const fields=['camera','projection','tint','reflectPass'];
    const loc=Object.fromEntries(fields.map(n=>[n,gl.getUniformLocation(program,n)]));
    // Torus sections, generated once; the GPU advances only while the camera moves.
    const paths=[],indices=[],segments=48, profile=[0,1.10,1.62,2.4,3.14,3.60,3.85,3.90,3.95,4.35,4.86,5.62,2*pi];
    const count=Math.ceil((N*spacing+5.4)/.205);
    for(let id=1;id<=count;id++){
      const start=paths.length/3;
      for(let j=0;j<=segments;j++)for(const r of profile)paths.push(-.69+(pi+1.38)*j/segments,r,id);
      for(let j=0;j<segments;j++)for(let k=0;k<profile.length-1;k++){
        const a=start+j*profile.length+k,b=a+profile.length;
        indices.push(a,b,a+1,b,b+1,a+1);
      }
    }
    const vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(paths),gl.STATIC_DRAW);
    const attrib=gl.getAttribLocation(program,'ring');
    gl.enableVertexAttribArray(attrib);gl.vertexAttribPointer(attrib,3,gl.FLOAT,false,0,0);
    const ibo=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    const per=segments*(profile.length-1)*6;
    return pose=>{
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(loc.camera,pose.x,pose.y,pose.z);
      gl.uniform4f(loc.projection,pose.aspect,pose.center,pose.pitch,pose.roll);
      gl.uniform3fv(loc.tint,pose.theme);
      const first=Math.max(0,Math.floor(pose.z/.205)-1),num=Math.min(22,count-first);
      for(const pass of [1,0]){
        gl.uniform1f(loc.reflectPass,pass);
        gl.drawElements(gl.TRIANGLES,per*num,gl.UNSIGNED_SHORT,2*per*first);
      }
    };
  }
  // The same arched space, projected on the CPU when a WebGL context is unavailable.
  function canvasRoom(canvas){
    const c=canvas.getContext('2d',{alpha:true});if(!c)return null;
    return p=>{
      const w=canvas.width,h=canvas.height;
      c.clearRect(0,0,w,h);
      const centerX=p.center*w,centerY=p.pitch*h;
      c.save();c.translate(centerX,centerY);c.rotate(-p.roll);
      const start=Math.floor(p.z/.205);
      for(let n=start+25;n>start;n--){
        const depth=n*.205-p.z;
        if(depth<.18)continue;
        const fold=smooth(9,13,n)-smooth(16,20,n),wood=smooth(24,28,n),cafe=smooth(16,20,n)-wood;
        const scale=1.05*h/depth,r=scale*(.69+.034*Math.cos(n*.59)),rx=r*(1.12-.13*fold+.05*wood),ry=r*(1+.096*fold+.03*cafe);
        const x=(.048*Math.sin(n*.43)-p.x)*scale,y=p.y*scale;
        const a=Math.asin(.392*scale/ry);
        const grad=c.createLinearGradient(x-rx,y,x+rx,y);
        const warm=.48+.42*Math.sin(n*.77+1.3);
        grad.addColorStop(0,'#2c393b');grad.addColorStop(.21,warm>.55?'#9c7d52':'#48686c');
        grad.addColorStop(.5,'#182729');grad.addColorStop(.87,warm>.55?'#785a38':'#204c53');grad.addColorStop(1,'#344643');
        c.globalAlpha=smooth(.19,.42,depth)*(1-smooth(1.4,5.2,depth));
        const stroke=(color,lineWidth,rr)=>{
          c.strokeStyle=color;c.lineWidth=lineWidth;c.beginPath();
          if(fold+cafe+wood<.025)c.ellipse(x,y,rx*rr,ry*rr,0,pi-a,2*pi+a);
          else{
            const corner=1-.39*cafe-.67*wood;
            const start=Math.asin(Math.pow(.392*scale/ry,1/corner));
            const offset=v=>Math.sign(v)*Math.pow(Math.abs(v),corner);
            for(let k=0;k<=55;k++){
              const phase=-start+(pi+2*start)*k/55,wave=1+fold*.056*Math.cos(11*phase+n*.5);
              const xx=x+rx*rr*wave*offset(Math.cos(phase)),yy=y-ry*rr*wave*offset(Math.sin(phase));
              if(k)c.lineTo(xx,yy);else c.moveTo(xx,yy);
            }
          }
          c.stroke();
        };
        stroke('#101818',scale*.045,1);stroke(grad,scale*.033,1);stroke(warm>.6?'#ebd4a9':'#80a2a3',Math.max(.7,scale*.0011),.978);
        c.globalAlpha*=.25;c.save();c.translate(0,2*(.392+p.y)*scale);c.scale(1,-1);stroke(grad,scale*.032,1);c.restore();
      }
      c.restore();
    };
  }
  function renderRoom(){
    if(!surface||room)return;
    try{room=glRoom(surface);liveGL=!!room;}catch(error){
      console.warn(error.message);
      const next=surface.cloneNode(false);surface.replaceWith(next);surface=next;
    }
    if(!room)room=canvasRoom(surface);
  }
  if(surface){
    surface.addEventListener('webglcontextlost',event=>{event.preventDefault();room=null;liveGL=false;request();});
    surface.addEventListener('webglcontextrestored',()=>{renderRoom();request();});
  }
  function markActive(n){
    if(n===index&&scene.dataset.ready)return;
    const prior=panels[index];
    const focused=prior.contains(document.activeElement);
    index=n;scene.dataset.current=String(n);scene.dataset.ready='true';
    panels.forEach((p,i)=>{
      p.hidden=i!==n;
      tabs[i].setAttribute('aria-selected',String(n===i));
      tabs[i].tabIndex=n===i?0:-1;
    });
    if(focused)tabs[n].focus({preventScroll:true});
  }
  function paint(){
    if(!flight){
      if(surface)surface.hidden=true;
      swapStory(false);sculptures.forEach(hideSculpture);
      panels.forEach(panel=>panel.querySelector('.station-copy').style.opacity='');
      for(let i=0;i<planes.length;i++){
        planes[i].style.opacity=i===index?'1':'0';
        planes[i].style.transform='';
        planes[i].style.visibility=i===index?'visible':'hidden';
      }
      return;
    }
    const pose=framePose(current,x,y,cacheW/cacheH);
    if(surface)surface.hidden=false;
    const sculpt=liveGL?sculpture(pose):0;
    if(!liveGL){sculptures.forEach(hideSculpture);swapStory(false);}
    const active=clamp(Math.floor(current+(liveGL&&allowModels() ? .36 : .58)),0,N);
    markActive(active);
    room?.(pose);
    const color=pose.theme.map(k=>Math.round(k*200));
    scene.style.setProperty('--glow','rgb('+color.join(',')+')');
    const copy=panels[active].querySelector('.station-copy');
    copy.style.setProperty('--scene-x',x.toFixed(5));
    copy.style.setProperty('--scene-y',y.toFixed(5));
    copy.style.opacity=String(1-.10*smooth(.28,.50,Math.abs(current-active)));
    for(let i=0;i<planes.length;i++){
      const relative=Math.min(current,N)-i;
      const exit=smooth(.07,.58,relative);
      const alpha=(relative>0?1-smooth(.25,.55,relative):1-smooth(.62,.95,-relative))*Math.pow(1-sculpt,1.45);
      const a=planes[i];
      if(alpha<.002){a.style.visibility='hidden';a.style.opacity='0';continue;}
      const depth=Math.min(.91,relative*spacing);
      const side=-pose.x*.39+.52*exit-.125*smooth(.06,.68,-relative);
      const lift=pose.y*.62-.085*exit+.05*smooth(.06,.68,-relative);
      const angle=-6.5-2.45*x-58*exit+12*smooth(.06,.68,-relative);
      a.style.visibility='visible';
      a.style.opacity=alpha.toFixed(4);
      a.style.transform=`translate3d(calc(-50% + ${(side*cacheH).toFixed(2)}px),calc(-50% + ${(lift*cacheH).toFixed(2)}px),${(depth*cacheH).toFixed(2)}px) rotateZ(${-pose.roll}rad) rotateY(${angle}deg) rotateX(${1.8*y}deg)`;
    }
  }
  function request(){
    if(!visible||document.hidden||frame)return;
    frame=requestAnimationFrame(run);
  }
  function stop(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;last=0;
  }
  function run(now){
    frame=0;
    if(document.hidden||!visible){last=0;return;}
    const elapsed=last?now-last:16;
    const dt=clamp(elapsed,1,48);last=now;
    // Keep typography and product images at display resolution; only simplify the 3D backdrop.
    if(surface && !light && elapsed>61 && flight && ++slowFrames>=3) {
      light=true;
      const ratio=Math.min(1,780/cacheW,520/cacheH);
      surface.width=Math.max(1,Math.floor(cacheW*ratio));surface.height=Math.max(1,Math.floor(cacheH*ratio));
    }
    const ramp=hover?smooth(0,240,now-entered):1;
    const damp=1-Math.exp(-dt/(light?52:80)),scrollDamp=light?1:1-Math.exp(-dt/40);
    x=mix(x,toX,damp*ramp);y=mix(y,toY,damp*ramp);
    current=mix(current,target,scrollDamp);
    if(Math.abs(x-toX)<.001)x=toX;if(Math.abs(y-toY)<.001)y=toY;
    if(Math.abs(current-target)<.00015)current=target;
    paint();
    if(x!==toX||y!==toY||current!==target)request();else last=0;
  }
  function progress(){
    if(!flight)return index;
    const span=Math.max(1,shell.offsetHeight-cacheH);
    const p=(N+exitDrift())*clamp(-shell.getBoundingClientRect().top/span);
    if(p>=N)return p;
    const chapter=Math.floor(p);
    return Math.min(N,chapter+smooth(.075,.925,p-chapter));
  }
  function travel(){
    if(!flight)return;
    if(liveGL&&allowModels()&&sculptures[0]?.status==='idle'&&window.scrollY>16)prepare(sculptures[0]);
    target=progress();request();
  }
  function reset(){
    hover=false;x=y=toX=toY=0;
  }
  function sync(){
    stop();reset();light=false;slowFrames=0;
    flight=desktop.matches&&!reduced.matches;
    shell.classList.toggle('long-flight',allowModels());
    shell.classList.toggle('spatial',flight);scene.classList.toggle('travel',flight);
    cacheH=scene.clientHeight;cacheW=scene.clientWidth;
    scene.style.removeProperty('--glow');
    if(flight&&surface){
      const ratio=Math.min(window.devicePixelRatio||1,1280/cacheW,840/cacheH);
      surface.width=Math.max(1,Math.floor(cacheW*ratio));surface.height=Math.max(1,Math.floor(cacheH*ratio));
      renderRoom();
    }
    target=current=progress();
    markActive(clamp(Math.floor(current+.58),0,N));paint();
  }
  function choose(n,focus=false){
    n=(n+tabs.length)%tabs.length;
    if(flight){
      const span=shell.offsetHeight-cacheH;
      const top=window.scrollY+shell.getBoundingClientRect().top+span*n/(N+exitDrift());
      window.scrollTo({top,behavior:'smooth'});
      if(focus)tabs[n].focus({preventScroll:true});
    }else{
      markActive(n);paint();if(focus)tabs[n].focus({preventScroll:true});
    }
  }
  tabs.forEach((tab,n)=>{
    tab.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
      e.preventDefault();choose(n);
    });
    tab.addEventListener('keydown',e=>{
      const next={ArrowLeft:n-1,ArrowRight:n+1,Home:0,End:N,' ':n}[e.key];
      if(typeof next==='number'){e.preventDefault();choose(next,true);}
    });
  });
  function point(e){
    if(!flight||!mouse.matches||e.pointerType==='touch'||!visible||light)return;
    if(!hover){hover=true;entered=performance.now();}
    const rect=scene.getBoundingClientRect();
    toX=clamp((e.clientX-rect.left)/rect.width*2-1,-1,1);
    toY=clamp((e.clientY-rect.top)/rect.height*2-1,-1,1);
    request();
  }
  scene.addEventListener('pointerenter',point,{passive:true});
  scene.addEventListener('pointermove',point,{passive:true});
  scene.addEventListener('pointerleave',()=>{hover=false;toX=toY=0;request();});
  window.addEventListener('scroll',travel,{passive:true});
  window.addEventListener('resize',sync,{passive:true});
  window.addEventListener('pageshow',sync);
  for(const query of [reduced,desktop,mouse]){
    if(query.addEventListener)query.addEventListener('change',sync);else query.addListener(sync);
  }
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      visible=entries[0].isIntersecting;reset();
      if(!visible){stop();return;}
      target=current=progress();request();
    });
    observer.observe(scene);
  }
  document.addEventListener('visibilitychange',()=>{
    stop();reset();if(!document.hidden){target=current=progress();request();}
  });
  sync();
})();
