/* Native HTMLVideoElement, not a second render. Cues use source sequence indices.
 * Seeking into a frame (not exactly to its rounded boundary) avoids a frame-early cut.
 */
(() => {
  'use strict';
  const all=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
  const nearest=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  for (const box of all('[data-shot]')){
    const clip=box.querySelector('video');
    const slider=box.querySelector('.shot-tape input');
    const output=box.querySelector('.shot-tape output');
    const count=Number(box.dataset.frames),rate=Number(box.dataset.fps);
    if(!clip||!slider||!output||!(count>1)||!(rate>0))continue;
    const share=box.querySelector('[data-frame-share]');
    const steps=all('[data-frame-step]',box), buttons=all('button[data-cue]',box);
    let frame=0,pending=null,callback=null,covered=true;
    const display=(n,poster=false)=>{
      covered=poster;
      const ru=document.documentElement.lang==='ru';
      frame=nearest(Math.round(n),0,count-1);
      const n1=String(frame+1).padStart(3,'0');
      const coverName=ru?'Обложка':'Poster';
      output.textContent=poster?coverName:n1+' / '+count;
      slider.value=String(frame);
      slider.setAttribute('aria-valuetext',poster?coverName:ru?'Кадр '+(frame+1)+' из '+count:'Frame '+(frame+1)+' of '+count);
      slider.style.setProperty('--played',(frame/(count-1)*100).toFixed(2)+'%');
      for(const b of buttons)b.setAttribute('aria-pressed',String(!poster&&frame===Number(b.dataset.cue)));
      for(const b of steps){
        const delta=Number(b.dataset.frameStep);
        b.setAttribute('aria-disabled',String(delta===-1?frame===0:frame===count-1));
      }
    };
    const position=seconds=>Math.floor(seconds*rate+.0001);
    const stop=()=>{
      if(callback!==null&&clip.cancelVideoFrameCallback)clip.cancelVideoFrameCallback(callback);
      callback=null;
    };
    const follow=()=>{
      if(callback!==null||clip.paused||!clip.requestVideoFrameCallback)return;
      callback=clip.requestVideoFrameCallback((when,meta)=>{
        callback=null;
        if(!clip.paused&&pending===null&&!clip.seeking)display(position(meta.mediaTime));
        follow();
      });
    };
    function seek(){
      if(pending===null||clip.readyState<1)return;
      const to=(pending+.25)/rate;
      try{
        clip.currentTime=Math.max(0,Math.min(clip.duration-.001,to));
        pending=null;
      }catch(_){ /* A new localized source may be opening. loadedmetadata retries. */ }
    }
    function choose(n){
      stop();
      clip.pause();
      pending=nearest(n,0,count-1);
      display(pending);
      if(clip.readyState<1){
        if(clip.preload==='none'||clip.error){
          clip.preload='metadata';
          clip.load();
        }
      }else seek();
    }
    for(const b of buttons)b.addEventListener('click',()=>choose(Number(b.dataset.cue)));
    for(const b of steps)b.addEventListener('click',()=>{
      if(b.getAttribute('aria-disabled')!=='true')choose(covered?0:frame+Number(b.dataset.frameStep));
    });
    box.addEventListener('portfolio:seek',e=>{
      const n=e.detail?.frame;
      if(Number.isInteger(n)&&n>=0&&n<count)choose(n);
    });
    slider.addEventListener('input',()=>choose(Number(slider.value)));
    clip.addEventListener('loadedmetadata',seek);
    clip.addEventListener('play',()=>{
      for(const other of all('[data-shot] video'))if(other!==clip&&!other.paused)other.pause();
      pending=null;
      display(position(clip.currentTime));
      follow();
    });
    clip.addEventListener('timeupdate',()=>{
      if(!covered&&pending===null&&!clip.seeking&&(callback===null||clip.paused))display(position(clip.currentTime));
    });
    clip.addEventListener('seeked',()=>{
      if(!covered&&pending===null)display(position(clip.currentTime));
      follow();
    });
    clip.addEventListener('pause',stop);
    clip.addEventListener('ended',()=>{stop();display(count-1);});
    clip.addEventListener('error',()=>{stop();pending=null;display(0,true);});
    document.addEventListener('portfolio:language',()=>{
      if(clip.hasAttribute('data-src-ru')){
        stop();pending=null;display(0,true);
      }else display(frame,covered);
    });
    display(0,true);
    // A marketing poster need not be frame one. Only enable frame links after
    // the browser has actually decoded media or the visitor has made a seek.
    if(share){
      const copy=share.querySelector('button'),status=share.querySelector('[role=status]'),field=share.querySelector('input');
      const visible=()=>{if(!covered&&clip.readyState>=2&&!clip.error)share.hidden=false;};
      const clear=()=>{status.textContent='';field.value='';field.hidden=true;};
      const language=()=>document.documentElement.lang==='ru'?'ru':'en';
      function reset(){
        clear();
        share.hidden=covered||clip.readyState<2||!!clip.error;
      }
      clip.addEventListener('loadeddata',visible);
      clip.addEventListener('playing',visible);
      clip.addEventListener('seeked',visible);
      clip.addEventListener('play',clear);
      clip.addEventListener('error',reset);
      document.addEventListener('portfolio:language',reset);
      reset();
      copy.addEventListener('click',async()=>{
        if(share.hidden||clip.error)return;
        // Start from the site's fixed canonical address, never the incoming
        // query or a local path. No attribution ID or free text travels in it.
        const canonical=document.querySelector('link[rel=canonical]');
        if(!canonical||!box.id.startsWith('cut-'))return;
        const url=new URL('motion.html',canonical.href);
        const selected=frame,lang=language();
        if(url.protocol!=='https:')return;
        choose(selected);
        url.searchParams.set('lang',lang);
        url.searchParams.set('frame',String(selected+1));
        url.hash=box.id;
        clear();
        try{
          await navigator.clipboard.writeText(url.href);
          status.textContent=(lang==='ru'?'Скопировано · кадр ':'Copied · frame ')+(selected+1);
        }catch(_){
          status.textContent=lang==='ru'?'Скопируйте ссылку ниже':'Copy the link below';
          field.value=url.href;
          field.hidden=false;
          field.focus({preventScroll:true});
          field.select();
        }
      });
      for(const b of [...buttons,...steps])b.addEventListener('click',clear);
      slider.addEventListener('input',clear);
      box.addEventListener('portfolio:seek',clear);
    }
  }
  // Fragment links point to complete, usable panels even with JavaScript off.
  const shelf=document.querySelector('[data-moments]');
  if(!shelf)return;
  const tabs=all('button[data-pick]',shelf);
  const fromHash=(land=false)=>{
    if(!location.hash.startsWith('#cut-'))return;
    const active=tabs.find(b=>b.getAttribute('aria-controls')===location.hash.slice(1));
    if(!active)return;
    if(active.getAttribute('aria-pressed')!=='true')active.click();
    const panel=document.getElementById(active.getAttribute('aria-controls'));
    // Review links contain one-based frame numbers. Never queue playback.
    const cue=new URLSearchParams(location.search).get('frame');
    const exact=land&&panel&&/^[1-9]\d{0,2}$/.test(cue)&&Number(cue)<=Number(panel.dataset.frames);
    if(exact)panel.dispatchEvent(new CustomEvent('portfolio:seek',{detail:{frame:Number(cue)-1}}));
    requestAnimationFrame(()=>{
      if(exact){
        const target=window.innerWidth<781?panel.querySelector('.shot-movie'):panel;
        target.scrollIntoView({block:'center'});
      }else shelf.scrollIntoView({block:'start'});
    });
  };
  window.addEventListener('hashchange',()=>fromHash(false));
  fromHash(true);
})();
