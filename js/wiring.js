/* Inspect the exact API object already printed in the selected replay section.
 * This is a read-only graph explorer; nothing is sent to a compute service.
 */
(()=>{
  'use strict';
  const root=document.querySelector('[data-trace]');
  if(!root)return;
  const get=selector=>root.querySelector(selector);
  const all=selector=>Array.from(root.querySelectorAll(selector));
  const buttons=all('button[data-node]'),links=all('[data-from][data-to]'),branches=all('[data-branch]');
  const fields=get('[data-parameters]'),resolution=get('[data-resolution]');
  const notes=all('[data-node-note]');
  const output={'5':'master','7':'preview','14':'review'};
  let api=null,selected='4',branch='5',active=null;
  function collect(id,found=new Set()){
    if(found.has(id))return found;
    found.add(id);
    for(const input of Object.values(api[id].inputs)){
      if(Array.isArray(input))collect(input[0],found);
    }
    return found;
  }
  function show(id,reroute=true){
    if(!api?.[id])return;
    if(reroute&&!collect(branch).has(id))branch=Object.keys(output).find(n=>collect(n).has(id));
    if(!branch)return;
    const pass=collect(branch),up=collect(id);
    const isBefore=(a,b)=>a!==b&&collect(b).has(a);
    const onPath=n=>pass.has(n)&&(up.has(n)||isBefore(id,n));
    selected=id;
    for(const b of branches)b.setAttribute('aria-pressed',String(b.dataset.branch===branch));
    for(const b of buttons){
      const n=b.dataset.node,current=id===n;
      b.setAttribute('aria-pressed',String(current));b.tabIndex=current?0:-1;
      b.classList.toggle('wired',pass.has(n));b.classList.toggle('hot',onPath(n));
    }
    for(const w of links){
      const {from,to}=w.dataset;
      w.classList.toggle('wired',pass.has(from)&&pass.has(to));
      w.classList.toggle('hot',onPath(from)&&onPath(to));
    }
    for(const entry of notes)entry.hidden=entry.dataset.nodeNote!==id;
    fields.replaceChildren();
    for(const [name,value] of Object.entries(api[id].inputs)){
      const term=document.createElement('dt'),data=document.createElement('dd');
      term.textContent=name;
      if(Array.isArray(value)){
        const [from,slot]=value;
        const jump=document.createElement('button');jump.type='button';
        jump.textContent='↖ '+String(from).padStart(2,'0')+' · '+api[from].class_type+' ['+slot+']';
        jump.addEventListener('click',()=>{show(from);get('[data-node="'+from+'"]').focus({preventScroll:true});});
        data.append(jump);
      }else data.textContent=String(value);
      fields.append(term,data);
    }
    const w=Number(active.querySelector('.proof-result img').getAttribute('width'));
    const h=Number(active.querySelector('.proof-result img').getAttribute('height'));
    const dims=branch==='5'?[w,h]:branch==='7'?[480,Math.round(h*480/w)]:[1216,Math.round(h*400/w)];
    resolution.textContent=dims.join(' × ');
    get('[data-destination]').setAttribute('href','evidence/'+active.id.slice(6)+'/'+output[branch]+'.png');
  }
  function refresh(){
    const entry=document.querySelector('[data-replay]:not([hidden])');
    if(!entry)return;
    const json=entry.querySelector('.proof-source code')?.textContent;
    const key=entry.id.slice(6);
    if(!json||!/^[a-z0-9-]+$/.test(key))return;
    try{
      api=JSON.parse(json);active=entry;
      get('[data-trace-title]').textContent=entry.dataset.title;
      get('[data-canvas]').setAttribute('href','canvas/'+key+'.json');
      get('[data-replay-source]').setAttribute('href','evidence/'+key+'/replay-'+key+'.zip');
      show(selected);
      root.hidden=false;
      root.parentElement.classList.add('trace-enabled');
    }catch(_){
      root.hidden=true;root.parentElement.classList.remove('trace-enabled');
    }
  }
  for(const [i,b] of buttons.entries()){
    b.addEventListener('click',()=>show(b.dataset.node));
    b.addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      const target={Home:0,End:buttons.length-1,ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1}[e.key];
      if(target===undefined)return;
      e.preventDefault();
      const next=buttons[(target+buttons.length)%buttons.length];
      show(next.dataset.node);next.focus();
    });
  }
  for(const b of branches)b.addEventListener('click',()=>{branch=b.dataset.branch;show(branch,false);});
  window.addEventListener('hashchange',refresh);
  document.addEventListener('portfolio:language',refresh);
  refresh();
})();
