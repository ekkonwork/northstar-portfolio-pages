/* A short list is an ordered, validated fragment of public project IDs.
 * Nothing is stored or submitted. Opening a set never starts playback.
 */
(()=>{
  'use strict';
  const P=window.PORTFOLIO;
  if(!P?.showcases?.length)return;
  const catalogue=new Map(P.showcases.map(item=>[item.id,item]));
  const $=(key,parent=document)=>parent.querySelector(key);
  const all=(key,parent=document)=>Array.from(parent.querySelectorAll(key));
  const lang=()=>document.documentElement.lang==='ru'?'ru':'en';
  const tr=(en,ru)=>lang()==='ru'?ru:en;
  const fragment=items=>'#set='+items.join(',');
  const getSet=()=>{
    if(!/^#set=[a-z0-9-]{1,16}(?:,[a-z0-9-]{1,16}){0,3}$/.test(location.hash))return [];
    const items=location.hash.slice(5).split(',');
    if(items.some(k=>!catalogue.has(k))||items.length!==new Set(items).size)return [];
    return items;
  };
  const study=id=>P.items.find(i=>i.id===catalogue.get(id)?.image);
  const src=item=>lang()==='ru'&&item.altSrc?item.altSrc:item.src;
  const title=id=>catalogue.get(id)[lang()];
  function preview(key){
    const picture=document.createElement('img');
    picture.src=src(study(key));picture.width=54;picture.height=54;picture.alt='';
    return picture;
  }
  const pitch=$('[data-selected-projects]');
  if(pitch){
    const refresh=()=>{
      const keys=getSet(),single=$('[data-chosen]');
      pitch.hidden=!keys.length||Boolean(single&&!single.hidden);
      const picks=pitch.hidden?[]:keys;
      const row=$('[data-selected-list]',pitch);
      row.replaceChildren();
      for(const key of picks){
        const li=document.createElement('li');
        li.append(preview(key),document.createTextNode(title(key)));
        row.append(li);
      }
      pitch.dataset.examples=picks.map(title).join(', ');
      if(picks.length)$('a',pitch).href='campaigns.html?lang='+lang()+fragment(picks);
    };
    refresh();
    document.addEventListener('portfolio:language',refresh);
    window.addEventListener('hashchange',refresh);
    return;
  }
  const header=$('[data-set-cover]'),wall=$('.brief-wall'),tray=$('[data-tray]');
  if(!header||!wall||!tray)return;
  const personal=$('[data-see-set]'),reset=$('[data-clear-set]'),count=$('[data-pin-count]');
  const names=$('[data-pins-status]'),shelf=$('[data-strip]');
  const media=$('[data-set-film]'),clipText=$('[data-film-label]');
  const contact=$('[data-set-contact]'),field=$('[data-copy-field]');
  const note=$('[data-copy-note]'),share=$('[data-copy-set]'),paper=$('[data-paper-set]');
  const codeButton=$('[data-show-qr]'),codeBox=$('#selection-code'),pattern=$('[data-set-pattern]');
  function revealCode(open){
    codeButton.setAttribute('aria-expanded',String(open));
    codeBox.classList.toggle('show-code',open);
  }
  codeButton.addEventListener('click',()=>revealCode(codeButton.getAttribute('aria-expanded')!=='true'));
  const full=[$('.director-hero'),$('.director-lead'),$('.brief-filter-bar')];
  const cards=all('[data-set-id]',wall);
  const lookup=new Map(cards.map(c=>[c.dataset.setId,c]));
  const order=new Map(cards.map((card,n)=>[card,n]));
  const pins=all('[data-pin]',wall);
  const chosen=[];
  let browse=true,revision=0;
  if(P.showcases.some(c=>!lookup.has(c.id)||!study(c.id)))return;
  function namesAndButtons(){
    const total=chosen.length,limit=total>=4;
    for(const button of pins){
      const on=chosen.includes(button.dataset.pin);
      button.setAttribute('aria-pressed',String(on));
      button.setAttribute('aria-disabled',String(limit&&!on));
      button.hidden=!browse;
    }
    names.textContent=chosen.map(title).join(', ');
    count.textContent=total+' / 4';
    tray.hidden=!browse||!total;
    personal.setAttribute('href',total?fragment(chosen):'#selection');
    shelf.replaceChildren();
    for(const key of chosen){
      const minus=document.createElement('button');
      minus.type='button';minus.dataset.unpin=key;
      minus.setAttribute('aria-label',tr('Remove: ','Удалить: ')+title(key));
      minus.title=minus.getAttribute('aria-label');
      minus.append(preview(key));
      minus.addEventListener('click',()=>{
        toggle(key);
        const focus=$('button',shelf)||pins.find(x=>x.dataset.pin===key);
        focus?.focus({preventScroll:true});
      });
      shelf.append(minus);
    }
  }
  function toggle(key){
    if(!browse||!lookup.has(key))return;
    if(chosen.includes(key))chosen.splice(chosen.indexOf(key),1);
    else if(chosen.length<4)chosen.push(key);
    else{
      names.textContent=tr('Four projects selected. Remove one to add another.','В подборке четыре проекта. Удалите один, чтобы добавить другой.');
      return;
    }
    namesAndButtons();
  }
  for(const button of pins)button.addEventListener('click',()=>toggle(button.dataset.pin));
  for(const entry of all('[data-use-set]'))entry.addEventListener('click',()=>{
    const picks=entry.dataset.useSet.split(',');
    if(picks.length<=4&&picks.every(key=>lookup.has(key)))location.hash=fragment(picks);
  });
  reset.addEventListener('click',()=>{
    chosen.length=0;namesAndButtons();
    $('[data-intent-filter][aria-pressed=true]')?.focus({preventScroll:true});
  });
  const cleanLink=()=>{
    const page=$('link[rel=canonical]');
    if(!page)return '';
    const url=new URL('campaigns.html',page.href);
    if(url.protocol!=='https:')return '';
    url.searchParams.set('lang',lang());
    url.hash=fragment(chosen);
    return url.href;
  };
  const updateCopy=()=>{
    revision++;
    note.textContent='';field.value='';field.hidden=true;
  };
  function localize(){
    namesAndButtons();
    updateCopy();
    if(browse)return;
    contact.setAttribute('href','contact.html?lang='+lang()+fragment(chosen));
    const dst=cleanLink();
    share.hidden=!dst;
    paper.href=dst||'campaigns.html';
    if(dst)paper.textContent=dst.replace(/^https:\/\//,'');
    const symbol=window.selectionCode?.(dst);
    codeButton.hidden=!symbol;
    if(!symbol)revealCode(false);
    pattern.setAttribute('d',symbol?.path||'');
    codeBox.classList.toggle('with-code',Boolean(symbol));
    $('[data-paper-contact]',codeBox).setAttribute('href',contact.getAttribute('href'));
    const cuts=chosen.map(k=>catalogue.get(k).film).filter(Boolean).map(id=>P.films.find(f=>f.id===id)).filter(Boolean);
    media.hidden=!cuts.length;
    if(cuts.length){
      media.dataset.film=cuts[0].id;
      media.dataset.playlist=cuts.map(f=>f.id).join(',');
      media.href=src(cuts[0]);
      const n=cuts.length;
      clipText.textContent=n===1?tr('Play film','Смотреть ролик'):tr('Play '+n+' films','Смотреть '+n+' ролика');
    }
  }
  function show(land){
    const keys=getSet();
    if(!keys.length&&browse)return;
    browse=!keys.length;
    revealCode(false);
    if(!browse)chosen.splice(0,chosen.length,...keys);
    for(const element of full)element.hidden=!browse;
    header.hidden=browse;
    document.body.classList.toggle('view-set',!browse);
    wall.dataset.setSize=browse?'':String(keys.length);
    const arranged=browse?cards:[...keys.map(k=>lookup.get(k)),...cards.filter(c=>!keys.includes(c.dataset.setId))];
    for(const [index,entry] of arranged.entries()){
      entry.hidden=!browse&&index>=keys.length;
      $('span[data-project-position]',entry).textContent=String(1+(browse?order.get(entry):index)).padStart(2,'0');
      if(!entry.hidden&&!browse)$('img',entry).loading='eager';
      wall.append(entry);
    }
    if(browse)$('[data-intent-filter="all"]')?.click();
    else{
      const address=fragment(chosen);
      // The final pilot goes to the same optional brief as the first CTA.
      for(const a of all('.director-close [data-contact-link]'))a.setAttribute('href','contact.html?lang='+lang()+address);
    }
    if(browse)for(const a of all('.director-close [data-contact-link]'))a.setAttribute('href','contact.html?lang='+lang());
    localize();
    if(land)requestAnimationFrame(()=>{
      if(!browse){
        window.scrollTo({top:0,behavior:'instant'});
        $('[data-set-heading]',header).focus({preventScroll:true});
      }else if(location.hash==='#studies'){
        $('#studies').scrollIntoView({block:'start',behavior:'instant'});
        $('summary',$('#studies'))?.focus({preventScroll:true});
      }
    });
  }
  document.addEventListener('portfolio:language',()=>{
    localize();
    if(!browse)for(const a of all('.director-close [data-contact-link]'))a.setAttribute('href',contact.getAttribute('href'));
  });
  window.addEventListener('hashchange',()=>show(true));
  share.addEventListener('click',async()=>{
    if(browse)return;
    const url=cleanLink();
    if(!url)return;
    updateCopy();
    const expected=revision;
    try{
      await navigator.clipboard.writeText(url);
      if(revision===expected)note.textContent=tr('Link copied','Ссылка скопирована');
    }catch(_){
      if(revision!==expected)return;
      note.textContent=tr('Copy the link below','Скопируйте ссылку ниже');
      field.hidden=false;field.value=url;field.focus({preventScroll:true});field.select();
    }
  });
  $('[data-print-set]').addEventListener('click',()=>{if(!browse)window.print();});
  show(false);
})();
