/* Local bilingual content. Neither free-form query values nor form text become HTML. */
(() => {
  'use strict';
  const root=document.documentElement;
  const toggle=document.getElementById('langSwitch');
  const params=new URLSearchParams(location.search);
  let lang=root.lang==='ru'?'ru':'en';
  try {
    const saved=localStorage.getItem('northstar-lang');
    if(saved==='ru'||saved==='en')lang=saved;
    else if((navigator.language||'').toLowerCase().startsWith('ru'))lang='ru';
  }catch(_){}
  if(['ru','en'].includes(params.get('lang')))lang=params.get('lang');
  const pick=(node,prefix)=>node.dataset[prefix+(lang==='ru'?'Ru':'En')];
  const chosen=document.querySelector('[data-chosen]');
  const wanted=params.get('item_id')||params.get('item')||params.get('project');
  const valid=window.PORTFOLIO?.items.concat(window.PORTFOLIO.films||[]).find(i=>i.id===wanted);
  function paint(){
    root.lang=lang;
    for(const node of document.querySelectorAll('[data-en][data-ru]'))node.textContent=node.dataset[lang];
    for(const [attr,prefix] of [['alt','alt'],['placeholder','placeholder'],['aria-label','label'],['href','href'],['poster','poster'],['src','src']]){
      for(const node of document.querySelectorAll('[data-'+prefix+'-en][data-'+prefix+'-ru]')){
        const value=pick(node,prefix);
        if(node.getAttribute(attr)!==value)node.setAttribute(attr,value);
      }
    }
    for(const n of document.querySelectorAll('[data-submit-label-en]')) {
      if(!n.disabled)n.textContent=pick(n,'submitLabel');
    }
    // file: localStorage can be scoped to each document rather than to the whole folder.
    if(location.protocol==='file:'){
      for(const a of document.querySelectorAll('a[href]')){
        const href=a.getAttribute('href');
        if(!/^[a-z0-9-]+\.html(?:[?#]|$)/i.test(href))continue;
        const url=new URL(href,location.href);
        url.searchParams.set('lang',lang);
        a.setAttribute('href',url.pathname.split('/').pop()+url.search+url.hash);
      }
    }
    if(toggle){
      toggle.textContent=lang==='ru'?'EN':'RU';
      toggle.setAttribute('aria-label',lang==='ru'?'Switch to English':'Переключить на русский');
    }
    if(chosen&&valid){
      const section=window.PORTFOLIO.sections.find(s=>s.id===valid.section);
      chosen.querySelector('img').src=valid.poster?(lang==='ru'&&valid.altPoster?valid.altPoster:valid.poster):(lang==='ru'&&valid.altSrc?valid.altSrc:valid.src);
      chosen.querySelector('strong').textContent=section[lang]+' / '+valid[lang];
      chosen.hidden=false;
      const hidden=document.querySelector('input[name="selectedProject"]');
      if(hidden)hidden.value=valid[lang];
    }
    try{localStorage.setItem('northstar-lang',lang);}catch(_){}
    document.dispatchEvent(new CustomEvent('portfolio:language',{detail:{language:lang}}));
  }
  toggle?.addEventListener('click',()=>{lang=lang==='en'?'ru':'en';paint();});
  const menu=document.querySelector('.nav-menu');
  if(menu){
    const summary=menu.querySelector('summary');
    document.addEventListener('click',e=>{if(menu.open&&(!menu.contains(e.target)||e.target.closest('a')))menu.open=false;});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;summary.focus();}});
    document.addEventListener('focusin',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false;});
  }
  paint();
})();
