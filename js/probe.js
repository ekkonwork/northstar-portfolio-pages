/* This diagnostic layer is drawn from the three local, decoded PNGs only.
 * One active plate at a time. No network request, model run or image upload.
 */
(()=>{
  'use strict';
  function paintMap(a,m,b,output){
    if(a.length!==b.length||a.length!==m.length||output.length!==a.length)throw Error('Unregistered images');
    let held=0,changed=0,outside=0;
    for(let i=0;i<output.length;i+=4){
      const diff=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));
      const fixed=m[i]===0;
      if(fixed)held++;
      if(diff)changed++;
      if(diff&&fixed){
        outside++;output[i]=255;output[i+1]=24;output[i+2]=73;
      }else if(diff){
        // Changes of even one code value remain visible. Saturation is visual
        // guidance; read the actual 8-bit values below the map for measurement.
        const v=Math.sqrt(diff/255);
        output[i]=207+48*v;output[i+1]=114+97*v;output[i+2]=36+80*v;
      }else{
        const y=(a[i]*.214+a[i+1]*.711+a[i+2]*.075);
        output[i]=8+y*.32;output[i+1]=19+y*.37;output[i+2]=21+y*.39;
      }
      output[i+3]=255;
    }
    return {held,changed,outside};
  }
  function probe(a,m,b,x,y,w,h){
    if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=w||y>=h)throw Error('Out of bounds');
    const k=4*(y*w+x);
    const input=[a[k],a[k+1],a[k+2]],output=[b[k],b[k+1],b[k+2]];
    const d=Math.max(...input.map((v,i)=>Math.abs(v-output[i])));
    return {input,matte:m[k],output,d};
  }
  function open(study,{a,m,b},config,observed){
    const $=key=>study.querySelector(key);
    const {w,h,base,mask,result}=config;
    const map=$('[data-map-layer]'),canvas=map.querySelector('canvas'),reticle=$('[data-reticle]');
    const link=$('[data-sample-panel]'),indicator=$('[data-sample-state]');
    const change=Array.from(link.querySelectorAll('button[data-spot]'));
    const samples=[['input',base],['matte',mask],['output',result]].map(([key,image])=>{
      const holder=$('[data-swatch="'+key+'"]'),value=$('[data-reading="'+key+'"]');
      const ctx=holder.getContext('2d',{alpha:false});
      if(!ctx)throw Error('Unsupported tile');
      ctx.imageSmoothingEnabled=false;
      return {ctx,image,value,key};
    });
    let x,y;
    const at=i=>[Number(i.dataset.x),Number(i.dataset.y)];
    const ru=()=>document.documentElement.lang==='ru';
    const point=(px,py)=>{
      x=Math.round(Math.min(w-1,Math.max(0,px)));
      y=Math.round(Math.min(h-1,Math.max(0,py)));
      reticle.style.left=((x+.5)/w*100)+'%';
      reticle.style.top=((y+.5)/h*100)+'%';
      const check=probe(a,m,b,x,y,w,h);
      const event=check.matte===0?(check.d?'alert':'held'):(check.d?'edit':'same');
      for(const button of change){
        const [u,v]=at(button);
        button.setAttribute('aria-pressed',String(x===u&&y===v));
      }
      for(const {ctx,image,value,key} of samples){
        ctx.fillStyle='#182a27';ctx.fillRect(0,0,35,35);
        ctx.drawImage(image,x-17,y-17,35,35,0,0,35,35);
        value.textContent=key==='matte'?check.matte+' / 255':check[key].join(' · ');
      }
      const words={
        held:['Protected','Защищено'],edit:['Changed','Изменено'],
        same:['Unchanged','Без изменений'],alert:['Outside matte','Вне маски']
      };
      indicator.dataset.zone=event;
      indicator.textContent=(ru()?'Пиксель ':'Pixel ')+x+', '+y+'    /    '+words[event][Number(ru())]+'    /    Δ max '+check.d;
    };
    const handler=new AbortController(),settings={signal:handler.signal};
    function mouse(e){
      const r=canvas.getBoundingClientRect();
      if(r.width&&r.height)point(Math.floor((e.clientX-r.left)*w/r.width),Math.floor((e.clientY-r.top)*h/r.height));
    }
    try{
      canvas.width=w;canvas.height=h;
      const ctx=canvas.getContext('2d',{alpha:false});
      if(!ctx)throw Error('No map canvas');
      const mapData=ctx.createImageData(w,h);
      const summary=paintMap(a,m,b,mapData.data);
      if(summary.held!==observed.held||summary.changed!==observed.edits||summary.outside!==observed.drift)throw Error('Map statistics disagree');
      ctx.putImageData(mapData,0,0);
      canvas.addEventListener('pointerdown',e=>{
        if(e.button!==0)return;
        canvas.setPointerCapture?.(e.pointerId);
        mouse(e);
      },settings);
      canvas.addEventListener('pointermove',e=>{if(e.buttons===1&&e.isPrimary!==false)mouse(e);},settings);
      canvas.addEventListener('keydown',e=>{
        const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
        if(!dir)return;
        e.preventDefault();
        const d=e.shiftKey?10:1;
        point(x+dir[0]*d,y+dir[1]*d);
      },settings);
      for(const button of change)button.addEventListener('click',()=>point(...at(button)),settings);
      document.addEventListener('portfolio:language',()=>point(x,y),settings);
      link.hidden=map.hidden=false;
      point(...at(change[1]));
      return close;
    }catch(error){close();throw error;}
    function close(){
      handler.abort();link.hidden=map.hidden=true;
      canvas.width=canvas.height=1;
    }
  }
  window.NorthstarProofLens=Object.freeze({open,paintMap,probe});
})();
