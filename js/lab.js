/* The public page never calls a ComfyUI server. This is a local check on the supplied PNGs. */
(()=>{
  'use strict';
  const ru=()=>document.documentElement.lang==='ru';
  const trans=(en,russian)=>ru()?russian:en;
  async function digest(bytes){
    if(!window.crypto?.subtle)return null;
    const h=await crypto.subtle.digest('SHA-256',bytes);
    return Array.from(new Uint8Array(h),b=>b.toString(16).padStart(2,'0')).join('');
  }
  async function read(img,w,h){
    img.loading='eager';
    await img.decode();
    if(img.naturalWidth!==w||img.naturalHeight!==h)throw Error('Size mismatch.');
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    const ctx=c.getContext('2d',{alpha:false,willReadFrequently:true,colorSpace:'srgb'});
    if(!ctx)throw Error('Canvas unavailable.');
    ctx.drawImage(img,0,0);
    const color=ctx.getImageData(0,0,w,h).data;
    c.width=c.height=1;
    return color;
  }
  async function scan({base,mask,result,w,h}){
    const RGB=new Uint8Array(w*h*3);
    const [a,m,b]=await Promise.all([base,mask,result].map(img=>read(img,w,h)));
    let held=0,drift=0,edits=0;
    for(let i=0,k=0;i<a.length;i+=4){
      const different=a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2];
      if(!m[i]){held++;if(different)drift++;}
      if(different)edits++;
      RGB[k++]=b[i];RGB[k++]=b[i+1];RGB[k++]=b[i+2];
    }
    return {observed:{held,drift,edits,hash:await digest(RGB)},plates:{a,m,b}};
  }
  // A selected review opens at a stable fragment URL. No-JS readers see all studies.
  const navigation=document.querySelector('.lab-nav');
  const studies=Array.from(document.querySelectorAll('[data-replay]'));
  const links=Array.from(navigation?.querySelectorAll('a[href^="#proof-"]')||[]);
  const source=navigation?.querySelector('a[href="#open-code"]');
  const menu=source?[...links,source]:links;
  function highlight(target){
    if(!target||target.getAttribute('aria-current')==='location')return;
    for(const n of menu)n.removeAttribute('aria-current');
    target.setAttribute('aria-current','location');
    const strip=target.parentElement;
    if(strip.scrollWidth>strip.clientWidth)strip.scrollLeft=Math.round(target.offsetLeft-strip.offsetLeft-(strip.clientWidth-target.offsetWidth)/2);
  }
  function select(id,scroll){
    const active=studies.find(s=>s.id===id);
    if(!active)return;
    for(const s of studies){
      if(s!==active&&!s.hidden)s.dispatchEvent(new Event('portfolio:hide-study'));
      s.hidden=s!==active;
    }
    highlight(links.find(n=>n.hash==='#'+id));
    if(scroll)requestAnimationFrame(()=>active.scrollIntoView({block:'start',behavior:'instant'}));
  }
  for(const n of links)n.addEventListener('click',e=>{
    if(!e.altKey&&!e.ctrlKey&&!e.shiftKey&&!e.metaKey&&e.button===0)select(n.hash.slice(1),false);
  });
  const locate=()=>{
    const id=location.hash.slice(1);
    if(studies.some(s=>s.id===id))select(id,true);
    else{
      if(!studies.some(s=>s.hidden)&&studies.length)select(studies[0].id,false);
      if(id==='open-code'||id==='code-map')highlight(source);
    }
  };
  window.addEventListener('hashchange',locate);
  locate();
  const code=document.getElementById('open-code');
  if(source&&code&&'IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting)highlight(source);
      else{
        const current=studies.find(s=>!s.hidden);
        if(current)highlight(links.find(n=>n.hash==='#'+current.id));
      }
    },{rootMargin:'-58px 0px -38% 0px'}).observe(code);
  }
  for(const study of studies){
    const get=selector=>study.querySelector(selector);
    const panel=get('[data-layer]'),range=get('input[type=range]');
    const switches=Array.from(study.querySelectorAll('[data-layer-choice]'));
    const output=get('[data-check-result]'),trigger=get('[data-check-rgb]');
    const base=get('.proof-base img'),mask=get('.proof-mask img'),result=get('.proof-result img');
    const config={base,mask,result,w:Number(base.getAttribute('width')),h:Number(base.getAttribute('height'))};
    let status='initial',observed=null,generation=0,dispose=null;
    const lens=window.NorthstarProofLens;
    const tab=switches.find(b=>b.dataset.layerChoice==='changes');
    if(tab&&(!lens||location.protocol==='file:'))tab.hidden=true;
    function wipe(){
      const value=range.value;
      panel.style.setProperty('--wipe',value+'%');
      range.setAttribute('aria-valuetext',trans(value+'% base',value+'% исходного слоя'));
    }
    range.addEventListener('input',wipe);wipe();
    function switchTo(mode){
      panel.dataset.layer=mode;
      for(const b of switches)b.setAttribute('aria-pressed',String(b.dataset.layerChoice===mode));
    }
    function clear(){
      generation++;dispose?.();dispose=null;
      if(panel.dataset.layer==='changes')switchTo('split');
      trigger.disabled=false;if(tab)tab.disabled=false;
      if(status==='running'){status='ready';update();}
    }
    study.addEventListener('portfolio:hide-study',clear);
    for(const choice of switches)choice.addEventListener('click',()=>{
      if(choice===tab){if(!dispose)inspect();return;}
      clear();switchTo(choice.dataset.layerChoice);
    });
    function update(){
      wipe();
      if(status==='initial')return;
      output.dataset.status=status;
      const n=observed?.held.toLocaleString(ru()?'ru-RU':'en-US')||'';
      const strings={
        ready:trans('Inspect the difference map or check the downloaded files.','Откройте карту изменений или сверьте скачанные файлы.'),
        offline:trans('For a browser pixel check, serve the portfolio over HTTPS or localhost. The replay kit works independently.','Для проверки в браузере откройте сайт через HTTPS или localhost. Комплект для запуска работает отдельно.'),
        running:trans('Reading RGB values from the three local PNGs…','Сверяю значения RGB трёх PNG…'),
        failed:trans('This browser did not reproduce the recorded result. Use the replay kit to check the original samples.','В браузере нет совпадения с записью теста. Проверьте исходные значения в комплекте для запуска.'),
        unavailable:trans('This browser cannot read the pixels. Download the kit for the full check.','Этот браузер не смог прочитать пиксели. Для полной проверки скачайте комплект.'),
        passed:trans(n+' protected pixels matched. '+(observed?.hash?'Master RGB checksum matched.':'No secure checksum API available here.'),'Сверено пикселей вне маски: '+n+'. '+(observed?.hash?'Контрольная сумма RGB совпала.':'В браузере недоступна проверка SHA-256.'))
      };
      output.textContent=strings[status];
    }
    document.addEventListener('portfolio:language',update);
    if(location.protocol==='file:'){status='offline';trigger.hidden=true;update();continue;}
    async function inspect(){
      if(trigger.disabled)return;
      clear();
      const request=++generation;
      trigger.disabled=true;if(tab)tab.disabled=true;
      status='running';update();
      try{
        const data=await scan(config);
        if(request!==generation||study.hidden)return;
        observed=data.observed;
        status=observed.held===Number(study.dataset.protected)&&observed.drift===0&&
          observed.edits===Number(study.dataset.changed)&&(!observed.hash||observed.hash===study.dataset.rgbSha)?'passed':'failed';
        if(lens&&tab){
          dispose=lens.open(study,data.plates,config,observed);
          switchTo('changes');
        }
      }catch(_){if(request===generation)status='unavailable';}
      finally{
        if(request===generation){trigger.disabled=false;if(tab)tab.disabled=false;update();}
      }
    }
    trigger.addEventListener('click',async()=>{
      await inspect();
      if(dispose&&!study.hidden&&window.innerWidth<900)panel.scrollIntoView({block:'start',behavior:'instant'});
    });
  }
})();
