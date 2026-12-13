/* No counters, saved preferences, uploads or remote APIs. All choices stay on this page. */
(()=>{
  'use strict';
  const all=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
  const buttons=all('[data-intent-filter]'),work=all('[data-intent]'),count=document.querySelector('[data-intent-count]');
  for(const button of buttons)button.addEventListener('click',()=>{
    const chosen=button.dataset.intentFilter;
    for(const entry of buttons)entry.setAttribute('aria-pressed',String(entry===button));
    let shown=0;
    for(const card of work){
      card.hidden=chosen!=='all'&&!card.dataset.intent.split(' ').includes(chosen);
      if(!card.hidden)shown++;
    }
    if(count)count.textContent=shown+' / '+work.length;
  });
  // Each image has its own real link and caption. With no JavaScript all choices are visible.
  for(const box of all('[data-choices]')){
    const controls=all('[data-group]',box),panels=all('[data-variant]',box);
    const opts=controls.map(g=>all('button[data-pick]',g));
    if(!opts.length||opts.some(g=>!g.length))continue;
    const selection=opts.map(g=>g.find(b=>b.getAttribute('aria-pressed')==='true')||g[0]);
    const show=()=>{
      const key=selection.map(b=>b.dataset.pick).join(':');
      if(!panels.some(panel=>panel.dataset.variant===key))return;
      for(const [group,entries] of opts.entries()){
        for(const b of entries)b.setAttribute('aria-pressed',String(selection[group]===b));
      }
      for(const panel of panels){
        panel.hidden=panel.dataset.variant!==key;
        if(panel.hidden){
          for(const clip of all('video',panel))if(!clip.paused)clip.pause();
        }
      }
      box.dataset.current=key;
    };
    for(const [group,entries] of opts.entries())for(const [index,b] of entries.entries()){
      b.addEventListener('click',()=>{selection[group]=b;show();});
      b.addEventListener('keydown',e=>{
        if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
        e.preventDefault();
        const i=e.key==='Home'?0:e.key==='End'?entries.length-1:(index+(e.key==='ArrowRight'?1:-1)+entries.length)%entries.length;
        selection[group]=entries[i];show();entries[i].focus({preventScroll:true});
      });
    }
    show();
  }
  for(const row of all('.headline-review')){
    const control=row.querySelector('[data-compare] input');
    const choices=all('[data-headline]',row);
    if(!control||!choices.length)continue;
    const sync=()=>{
      const point=Number(control.value),whole=point===0||point===100;
      row.classList.toggle('whole-proof',whole);
      for(const b of choices)b.setAttribute('aria-pressed',String(Number(b.dataset.headline)===(whole?point:50)));
    };
    for(const b of choices)b.addEventListener('click',()=>{
      control.value=b.dataset.headline;
      control.dispatchEvent(new Event('input',{bubbles:true}));
      control.dispatchEvent(new Event('change',{bubbles:true}));
    });
    control.addEventListener('input',sync);
    sync();
  }
  for(const b of all('[data-guide]')){
    b.addEventListener('click',()=>{
      const active=b.getAttribute('aria-pressed')!=='true';
      b.setAttribute('aria-pressed',String(active));
      b.closest('[data-guide-region]')?.classList.toggle('show-guide',active);
    });
  }
})();
