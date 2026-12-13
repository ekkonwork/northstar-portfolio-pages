/* Run the gallery module, not a second implementation. Stub only DOM and context plumbing. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../js/spatial.js',import.meta.url),'utf8');

function harness({webgl=true,mobile=false,quiet=false,models=false,saveData=false,broken=''}={}){
  const events=(props={})=>({...props,handlers:{},addEventListener(key,fn){(this.handlers[key]||=[]).push(fn);},emit(k,e={}){for(const fn of this.handlers[k]||[])fn(e);}});
  const node=extra=>events({dataset:{},style:{setProperty(k,v){this[k]=v;},removeProperty(k){delete this[k];}},classList:{toggle(k,v){this[k]=v;}},setAttribute(k,v){this[k]=v;},contains(){return false;},focus(){this.focused=true;},...extra});
  let now=0,id=0,draws=0,cam=[],paint2d=0,observation=null;
  const scheduled=new Map(),layers=Array.from({length:4},()=>node()),tabs=layers.map(()=>node()),copies=layers.map(()=>node());
  const panels=layers.map((l,i)=>node({querySelector:()=>copies[i]}));
  const records=[],opened=[];
  const installations=models?['meridian','pull','vyra','arc'].map((mesh,index)=>{
    const canvas=node();
    return node({dataset:{mesh,installation:String(index)},hidden:true,canvas,querySelector:s=>s==='canvas'?canvas:null});
  }):[];
  const rect=()=>({left:0,top:-window.scrollY,width:1380,height:900});
  const shell=node({getBoundingClientRect:rect,offsetHeight:3510});
  const scene=node({parentElement:shell,clientWidth:1380,clientHeight:900,getBoundingClientRect:()=>({...rect(),top:0}),
    querySelectorAll:sel=>({'[data-tab]':tabs,'[data-station]':panels,'[data-plane]':layers,'[data-installation]':installations})[sel]});
  const shader=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,getUniformLocation:(_,v)=>v,
    bufferData:(_,arr)=>{assert(arr.length>10000,'A real geometry stream is uploaded.');},
    uniform3f:(key,...v)=>{if(key==='camera')cam=v;},drawElements:(_,len)=>{assert(len>30000);draws++;}},
    {get:(target,key)=>target[key]||(()=>({}))});
  const ctx=new Proxy({stroke(){paint2d++;},createLinearGradient:()=>({addColorStop(){}})}, {get:(target,key)=>target[key]||(()=>{})});
  const canvas=node({getContext:k=>k==='webgl'?webgl?shader:null:ctx});
  const reduced=events({matches:quiet}),desktop=events({matches:!mobile}),mouse=events({matches:!mobile});
  const window=events({scrollY:0,devicePixelRatio:1,IntersectionObserver:true,
    matchMedia:q=>q.includes('reduced')?reduced:q.includes('min-width')?desktop:mouse,
    scrollTo({top}){window.scrollY=top;window.emit('scroll');}});
  if(models){
    window.navigator={connection:{saveData}};
    window.NorthstarMesh={async open(el,stem,opts){
      assert(opts.installation&&installations.some(i=>i.dataset.mesh===stem&&i.canvas===el));
      opened.push(stem);
      if(stem===broken)throw Error('Missing fixture');
      return (...args)=>records.push({stem,args});
    }};
  }
  const document=events({hidden:false,getElementById:k=>k==='spatialScene'?scene:canvas});
  class IntersectionObserver{constructor(fn){observation=fn;}observe(){}}
  vm.runInNewContext(source,{window,document,IntersectionObserver,performance:{now:()=>now},Float32Array,Uint16Array,
    requestAnimationFrame(fn){scheduled.set(++id,fn);return id;},cancelAnimationFrame(n){scheduled.delete(n);}});
  const tick=(dt=16.67)=>{now+=dt;const callbacks=[...scheduled.values()];scheduled.clear();for(const fn of callbacks)fn(now);};
  const settle=()=>{for(let i=0;i<200&&scheduled.size;i++)tick();assert.equal(scheduled.size,0,'No animation frame left queued at rest.');};
  const visit=v=>{window.scrollY=870*v;window.emit('scroll');};
  const point=()=>scene.emit('pointerenter',{clientX:1380,clientY:0,pointerType:'mouse'});
  const selected=()=>tabs.findIndex(b=>b['aria-selected']==='true');
  const center=v=>{window.scrollY=(shell.offsetHeight-scene.clientHeight)*v/3.48;window.emit('scroll');};
  return {scene,canvas,shell,document,window,layers,tabs,panels,installations,records,opened,center,copies,reduced,desktop,mouse,settle,tick,visit,point,selected,
    camera:()=>cam,draws:()=>draws,paint2d:()=>paint2d,queue:()=>scheduled.size,idle:ms=>{now+=ms;},visible:on=>observation([{isIntersecting:on}])};
}
{
  const h=harness();h.settle();assert.equal(h.selected(),0);assert(h.draws()>0);
  assert(h.canvas.width<=1280&&h.canvas.height<=840);
  assert.equal(h.shell.classList.spatial,true);
  h.point();h.tick();assert(Math.abs(h.camera()[0])<.001,'Pointer ramp begins gently');
  h.settle();assert.equal(h.camera()[0],.027);
  assert.equal(h.camera()[1],.022);assert.equal(Number(h.copies[0].style['--scene-x']),1);
  h.scene.emit('pointerleave');h.tick();assert(h.camera()[0]>.01);h.settle();assert.equal(h.camera()[0],0);
  const draws=h.draws();h.idle(30000);assert.equal(h.draws(),draws);h.point();h.tick();assert(Math.abs(h.camera()[0])<.001);
  h.visit(.52);h.settle();assert(h.camera()[2]>.5&&h.camera()[2]<1.3,'Physical camera must move through intermediate depth.');
  assert(h.layers[1].style.transform.includes('translate3d'));
  h.visit(1);h.settle();assert.equal(h.selected(),1);assert.equal(h.camera()[2],1.58);assert.equal(h.layers[1].style.opacity,'1.0000');
  h.tabs[1].emit('keydown',{key:'End',preventDefault(){}});h.settle();assert.equal(h.selected(),3);assert.equal(h.tabs[3].focused,true);
  h.tabs[3].emit('keydown',{key:'ArrowRight',preventDefault(){}});h.settle();assert.equal(h.selected(),0);
  h.tabs[0].emit('click',{button:0,ctrlKey:true});h.settle();assert.equal(h.selected(),0);
  h.scene.emit('pointerleave');h.point();h.visible(false);assert.equal(h.queue(),0);
  h.visible(true);h.settle();assert.equal(h.camera()[0],0);
  h.point();h.document.hidden=true;h.document.emit('visibilitychange');assert.equal(h.queue(),0);
  h.document.hidden=false;h.document.emit('visibilitychange');h.settle();
  h.reduced.matches=true;h.reduced.emit('change');h.settle();assert(h.canvas.hidden);assert(!h.shell.classList.spatial);
  h.tabs[2].emit('click',{button:0,preventDefault(){}});assert.equal(h.selected(),2);
  h.reduced.matches=false;h.reduced.emit('change');h.settle();h.visit(2);h.settle();assert.equal(h.selected(),2);
  h.scene.emit('pointermove',{clientX:0,clientY:0,pointerType:'touch'});h.settle();assert.equal(h.camera()[0],0);
}
{
  const h=harness({webgl:false});h.visit(1.7);h.settle();
  assert.equal(h.draws(),0);assert(h.paint2d()>0,'CPU projection fallback should draw without a GL context.');assert.equal(h.selected(),2);
}
for(const options of [{mobile:true},{quiet:true}]){
  const h=harness(options);
  h.visit(2);h.point();h.settle();assert.equal(h.draws(),0);
  assert.equal(h.selected(),0);
  h.tabs[1].emit('click',{button:0,preventDefault(){}});h.settle();assert.equal(h.selected(),1);
  assert.equal(h.panels[1].hidden,false);assert.equal(h.layers[1].style.opacity,'1');
}
// Real geometry must load only after a deliberate scroll on a capable connection.
async function settleLoads(h){
  h.settle();
  await new Promise(resolve=>setImmediate(resolve));
  h.settle();
}
{
  const h=harness({models:true});
  await settleLoads(h);assert.equal(h.opened.length,0);
  assert(h.shell.classList['long-flight']);
  for(const [index,name] of ['meridian','pull','vyra','arc'].entries()){
    h.center(index+.48);await settleLoads(h);
    const visible=h.installations.filter(a=>!a.hidden);
    assert.equal(visible.length,1);
    assert.equal(visible[0].dataset.mesh,name);
    assert.equal(h.scene.dataset.presenting,'model','The copy must describe the displayed model');
    assert.equal(h.selected(),index);assert.equal(h.records.at(-1).stem,name);
    const [turn,tilt,zoom,{reach,roll,parts}]=h.records.at(-1).args;
    assert(parts>=0&&parts<=1);
    h.center(index+.33);await settleLoads(h);
    const earlier=h.records.at(-1).args[3].parts;
    assert((name==='arc'||name==='meridian')?earlier>parts:earlier<parts,name+' motion must follow the actual scroll position');
    h.center(index+.48);await settleLoads(h);
    assert(Math.abs(h.records.at(-1).args[3].parts-parts)<.00001,'Reversing the camera must restore the same pose: '+name);
    assert([turn,tilt,zoom,reach,roll].every(Number.isFinite));
    assert(reach>1.8&&reach<4.2&&zoom>0);
    assert(Number(visible[0].style.opacity)>.9&&visible[0].tabIndex===0);
    assert.equal(h.queue(),0);
    if(index!==3){
      h.center(index+.4);await settleLoads(h);
      const near=h.records.at(-1).args;
      assert(near[0]!==turn&&near[3].reach>reach,'Rotation and optical distance must respond to travel');
      h.center(index+1);await settleLoads(h);
      assert(h.installations.every(a=>a.hidden));
      assert.equal(h.layers[index+1].style.opacity,'1.0000');
      assert.equal(h.scene.dataset.presenting,'print','Main copy must return after the interlude.');
    }
  }
  assert.deepEqual(h.opened,['meridian','pull','vyra','arc']);
  h.center(.48);await settleLoads(h);assert(!h.installations[0].hidden);
  assert.equal(h.opened.length,4,'Reversing should reuse parsed assets.');
  h.installations[0].canvas.emit('webglcontextlost',{preventDefault(){}});
  await settleLoads(h);assert(h.installations.every(a=>a.hidden));
  h.installations[0].canvas.emit('webglcontextrestored');await settleLoads(h);
  assert(!h.installations[0].hidden);
  h.reduced.matches=true;h.reduced.emit('change');await settleLoads(h);assert(h.installations.every(a=>a.hidden));
}
for(const o of [{mobile:true},{quiet:true},{saveData:true},{webgl:false}]){
  const h=harness({...o,models:true});h.center(.48);await settleLoads(h);h.center(2.48);await settleLoads(h);
  assert(!h.opened.length&&h.installations.every(a=>a.hidden),'Disabled or reduced modes must not load a model');
}
{
  const h=harness({models:true,broken:'pull'});h.center(1.48);await settleLoads(h);
  assert(h.installations.every(a=>a.hidden));assert(h.layers.some(p=>Number(p.style.opacity)>.1),'Failed models leave a gallery print');
  h.center(2.48);await settleLoads(h);assert(!h.installations[2].hidden);
}
console.log('PASS: all four mesh interludes, lazy load, reuse and loss recovery; real gallery module, forward and reverse camera travel, geometry, pointer ramp, idle, visibility, keyboard, touch, CPU fallback, mobile and reduced motion.');
