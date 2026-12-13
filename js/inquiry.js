/* An editable starting point only. Text stays in the existing form and changes
 * only when a visitor deliberately asks to insert a draft into an empty message.
 */
(()=>{
  'use strict';
  const kit=document.querySelector('[data-outline]');
  const message=document.getElementById('message');
  const catalogue=window.PORTFOLIO;
  if(!kit||!message||!catalogue)return;
  const params=new URLSearchParams(location.search);
  const key=params.get('item_id')||params.get('item')||params.get('project');
  const selected=[...catalogue.items,...catalogue.films].find(row=>row.id===key);
  const project=selected?.detail==='case-cafe-editions.html'?'print':selected?.project;
  const match=selected?.poster?'film':project==='print'||project==='rollout'?'launch':'stills';
  const kinds=Array.from(kit.querySelectorAll('button[data-draft-kind]'));
  const texts=Array.from(kit.querySelectorAll('p[data-draft-body]'));
  const extras=Array.from(kit.querySelectorAll('p[data-draft-extra]'));
  const sample=kit.querySelector('[data-preview-text]');
  const use=kit.querySelector('[data-use-draft]');
  const hint=kit.querySelector('[data-draft-help]');
  const hasText=kit.querySelector('[data-has-message]');
  const board=document.querySelector('[data-selected-projects]');
  const names=()=>!selected&&board&&!board.hidden?board.dataset.examples:'';
  let kind=names()?'launch':match;
  const rebuild=()=>{
    for(const button of kinds)button.setAttribute('aria-pressed',String(button.dataset.draftKind===kind));
    const lang=document.documentElement.lang==='ru'?'ru':'en';
    const name=names()||selected?.[lang];
    const header=name?(names()?(lang==='ru'?'Подборка из портфолио: ':'Portfolio selection: '):(lang==='ru'?'Пример из портфолио: ':'Portfolio reference: '))+name:'';
    const body=texts.find(p=>p.dataset.draftBody===kind)?.textContent;
    const detail=extras.find(p=>p.dataset.draftExtra===project)?.textContent;
    sample.textContent=[header,body,detail].filter(Boolean).join('\n\n');
    const taken=message.value.length!==0;
    use.disabled=taken||!body||sample.textContent.length>message.maxLength;
    hint.hidden=taken;hasText.hidden=!taken;
  };
  function enter(){
    const anchor=kinds.find(b=>location.hash==='#'+b.id);
    if(anchor){kind=anchor.dataset.draftKind;kit.open=true;}
    else if(names()){kind='launch';kit.open=true;}
    rebuild();
  }
  for(const button of kinds)button.addEventListener('click',()=>{kind=button.dataset.draftKind;rebuild();});
  use.addEventListener('click',()=>{
    rebuild();
    if(use.disabled||message.value.length)return;
    message.value=sample.textContent;
    message.focus();
    message.setSelectionRange(message.value.length,message.value.length);
    kit.open=false;
    // The existing controller owns validation and the first meaningful input event.
    message.dispatchEvent(new Event('input',{bubbles:true}));
  });
  document.addEventListener('portfolio:language',rebuild);
  kit.addEventListener('toggle',rebuild);
  message.addEventListener('input',rebuild);
  message.form?.addEventListener('reset',()=>queueMicrotask(rebuild));
  window.addEventListener('hashchange',enter);
  enter();
})();
