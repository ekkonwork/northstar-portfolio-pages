/* Exercise the shipped comparison and film viewer against a minimal browser surface. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const script=fs.readFileSync(new URL('../js/editorial.js',import.meta.url),'utf8');

function harness(protocol='https:'){
  const elements=[];
  class Node {
    constructor(tag='div',dataset={}){
      this.tagName=tag.toUpperCase();this.dataset=dataset;this.handlers={};this.map={};this.children=[];
      this.style={setProperty(key,value){this[key]=value;}};
      const classes=new Set();
      this.classList={add:k=>classes.add(k),remove:k=>classes.delete(k),
        contains:k=>classes.has(k),toggle:k=>{if(classes.has(k))classes.delete(k);else classes.add(k);return classes.has(k);}};
      this.paused=true;this.hidden=false;this.isConnected=true;
      elements.push(this);
    }
    querySelector(k){
      if(k==='video')return this.children.find(x=>x.tagName==='VIDEO');
      return this.map[k]||null;
    }
    querySelectorAll(k){return this.map[k]||[];}
    addEventListener(k,fn){(this.handlers[k]||=[]).push(fn);}
    fire(type,data={}){for(const fn of this.handlers[type]||[])fn({target:this,type,...data});}
    dispatchEvent(e){this.fire(e.type,e);}
    setAttribute(k,v){this[k]=String(v);}
    hasAttribute(k){return Object.hasOwn(this,k);}
    removeAttribute(k){delete this[k];}
    append(...nodes){for(const node of nodes)node.parentNode=this;this.children.push(...nodes);}
    replaceChildren(){for(const node of this.children)node.parentNode=null;this.children=[];}
    closest(s){return this.tagName==='BUTTON'&&s==='button'||this.tagName==='A'&&s.startsWith('a[')?this:null;}
    showModal(){this.open=true;}
    close(){this.open=false;this.fire('close');}
    focus(){this.focused=true;}
    play(){this.paused=false;return Promise.resolve();}
    pause(){this.paused=true;}
    load(){this.cleaned=true;}
  }
  const doc=new Node(),root=new Node('html');
  doc.documentElement=root;root.lang='ru';doc.createElement=tag=>new Node(tag);
  doc.body=new Node('body',{page:'motion'});
  const modal=new Node('dialog'),content=new Node(),contact=new Node('a'),index=new Node(),sequence=new Node('button');
  const controls=new Node(),next=new Node('button',{step:'1'}),back=new Node('button',{step:'-1'});
  const reference=new Node('button',{viewMode:'source'}),comparison=new Node('button',{viewMode:'compare'});
  controls.map['[data-view-mode]']=[reference,comparison];
  modal.map={'.viewer-modes':controls,'#sequence':sequence};
  const media=new Node('video'),filter1=new Node('button',{filter:'a'}),filter2=new Node('button',{filter:'b'});
  const aShelf=new Node('section',{shelf:'a'}),bShelf=new Node('section',{shelf:'b'}),count=new Node();
  const make=(key,section)=>({id:key,src:key+'.mp4',poster:key+'.webp',section,en:'EN '+key,ru:'RU '+key});
  const films=[make('a-1','a'),make('a-2','a'),make('b-1','b')];
  const items=[{...make('source','a'),source:'source',src:'source.webp'},{...make('detail','a'),source:'source',src:'new.webp',altSrc:'new-ru.webp'}];
  const P={sections:[{id:'a',en:'Fashion',ru:'Одежда'},{id:'b',en:'Food',ru:'Еда'}],films,items,groups:{}};
  const links=films.map(f=>new Node('a',{film:f.id}));
  const still=new Node('a',{view:'detail',mode:'compare'}),holder=new Node(),control=new Node('input'),magnify=new Node('button');
  const container=new Node();
  control.value='48';holder.map.input=control;container.map={'[data-zoom-compare]':magnify,'[data-view]':still};container.append(holder);
  doc.map={'#viewer':modal,'#viewerMedia':content,'#viewerContact':contact,'#viewerTitle':new Node(),
    '#viewerContext':new Node(),'#viewerIndex':index,'#openSource':new Node('a'),'#filmCount':count,
    '[data-filter]':[filter1,filter2],'[data-shelf]':[aShelf,bShelf],'[data-compare]':[holder],video:[media]};
  Object.defineProperty(doc.map,'[data-shelf]:not([hidden]) .film-link',{get(){
    return links.filter((_,i)=>!(i===2?bShelf:aShelf).hidden);
  }});
  const events=[];
  doc.addEventListener('portfolio:event',e=>events.push(e.detail));
  const window={PORTFOLIO:P};
  vm.runInNewContext(script,{window,document:doc,location:{protocol},Image:class extends Node{constructor(){super('img');}},
    CustomEvent:class{constructor(type,opts){this.type=type;this.detail=opts.detail;}}},{filename:'editorial.js'});
  function click(target,aux=false){
    let canceled=false;
    const event={target,button:0,ctrlKey:aux,preventDefault:()=>{canceled=true;}};
    if(target.tagName==='BUTTON')modal.fire('click',event);
    else doc.fire('click',event);
    return canceled;
  }
  const active=()=>content.querySelector('video');
  return {P,Node,doc,modal,root,active,click,media,content,contact,index,sequence,next,back,reference,comparison,control,
    holder,magnify,events,links,still,filter1,filter2,count,collection:new Node('a',{film:'a-1',sequence:'series'}),
    all:new Node('a',{film:'a-1',sequence:'all'})};
}
{
  const h=harness();
  h.filter1.fire('click');assert.equal(h.count.textContent,'2');
  h.filter2.fire('click');assert.equal(h.count.textContent,'1');
  assert.equal(h.click(h.links[2],true),false,'Do not intercept an auxiliary click.');
  h.media.paused=false;assert(h.click(h.links[2]));
  assert(h.media.paused);assert.equal(h.index.textContent,'1 / 1');assert(h.sequence.hidden);
  h.modal.close();assert(h.links[2].focused&&!h.active());
  assert(h.click(h.all));
  assert.equal(h.index.textContent,'1 / 3','Play all is independent of hidden shelves.');
  assert(!h.sequence.hidden);assert.equal(h.sequence['aria-pressed'],'true');
  const first=h.active();assert(first.controls&&first.playsInline&&!first.paused);
  first.fire('ended');assert.equal(h.active().src,'a-2.mp4');assert(first.paused&&first.cleaned);
  first.fire('ended');assert.equal(h.active().src,'a-2.mp4','Retired players must not advance a new queue.');
  h.active().fire('ended');
  assert.equal(h.active().src,'b-1.mp4');assert.equal(h.contact.href,'contact.html?item=b-1');
  h.active().fire('ended');assert.equal(h.sequence['aria-pressed'],'false','The sequence must end, not repeat.');
  h.click(h.back);assert.equal(h.active().src,'a-2.mp4');
  h.doc.hidden=true;h.doc.fire('visibilitychange');assert(h.active().paused);
  h.modal.close();assert(h.all.focused);
  h.click(h.collection);assert.equal(h.index.textContent,'1 / 2');
  h.click(h.sequence);h.active().fire('ended');assert.equal(h.index.textContent,'1 / 2');
  h.modal.close();
}
{
  const h=harness('file:');
  h.magnify.fire('click');assert.equal(h.magnify['aria-pressed'],'true');assert(h.holder.classList.contains('magnified'));
  h.control.value='13';h.control.fire('input');assert.equal(h.holder.style['--split'],'13%');
  h.control.fire('change');assert.equal(h.events.at(-1).name,'reference_compare');
  h.click(h.still);assert.equal(h.contact.href,'contact.html?item=detail&lang=ru');assert(h.sequence.hidden);
  assert.equal(h.content.children.length,2);
  assert.equal(h.content.children[0].children[0].src,'source.webp');
  assert.equal(h.content.children[1].children[0].src,'new-ru.webp');
  h.click(h.reference);assert.equal(h.content.children.length,1);assert.equal(h.content.children[0].children[0].src,'source.webp');
  h.click(h.comparison);assert.equal(h.content.children.length,2);
  h.modal.close();assert(h.still.focused&&!h.root.classList.contains('viewing'));
}
{
  // Exercise translated cuts, source-only plate comparisons and the six-cut
  // queue against the actual current catalog rather than a synthetic URL.
  const source=fs.readFileSync(new URL('../js/curated.js',import.meta.url),'utf8');
  const P=JSON.parse(source.split('window.PORTFOLIO = ')[1].trim().replace(/;$/,''));
  const h=harness();
  Object.assign(h.P,P);
  h.doc.body.dataset.page='director';
  const picks=P.highlights.map(id=>P.films.find(f=>f.id===id));
  assert.equal(picks.length,6);
  assert.equal(new Set(picks).size,6);
  const primer=new h.Node('a',{film:picks[0].id,sequence:'highlights'});
  h.click(primer);
  for(const [i,pick] of picks.entries()){
    const v=h.active();
    assert.equal(h.index.textContent,(i+1)+' / 6');
    assert.equal(v.src,pick.altSrc||pick.src);
    assert.equal(h.contact.href,'contact.html?item='+pick.id);
    v.fire('ended');
  }
  assert.equal(h.sequence['aria-pressed'],'false');
  h.modal.close();assert(primer.focused);
  const projects=P.showcases.filter(p=>p.film).slice(0,4).reverse();
  assert.equal(projects.length,4,'Four different films in the custom selection');
  const playlist=projects.map(p=>p.film);
  const custom=new h.Node('a',{film:playlist[0],sequence:'selection',playlist:playlist.join(',')});
  h.click(custom);
  for(const [k,id] of playlist.entries()){
    const reading=P.films.find(f=>f.id===id);
    assert.equal(h.index.textContent,(k+1)+' / 4');
    const v=h.active();assert.equal(v.src,reading.altSrc||reading.src);
    assert.equal(h.contact.href,'contact.html?item='+id);
    v.fire('ended');
  }
  assert.equal(h.sequence['aria-pressed'],'false');
  h.modal.close();assert(custom.focused);
  h.doc.body.dataset.page='campaign';
  for(const p of new Set(P.films.map(f=>f.project))){
    const cuts=P.films.filter(f=>f.project===p);
    const trigger=new h.Node('a',{film:cuts[0].id,sequence:'project'});
    h.click(trigger);
    for(const [i,cut] of cuts.entries()){
      const v=h.active();
      assert.equal(h.index.textContent,(i+1)+' / '+cuts.length);
      assert.equal(v.src,cut.altSrc||cut.src);assert.equal(v.poster,cut.altPoster||cut.poster);
      assert.equal(v.children.length,cut.sound?2:0);
      if(cut.sound){
        assert.equal(v.muted,true,'Automatic playlists never start audible.');
        assert.deepEqual(v.children.map(t=>t.src),['subtitles/rollout-en.vtt','subtitles/rollout-ru.vtt']);
      }
      v.fire('ended');
    }
    h.modal.close();
  }
  const ad=P.films.find(f=>f.sound);
  if(ad){
    const show=new h.Node('a',{film:ad.id});h.click(show);
    assert.equal(h.active().muted,false,'A direct intentional open retains sound.');
    assert.equal(h.active().src,ad.altSrc);
    h.modal.close();
  }
  for(const raw of P.references){
    const layout=P.items.find(i=>i.source===raw.id);
    assert(layout,'Every source-only proof has a layout.');
    const compare=new h.Node('a',{view:layout.id,mode:'compare'});
    h.click(compare);
    assert.equal(h.content.children[0].children[0].src,raw.src);
    assert.equal(h.content.children[1].children[0].src,layout.altSrc||layout.src);
    h.click(h.reference);assert.equal(h.doc.map['#openSource'].href,raw.src);
    h.click(h.next);
    assert(!P.references.some(r=>h.contact.href.endsWith('='+r.id)),'Do not submit references as project items.');
    h.modal.close();
  }
}
console.log('PASS: six-cut highlights, project queues, language editions, independent native players, filters, once-through sequences, queue cleanup, selected inquiry, 2× and side-by-side comparison, translated originals and focus restoration.');
