/* On-demand inspection controls for the selected Blender product mesh.
 * No general-purpose glTF loader, external service, or perpetual animation loop.
 */
(() => {
  'use strict';
  const region=document.querySelector('[data-arc]');
  if(!region)return;
  const launch=region.querySelector('[data-load-arc]'),canvas=region.querySelector('canvas'),poster=region.querySelector('img');
  const controls=region.querySelector('[data-orbit]'),status=region.querySelector('[role=status]');
  const angle=region.querySelector('.rotation input'),readout=region.querySelector('.rotation output');
  const ru=()=>document.documentElement.lang==='ru';
  const tr=(en,rus)=>ru()?rus:en;
  const stem=region.dataset.arc;
  const lamp=stem==='vela',free=stem!=='arc'&&!lamp;
  const start=({meridian:[20,-15],arc:[35,14],vela:[17,9],vyra:[-12,9],pull:[15,5]})[stem];
  if(!start)return;
  const swatches=Array.from(controls.querySelectorAll('[data-finish]'));
  const intensity=controls.querySelector('[data-intensity]');
  const strength=controls.querySelector('[data-strength]');
  const material={ink:false,light:0,peach:false,parts:0,detail:false};
  const mechanism=controls.querySelector('[data-motion-parts]');
  const section=controls.querySelector('[data-body-pose]');
  const mark=controls.querySelector('[data-parts-label]');
  const preset=controls.querySelector('[data-show-parts]');
  function unfold(amount,selected=false){
    if(!section)return;
    const percent=clamp(amount,0,100);
    material.parts=percent/100;
    section.value=String(percent);
    mark.textContent=percent+'%';
    section.setAttribute('aria-valuetext',mark.textContent);
    preset.setAttribute('aria-pressed',String(selected));
    redraw();
  }
  section?.addEventListener('input',()=>{
    const first=Number(section.value)>0&&material.parts===0;
    if(first&&render?.parts?.preset){
      const [a,e]=render.parts.preset;
      if(stem==='vyra')material.detail=true;
      adjust(a,e,material.detail?2.36:1);
    }
    unfold(Number(section.value));
  });
  preset?.addEventListener('click',()=>{
    if(!render?.parts?.preset)return;
    if(preset.getAttribute('aria-pressed')==='true'){
      material.detail=false;unfold(0);adjust(start[0],start[1],1);return;
    }
    const {preset:[a,e],target=100}=render.parts;
    material.detail=stem==='vyra';
    adjust(a,e,material.detail?2.36:1);
    unfold(target,true);
  });
  const flavors=Array.from(controls.querySelectorAll('[data-flavor]'));
  let choice=0;
  function color(){
    for(const b of flavors)b.setAttribute('aria-pressed',String((b.dataset.flavor==='peach')===material.peach));
  }
  for(const b of flavors)b.addEventListener('click',async()=>{
    if(!render)return;
    const request=++choice;
    try{
      const peach=b.dataset.flavor==='peach';
      if(peach){
        status.textContent=tr('Loading the peach artwork…','Загружаю персиковую этикетку…');
        await render.loadPeach();
      }
      if(request!==choice)return;
      material.peach=peach;
      status.textContent='';color();redraw();
    }catch(_){
      if(request!==choice)return;
      status.textContent=tr('The second texture could not load. The stills show both editions.','Вторую текстуру загрузить не удалось. На рендерах видны оба варианта.');
    }
  });
  function lighting(){
    if(!lamp)return;
    const percent=Math.max(0,Math.min(100,Number(intensity.value)));
    material.light=percent/100;
    strength.textContent=percent+'%';
    region.style.setProperty('--light',String(material.light));
    intensity.setAttribute('aria-valuetext',percent+'%');
    for(const b of swatches)b.setAttribute('aria-pressed',String((b.dataset.finish==='ink')===material.ink));
  }
  if(lamp){
    intensity.addEventListener('input',()=>{lighting();redraw();});
    for(const b of swatches)b.addEventListener('click',()=>{material.ink=b.dataset.finish==='ink';lighting();redraw();});
    lighting();
  }
  let azimuth=start[0],elevation=start[1],zoom=1,drag=null,render=null,frame=0;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
  function redraw(){
    if(!render||frame)return;
    frame=requestAnimationFrame(()=>{
      frame=0;if(!render||document.hidden)return;
      const radians=Math.PI/180;
      angle.value=String(Math.round(azimuth));readout.textContent=Math.round(azimuth)+'°';
      render(azimuth*radians,elevation*radians,zoom,material);
    });
  }
  function adjust(turn,tilt,scale){
    azimuth=((turn%360)+360)%360;
    elevation=clamp(tilt,free?-76:1,free?76:69);zoom=clamp(scale,.7,free?2.45:1.75);redraw();
  }
  function restore(){
    material.detail=false;unfold(0);
    if(lamp){material.ink=false;intensity.value='0';lighting();}
    if(flavors.length){choice++;material.peach=false;color();status.textContent='';}
    adjust(start[0],start[1],1);
  }
  function fail(){
    choice++;render=null;canvas.hidden=true;controls.hidden=true;poster.hidden=false;launch.hidden=false;launch.disabled=false;
    status.textContent=tr('3D is unavailable here. The studio view and film are still available.','Здесь просмотр 3D недоступен. Студийный кадр и ролик можно посмотреть без него.');
  }
  launch.addEventListener('click',async()=>{
    launch.disabled=true;
    status.textContent=tr('Opening 3D view…','Открываю 3D-модель…');
    try{
      render=await window.NorthstarMesh.open(canvas,stem);
      status.textContent='';poster.hidden=true;launch.hidden=true;controls.hidden=false;canvas.hidden=false;
      if(mechanism)mechanism.hidden=!render.parts;
      restore();canvas.focus({preventScroll:true});
    }catch(error){console.warn(stem+':',error.message);fail();}
  });
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();fail();});
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||drag)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:azimuth,e:elevation};canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    adjust(drag.a-(e.clientX-drag.x)*.58,drag.e+(e.clientY-drag.y)*.32,zoom);
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>{drag=null;});
  canvas.addEventListener('keydown',e=>{
    const action={ArrowLeft:[-10,0,0],ArrowRight:[10,0,0],ArrowUp:[0,5,0],ArrowDown:[0,-5,0],'+':[0,0,.1],'-':[0,0,-.1]}[e.key];
    if(action){e.preventDefault();adjust(azimuth+action[0],elevation+action[1],zoom+action[2]);}
    if(e.key==='Home'){e.preventDefault();restore();}
  });
  angle.addEventListener('input',()=>adjust(Number(angle.value),elevation,zoom));
  for(const b of controls.querySelectorAll('[data-camera],[data-zoom]'))b.addEventListener('click',()=>{
    if(b.dataset.camera==='reset')restore();
    else if(b.dataset.zoom)adjust(azimuth,elevation,zoom+Number(b.dataset.zoom));
    else {
      material.detail=false;
      preset?.setAttribute('aria-pressed','false');
      adjust(Number(b.dataset.camera),free?0:lamp?6:14,1);
    }
  });
  if('ResizeObserver' in window)new ResizeObserver(redraw).observe(canvas);
  window.addEventListener('resize',redraw);
  document.addEventListener('visibilitychange',redraw);
  // Only an explicit “Rotate in 3D” link opens the viewer immediately.
  // Normal case views and chapter links still start with an image instead of a mesh.
  const destination=region.closest('section')?.id;
  if(destination&&location.hash==='#'+destination&&new URLSearchParams(location.search).get('model')==='1'
    &&!navigator.connection?.saveData&&!['2g','slow-2g'].includes(navigator.connection?.effectiveType)){
    launch.click();
  }
})();
