/* Progressive enhancements only: real media links and native controls are the baseline. */
(() => {
  'use strict';
  const P=window.PORTFOLIO;
  if(!P)return;
  const lang=()=>document.documentElement.lang==='ru'?'ru':'en';
  const tr=(en,ru)=>lang()==='ru'?ru:en;
  const local=(work)=>lang()==='ru'&&work.altSrc?work.altSrc:work.src;
  const $=(selector,parent=document)=>parent.querySelector(selector);
  const all=(selector,parent=document)=>Array.from(parent.querySelectorAll(selector));
  const emit=(name,params)=>document.dispatchEvent(new CustomEvent('portfolio:event',{detail:{name,params}}));

  // Aligned stills retain the exact same frame. The native range supports touch, arrows, Home and End.
  for(const holder of all('[data-compare]')){
    const control=$('input',holder);
    const update=()=>{
      holder.style.setProperty('--split',control.value+'%');
      control.setAttribute('aria-valuetext',tr(control.value+'% original',control.value+'% исходного кадра'));
    };
    const magnifier=$('[data-zoom-compare]',holder.parentNode);
    if(magnifier)magnifier.addEventListener('click',()=>{
      magnifier.setAttribute('aria-pressed',String(holder.classList.toggle('magnified')));
    });
    control.addEventListener('input',update);update();
    document.addEventListener('portfolio:language',update);
    control.addEventListener('change',()=>{
      const work=P.items.find(i=>i.id===$('[data-view]',holder.parentNode)?.dataset.view);
      if(work)emit('reference_compare',{sector:work.section,item_id:work.id,view_mode:'compare'});
    });
  }
  for(const detail of all('details[data-brief]')){
    detail.addEventListener('toggle',()=>{
      if(!detail.open)return;
      for(const other of all('details[data-brief]'))if(other!==detail)other.open=false;
      for(const art of all('[data-proof]'))art.hidden=art.dataset.proof!==detail.dataset.brief;
    });
  }
  const filters=all('[data-filter]');
  for(const control of filters)control.addEventListener('click',()=>{
    const chosen=control.dataset.filter;
    for(const filter of filters)filter.setAttribute('aria-pressed',String(filter===control));
    for(const shelf of all('[data-shelf]'))shelf.hidden=chosen!=='all'&&shelf.dataset.shelf!==chosen;
    $('#filmCount').textContent=String(all('[data-shelf]:not([hidden]) .film-link').length);
  });
  const players=all('video');
  function stopOtherPlayers(except){
    for(const el of players)if(el!==except&&!el.paused)el.pause();
  }
  for(const el of players)el.addEventListener('play',()=>stopOtherPlayers(el));
  if('IntersectionObserver' in window){
    const pause=new IntersectionObserver(entries=>{
      for(const e of entries)if(!e.isIntersecting&&!e.target.paused&&document.pictureInPictureElement!==e.target)e.target.pause();
    });
    for(const el of players)pause.observe(el);
  }
  const nav=$('.series-nav');
  if(nav && 'IntersectionObserver' in window){
    const spy=new IntersectionObserver(entries=>{
      for(const e of entries)if(e.isIntersecting){
        for(const a of all('a',nav)){
          if(a.hash==='#'+e.target.id)a.setAttribute('aria-current','location');
          else a.removeAttribute('aria-current');
        }
      }
    },{rootMargin:'-8% 0px -55% 0px'});
    for(const s of all('.project-group,#films'))spy.observe(s);
  }

  const modal=$('#viewer');
  if(!modal||typeof modal.showModal!=='function')return;
  const content=$('#viewerMedia'),modes=$('.viewer-modes',modal),cta=$('#viewerContact'),original=$('#openSource');
  let trigger=null,queue=[],index=0,mode='result',isFilm=false,automatic=false;
  const sequence=$('#sequence',modal);
  function setSequence(enabled){
    automatic=enabled;
    sequence.setAttribute('aria-pressed',String(enabled));
  }
  const item=id=>P.items.find(i=>i.id===id)||P.references?.find(i=>i.id===id);
  function clean(){
    const video=$('video',content);
    if(video){video.pause();video.removeAttribute('src');video.load();}
    content.replaceChildren();
  }
  function figure(work,title){
    const fig=document.createElement('figure');
    const img=new Image();
    img.src=local(work);img.alt=lang()==='ru'?work.noteRu:work.noteEn;
    const caption=document.createElement('figcaption');
    caption.textContent=title?title+' · '+work[lang()]:work[lang()];
    fig.append(img,caption);
    return fig;
  }
  function render(){
    const current=queue[index];
    if(!current)return;
    clean();
    const context=P.sections.find(s=>s.id===current.section);
    const group=(P.groups[current.section]||[]).find(g=>g.ids.includes(current.id));
    $('#viewerTitle').textContent=current[lang()];
    $('#viewerContext').textContent=context[lang()]+' / '+(isFilm?tr('Film','Видео'):group?.[lang()]||tr('Still','Кадр'));
    $('#viewerIndex').textContent=(index+1)+' / '+queue.length;
    const pointer=current.id;
    cta.href='contact.html?item='+encodeURIComponent(pointer)+(location.protocol==='file:'?'&lang='+lang():'');
    cta.dataset.itemId=pointer;
    original.href=local(current);
    modes.hidden=isFilm;sequence.hidden=!isFilm||queue.length<2;
    content.className='viewer-media';
    if(isFilm){
      const film=document.createElement('video');
      film.controls=true;film.playsInline=true;film.preload='metadata';
      film.poster=lang()==='ru'&&current.altPoster?current.altPoster:current.poster;
      film.src=local(current);
      film.setAttribute('aria-label',current[lang()]+(current.sound?tr(' · Music and effects',' · Музыка и звуки'):''));
      if(current.sound){
        // No surprise audio in a continuous queue. Direct playback uses native volume.
        film.muted=automatic;
        for(const [code,title] of [['en','English'],['ru','Русский']]){
          const track=document.createElement('track');
          track.kind='captions';track.label=title;track.srclang=code;
          track.src='subtitles/'+current.project+'-'+code+'.vtt';film.append(track);
        }
      }
      film.addEventListener('ended',()=>{
        if(!automatic||!modal.open||film.parentNode!==content)return;
        if(index+1>=queue.length){setSequence(false);return;}
        step(1);
      });
      content.append(film);
      film.play().catch(()=>{ /* Native play remains available under browser autoplay restrictions. */ });
      return;
    }
    const source=item(current.source);
    const hasReference=source&&source!==current;
    modes.hidden=!hasReference;
    if(!hasReference)mode='result';
    for(const b of all('[data-view-mode]',modes))b.setAttribute('aria-pressed',String(b.dataset.viewMode===mode));
    if(mode==='compare')content.classList.add('side-by-side');
    if(mode!=='result')content.append(figure(source,tr('Reference','Исходник')));
    if(mode!=='source')content.append(figure(current,mode==='compare'?tr('Result','Результат'):''));
    if(mode==='source')original.href=local(source);
    if(mode==='compare')emit('reference_compare',{sector:context.id,item_id:current.id,view_mode:mode});
  }
  function open(link){
    isFilm=Boolean(link.dataset.film);
    const id=isFilm?link.dataset.film:link.dataset.view;
    const selected=(isFilm?P.films:P.items).find(i=>i.id===id);
    if(!selected)return false;
    trigger=link;
    setSequence(isFilm&&Boolean(link.dataset.sequence));
    if(isFilm&&link.dataset.sequence==='all')queue=P.films;
    else if(isFilm&&link.dataset.sequence==='selection'){
      const ids=(link.dataset.playlist||'').split(',');
      const known=new Set((P.showcases||[]).map(c=>c.film).filter(Boolean));
      if(!ids.length||ids.length>4||ids[0]!==selected.id||new Set(ids).size!==ids.length||ids.some(i=>!known.has(i)))return false;
      queue=ids.map(id=>P.films.find(f=>f.id===id)).filter(Boolean);
    }else if(isFilm&&link.dataset.sequence==='highlights'){
      queue=(P.highlights||[]).map(id=>P.films.find(f=>f.id===id)).filter(Boolean);
    }else if(isFilm&&document.body.dataset.page==='motion'&&!link.dataset.sequence){
      const visible=new Set(all('[data-shelf]:not([hidden]) .film-link').map(n=>n.dataset.film));
      queue=P.films.filter(f=>visible.has(f.id));
    }else{
      const withinProject=Boolean(link.dataset.sequence)||['case','edition','campaign','director'].includes(document.body.dataset.page);
      queue=(isFilm?P.films:P.items).filter(i=>i.section===selected.section&&(!withinProject||!selected.project||i.project===selected.project));
    }
    index=queue.indexOf(selected);
    if(index<0)return false;
    mode=link.dataset.mode||'result';
    stopOtherPlayers();
    modal.showModal();
    document.documentElement.classList.add('viewing');
    render();
    if(!isFilm)emit('image_open',{item_id:id,sector:selected.section,view_mode:mode});
    return true;
  }
  function step(n){
    index=(index+n+queue.length)%queue.length;mode='result';render();
    if(!isFilm)emit('image_open',{item_id:queue[index].id,sector:queue[index].section,view_mode:mode});
  }
  document.addEventListener('click',event=>{
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const a=event.target.closest('a[data-view],a[data-film]');
    if(a&&open(a))event.preventDefault();
  });
  modal.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(event.target===modal||button?.hasAttribute('data-close'))modal.close();
    else if(button===sequence)setSequence(!automatic);
    else if(button?.dataset.step)step(Number(button.dataset.step));
    else if(button?.dataset.viewMode){mode=button.dataset.viewMode;render();}
  });
  modal.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='VIDEO')return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();step(e.key==='ArrowRight'?1:-1);
    }
  });
  modal.addEventListener('close',()=>{
    clean();document.documentElement.classList.remove('viewing');
    if(trigger?.isConnected)trigger.focus({preventScroll:true});
    trigger=null;queue=[];setSequence(false);
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stopOtherPlayers();$('video',content)?.pause();}
  });
})();
