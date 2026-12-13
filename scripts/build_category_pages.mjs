#!/usr/bin/env node
/**
 * Buildless public output: run this authoring tool only when editing the collection.
 * The HTML includes all images, downloads, films, routes and contact paths before JS.
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {registerCampaigns,verifyRegistration,collections,uid,project} from './registry.mjs';
import {buildDirector} from './director.mjs';
import {outline} from './outline.mjs';
import {motionComponents} from './actions.mjs';
import {buildCampaignCases} from './new-cases.mjs';
import {companionSheets} from './canvas-graphs.mjs';
import {clothStudy} from './cloth-study.mjs';
import {partData} from './part-data.mjs';
import {labData,buildLab} from './lab.mjs';
import {topics,printCase,edition,origin} from './catalog.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const args=new Set(process.argv.slice(2));
const check=args.has('--check'), preview=args.has('--preview'), partial=args.has('--partial');
if([...args].some(a=>!['--preview','--check','--partial'].includes(a)) || (check && preview))
  throw Error('Use --check, --preview or --partial.');
const out=preview?path.join(root,'../web-preview/dist'):root;
const file=(p)=>path.join(root,p);
const exists=p=>fs.existsSync(file(p)) && fs.statSync(file(p)).size>0;
const read=p=>fs.readFileSync(file(p),'utf8').trim();
function write(name,content){
  const body=content.trim()+'\n', dest=path.join(out,name);
  if(check) {
    if(!fs.existsSync(dest)||fs.readFileSync(dest,'utf8')!==body)throw Error(`Stale: ${name}. Regenerate the pages.`);
    return;
  }
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.writeFileSync(dest,body);
}
if(preview) {
  fs.mkdirSync(out,{recursive:true});
  for (const p of ['js','css','fonts','media','evidence','canvas','subtitles','sequence','favicon.svg','work.html','case.html'])
    if(fs.existsSync(file(p))) fs.cpSync(file(p),path.join(out,p),{recursive:true});
}
function dimensions(p,fallback) {
  if(!exists(p)) return fallback.map(n=>n*400);
  const bytes=Buffer.alloc(32), fd=fs.openSync(file(p),'r');
  try{fs.readSync(fd,bytes,0,bytes.length,0);}finally{fs.closeSync(fd);}
  const kind=bytes.subarray(12,16).toString();
  if(kind==='VP8 ')return [bytes.readUInt16LE(26)&16383,bytes.readUInt16LE(28)&16383];
  if(kind==='VP8X')return [1+bytes.readUIntLE(24,3),1+bytes.readUIntLE(27,3)];
  if(kind==='VP8L')return [(bytes.readUInt32LE(21)&16383)+1,((bytes.readUInt32LE(21)>>>14)&16383)+1];
  throw Error('Invalid WebP: '+p);
}
const itemId=uid;
const items=[], references=[],films=[],groups={},sections=[],missing=[];
const makeId=(s,k)=>itemId(s,k);
const required=p=>{if(!exists(p))missing.push(p);return p;};
const toastFiles=['meringue-white','meringue-toasted'];
const showToast=!partial||toastFiles.every(key=>exists('media/food/'+key+'.webp'));
for(const s of topics) {
  if(s.folder==='food'&&!showToast){
    s.groups=s.groups.filter(([,keys])=>!keys.includes('meringue-white'));
    s.stills=s.stills.filter(([key])=>!toastFiles.includes(key));
  }
  sections.push({id:s.id,folder:s.folder,page:s.page,detail:s.detail,cover:makeId(s,s.cover),en:s.name[0],ru:s.name[1]});
  groups[s.id]=s.groups.map(([[en,ru],keys])=>({en,ru,ids:keys.map(k=>makeId(s,k))}));
  for(const [key,en,ru,noteEn,noteRu,ratio=s.ratio,dir=s.folder] of s.stills) {
    const src=required(`media/${dir}/${key}.webp`);
    const altSrc=dir==='menu'? required(`media/${dir}/${key}-ru.webp`) : null;
    const source=dir==='menu'?'table':
      s.folder==='fashion'&&['source','fit'].includes(key)?'source':
      s.folder==='food'&&toastFiles.includes(key)?'meringue-white':
      s.folder==='food'&&key==='latte'?'latte':s.base;
    const [width,height]=dimensions(src,ratio);
    items.push({id:makeId(s,key), section:s.id, project:s.folder, key, src, ...(altSrc?{altSrc}:{}),width,height,en,ru,noteEn,noteRu,source:makeId(s,source),detail:dir==='menu'?printCase:s.detail});
  }
  for(const [name,en,ru,p=name+'-poster'] of s.films) {
    const src=`media/${s.folder}/${name}.mp4`,poster=`media/${s.folder}/${p}.webp`;
    if(partial && (!exists(src)||!exists(poster)))continue;
    required(src);required(poster);
    const [width,height]=dimensions(poster,s.frame);
    films.push({id:makeId(s,'film-'+name),section:s.id,project:s.folder,src,poster,width,height,en,ru,item:makeId(s,s.cover),detail:s.detail});
  }
}
const ready=registerCampaigns({topics,items,films,groups,references,required,exists,dimensions,partial});
collections(topics,ready,films);
// The same four chapter URLs stay in use. Broader summaries are enabled with their actual projects.
for(const s of topics){
  const has=key=>ready.some(p=>p.key===key&&p.id===s.id);
  if(has('orelle')){
    s.name=['Accessories & beauty','Аксессуары и красота'];
    s.tab=s.short;s.short=['Accessories','Аксессуары'];
    s.line=['A precision watch and a perfume bottle, from neutral product views to a campaign and small-part details.','Часы и флакон парфюма: от нейтрального кадра до рекламы и макросъёмки деталей.'];
  }
  if(has('pli')){
    s.name=['Fashion & try-on','Одежда и примерка'];
    s.line=['Quilted panels and pleated satin on moving 3D mannequins. Compare fabric colors, trim and fastenings.','Стёганый жилет и плиссированное платье на подвижных 3D-манекенах. Сравните ткань, отделку и застёжки.'];
  }
  if(has('vyra'))s.line=['Dessert and coffee for a café, two botanical soda flavors, a menu and print layouts.','Десерт и кофе для кафе, два вкуса газировки, меню и полиграфия.'];
  if(has('vela')){
    s.name=['Furniture & lighting','Мебель и свет'];
    s.line=['A walnut chair and a stone lamp. Compare studio, room and evening views, then turn the models.','Ореховое кресло и каменная лампа. Сравните предметы в студии и интерьере, посмотрите модели со всех сторон.'];
  }
  Object.assign(sections.find(c=>c.id===s.id),{en:s.name[0],ru:s.name[1]});
}
const allProjects=topics.flatMap(t=>[t,...ready.filter(p=>p.id===t.id)]);
const casesIn=s=>ready.filter(p=>p.id===s.id);
const lab=labData(file,route=>allProjects.some(s=>s.detail===route));
if(!lab.length)throw Error('Verified ComfyUI example required.');
verifyRegistration({topics,ready,items,films,references,groups});
for(const edition of ['menu','brochure'])for(const postfix of ['','-ru'])required(`media/menu/${edition}${postfix}.pdf`);
if(missing.length&&!preview)throw Error('Missing production files:\n'+missing.join('\n'));
if(!preview && topics.some(s=>!films.some(f=>f.section===s.id)))throw Error('One or more categories has no published film.');
const models={furniture:['arc','arc-01'],accessories:['meridian','meridian-03']};
if(ready.some(c=>c.key==='vela'))models.vela=['vela','vela-02'];
if(exists('media/fashion/pull.glb'))models.fashion=['pull','air-04'];
if(ready.some(c=>c.key==='vyra')&&exists('media/soda/vyra.glb'))models.soda=['vyra','vyra-250'];
const assets=Object.entries(models).map(([folder,[stem]])=>[folder,stem]);
if(models.soda)assets.push(['soda','vyra-peach']);
for(const [folder,stem] of assets) {
  const model='media/'+folder+'/'+stem+'.glb';
  if(!exists(model)){
    if(partial){delete models[folder];continue;}
    if(!preview)throw Error('Missing production asset: '+model);
    missing.push(model);continue;
  }
  write('js/'+stem+'-offline.js','/* On-demand local preview: the same, self-contained GLB. */\nwindow.EXHIBIT_GLB="'+fs.readFileSync(file(model)).toString('base64')+'";');
}
const activeParts=Object.fromEntries(Object.values(models).filter(([stem])=>partData[stem]).map(([stem])=>[stem,partData[stem]]));
write('js/part-data.js','/* Generated from verified vertex groups in scripts/part-data.mjs. */\nwindow.NORTHSTAR_PARTS = '+JSON.stringify(activeParts)+';');
const shortList=[
  ['accessories-film-assembly'],['fashion-film-turn'],['vyra-film-launch','food-film-tart'],
  ['orelle-film-vertical','accessories-film-crown'],['pli-film-motion','food-film-kisses'],
  ['vela-film-construction','vela-film-dimmer','furniture-film-assembly']
].map(keys=>keys.map(id=>films.find(f=>f.id===id)).find(Boolean)).filter(Boolean);
const catalogue={sections,items,references,groups,films,highlights:shortList.map(f=>f.id)};

const allItems=items.concat(references);
const I=(s,key=s.cover)=>allItems.find(i=>i.id===makeId(s,key));
const F=s=>films.filter(f=>f.project===project(s));
const sectionFilms=s=>films.filter(f=>f.section===s.id);
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const duo=(en,ru)=>`data-en="${esc(en)}" data-ru="${esc(ru)}"`;
const tr=(a,b)=>{const [en,ru]=Array.isArray(a)?a:[a,b];return `<span ${duo(en,ru)}>${esc(en)}</span>`;};
const label=(en,ru)=>`aria-label="${esc(en)}" data-label-en="${esc(en)}" data-label-ru="${esc(ru)}"`;
const name=i=>tr(i.en,i.ru);
const lines=([[a,b],[c,d]])=>`<span>${tr(a,c)}</span> <em>${tr(b,d)}</em>`;
const link=(href,a,cls='text-link',attributes='')=>`<a class="${cls}" href="${esc(href)}" ${attributes}>${tr(a)}</a>`;
const contact=(where,item,copy=['Discuss a project','Обсудить проект'],cls='button',scope='')=>
  link('contact.html'+(item?'?item='+item.id:'')+(scope?'#brief-'+scope:''),copy,cls,`data-contact-link data-cta-position="${where}"${item?` data-item-id="${item.id}"`:''}`);
const tag=(en,ru)=>`<p class="eyebrow">${tr(en,ru)}</p>`;
const independent=()=>tag('Self-initiated study · Blender','Авторский проект · Blender');
const play=`<svg class="play-icon" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4 20 12 7 20z"/></svg>`;
const expand=`<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.5"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg>`;
const mark=`<svg class="mark" aria-hidden="true" viewBox="0 0 40 40"><g fill="currentColor">${[0,30,60,90,120,150].map(d=>`<path transform="rotate(${d} 20 20)" d="M18 1h4l-1 18 1 20h-4l1-20Z"/>`).join('')}</g></svg>`;
const sectionLinks=(s)=>topics.map(t=>link(t.page,t.name,'sector-link',s===t?'aria-current="page"':'')).join('');
function image(i,{eager=false,desc=true,cls='',extra=''}={}) {
  const alt=desc?`alt="${esc(i.noteEn)}" data-alt-en="${esc(i.noteEn)}" data-alt-ru="${esc(i.noteRu)}"`:'alt=""';
  return `<img ${cls?`class="${cls}" `:''}src="${i.src}" ${i.altSrc?`data-src-en="${i.src}" data-src-ru="${i.altSrc}" `:''}width="${i.width}" height="${i.height}" ${alt} ${eager?'fetchpriority="high"':'loading="lazy" decoding="async"'} ${extra}>`;
}
function print(i,{eager=false,caption=true,cls='',view='result'}={}) {
  return `<figure class="print ${cls}"><a href="${i.src}" class="print-link" data-view="${i.id}" data-mode="${view}" data-item-id="${i.id}" ${label('Open: '+i.en,'Открыть: '+i.ru)}${i.altSrc?` data-href-en="${i.src}" data-href-ru="${i.altSrc}"`:''}>
    ${image(i,{eager})}<span class="expand">${expand}</span></a>
    ${caption?`<figcaption>${name(i)}</figcaption>`:''}</figure>`;
}
const altMedia=(attr,en,ru)=>ru?` data-${attr}-en="${esc(en)}" data-${attr}-ru="${esc(ru)}"`:'';
const filmAttrs=f=>`href="${f.src}"${altMedia('href',f.src,f.altSrc)} data-film="${f.id}"`;
const mediaTracks=f=>f.sound?`<track kind="captions" label="English" srclang="en" src="subtitles/${f.project}-en.vtt"><track kind="captions" label="Русский" srclang="ru" src="subtitles/${f.project}-ru.vtt">`:'';
function poster(f,cls='') {
  return `<a class="film-link ${cls}" ${filmAttrs(f)} ${label('Play: '+f.en+(f.sound?' · Music':''),'Смотреть: '+f.ru+(f.sound?' · Музыка':''))}>
    <img src="${f.poster}"${altMedia('src',f.poster,f.altPoster)} width="${f.width}" height="${f.height}" alt="" loading="lazy" decoding="async">
    <span class="play">${play}</span>${f.sound?`<span class="sound-mark">${tr('Music','Музыка')}</span>`:''}</a>`;
}
function video(f) {
  if(!f)return '';
  const fallback=`<a href="${f.src}"${altMedia('href',f.src,f.altSrc)}>${name(f)}</a>`;
  const text=label(f.en+(f.sound?' · Music and effects':' · Silent film'),f.ru+(f.sound?' · Музыка и звуки':' · Без звука'));
  return `<video class="screen" controls playsinline preload="none" poster="${f.poster}"${altMedia('poster',f.poster,f.altPoster)} width="${f.width}" height="${f.height}" ${text} src="${f.src}"${altMedia('src',f.src,f.altSrc)}>
    ${mediaTracks(f)}${fallback}</video>`;
}
const {featured:actionFilm,bookmarks,studyShelf}=motionComponents({tr,tag,link,label,video,F});
const filmLink=(f)=> f?`<a class="watch-link" ${filmAttrs(f)}><span class="mini-play">${play}</span>${tr('Play film','Смотреть ролик')}</a>`:'';
const quickReel=(variant='watch-link',small=false)=>shortList.length===6?`<a class="${variant} js-only" data-sequence="highlights" ${filmAttrs(shortList[0])}><span class="mini-play">${play}</span>${small?tr('Watch 6 clips','6 роликов'):tr('Six highlights','Шесть избранных роликов')}</a>`:'';
const brand=`<a class="brand" href="index.html" aria-label="Mikhail">mikhail${mark}</a>`;
function header(home) {
  return `<a class="skip" href="${home?'#work':'#main'}">${tr('Skip to content','К содержанию')}</a>
  <header class="mast ${home?'mast-home':''}">
    <div class="wrap mast-inner">
      ${brand}
      <nav class="major-nav" ${label('Main navigation','Основная навигация')}>
        ${link('campaigns.html',['Projects','Проекты'],'nav-link')}
        ${link('motion.html',['Animation','Анимация'],'nav-link')}
        ${link('workflow.html',['ComfyUI','ComfyUI'],'nav-link')}
        ${link('process.html',['Process','Процесс'],'nav-link')}
      </nav>
      <div class="utilities">
        <button id="langSwitch" type="button" class="js-only" aria-label="Переключить на русский">RU</button>
        ${contact('header',null,['Get in touch','Связаться'],'button nav-cta')}
        <details class="nav-menu"><summary ${label('Open menu','Открыть меню')}><i></i><i></i></summary>
          <nav ${label('All pages','Все разделы')}>
            ${link('campaigns.html',['All projects','Все проекты'])}
            ${sectionLinks(null)}
            ${link('motion.html',['All films','Все ролики'])}
            ${link(printCase,['Menus & print','Меню и полиграфия'])}
            ${link('workflow.html',['ComfyUI · API','ComfyUI · API'])}
            ${link('process.html',['How I work','Как я работаю'])}
            ${contact('header',null,['Discuss a project','Обсудить проект'],'text-link')}
          </nav>
        </details>
      </div>
    </div>
  </header>`;
}
function footer(){
  return `<footer class="footer"><div class="wrap">
    <div class="foot-top">${brand}<nav ${label('Work','Работы')}>${sectionLinks()}</nav><nav ${label('Explore','Другие страницы')}>${link('campaigns.html',['Projects','Проекты'])}${link('motion.html',['Films','Ролики'])}${link('workflow.html',['ComfyUI','ComfyUI'])}${link('process.html',['Process','Процесс'])}${contact('footer',null,['Contact','Контакты'],'text-link')}</nav></div>
    <div data-consent-slot></div>
    <div class="legal"><span>© Mikhail, 2026</span>${link('privacy.html',['Privacy','Конфиденциальность'],'subtle')}<button type="button" class="js-only" data-privacy-settings>${tr('Privacy settings','Настройки приватности')}</button>${link('#top',['Back to top','Наверх'],'subtle')}</div>
  </div></footer>`;
}
function viewer() {
  return `<dialog class="viewer" id="viewer" aria-labelledby="viewerTitle">
    <div class="viewer-inner">
      <div class="viewer-top"><div><p id="viewerContext"></p><h2 id="viewerTitle" aria-live="polite"></h2></div>
        <div class="viewer-modes" role="group" ${label('Display','Режим просмотра')}>
          ${[['source','Reference','Исходник'],['compare','Compare','Сравнение'],['result','Result','Результат']].map(([mode,en,ru])=>`<button type="button" data-view-mode="${mode}">${tr(en,ru)}</button>`).join('')}
        </div>
        <button id="sequence" type="button" hidden aria-pressed="false">${tr('Play next automatically','Включать следующий')}</button>
        <button class="close" type="button" data-close autofocus ${label('Close','Закрыть')}>×</button></div>
      <div id="viewerMedia" class="viewer-media"></div>
      <div class="viewer-nav">
        <div class="viewer-steps"><button type="button" data-step="-1">${tr('Previous','Назад')}</button><span id="viewerIndex"></span><button type="button" data-step="1">${tr('Next','Далее')}</button></div>
        <a id="openSource" class="text-link" target="_blank" rel="noopener" data-no-campaign>${tr('Open original','Открыть оригинал')}</a>
        <a id="viewerContact" class="button" href="contact.html" data-contact-link data-cta-position="viewer">${tr('Discuss a project','Обсудить проект')}</a>
      </div>
    </div></dialog>`;
}
const sequence=ready.some(s=>s.key==='pli')?clothStudy({file,exists,tr,tag,esc,label,link,partial}):null;
companionSheets({lab,sequence,read,write});
const canonicalPages=new Set();
function page({route,title,desc,kind='page',body,hero,view=true,theme='#f6f6f4',extra=''}) {
  const home=kind==='home';
  const address=origin+(home?'':route);
  if(canonicalPages.has(address))throw Error('Repeated canonical URL: '+address);
  canonicalPages.add(address);
  const campaign=['director','campaign','motion'].includes(kind);
  const inspector=['motion','campaign'].includes(kind);
  const scripts=['site-config','curated','conversion','analytics','contact',...(view?['editorial']:[]),...(home?['part-data','parts','mesh','spatial']:[]),...(kind==='workflow'?['probe','lab','wiring']:[]),...(campaign?['campaigns']:[]),...(kind==='director'?['set-code']:[]),...(['director','contact'].includes(kind)?['selection']:[]),...(kind==='contact'?['inquiry']:[]),...(inspector?['shots']:[]),...(sequence&&route==='case-pli.html'?['cloth']:[]),...(allProjects.some(s=>s.detail===route&&models[s.folder])?['part-data','parts','mesh','arc']:[])];
  write(route,`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="referrer" content="origin">
  <meta name="theme-color" content="${theme}">
  <meta name="description" content="${esc(desc)}">
  <title ${duo(title[0]+' | Mikhail',title[1]+' | Михаил')}>${esc(title[0])} | Mikhail</title>
  <link rel="canonical" href="${address}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Mikhail · Product imagery &amp; ComfyUI">
  <meta property="og:title" content="${esc(title[0])} | Mikhail">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${address}">
  ${hero?`<meta property="og:image" content="${origin}${hero.src}">
  <meta property="og:image:type" content="image/webp">
  <meta property="og:image:width" content="${hero.width}">
  <meta property="og:image:height" content="${hero.height}">
  <meta property="og:image:alt" content="${esc(hero.noteEn)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${origin}${hero.src}">
  <meta name="twitter:image:alt" content="${esc(hero.noteEn)}">`:''}
  <link rel="icon" href="favicon.svg?v=${edition}" type="image/svg+xml">
  <link rel="preload" href="fonts/Manrope-Regular.woff" as="font" type="font/woff" crossorigin>
  <link rel="preload" href="fonts/Cormorant-Italic.woff" as="font" type="font/woff" crossorigin>
  <link rel="stylesheet" href="css/editorial.css?v=${edition}">
  ${kind==='contact'?`<link rel="stylesheet" href="css/inquiry.css?v=${edition}">`:''}
  ${['director','contact'].includes(kind)?`<link rel="stylesheet" href="css/selection.css?v=${edition}">`:''}
  ${campaign?`<link rel="stylesheet" href="css/campaigns.css?v=${edition}">`:''}
  ${inspector?`<link rel="stylesheet" href="css/shots.css?v=${edition}">`:''}
  ${kind==='workflow'?`<link rel="stylesheet" href="css/lab.css?v=${edition}">
  <link rel="stylesheet" href="css/wiring.css?v=${edition}">`:''}
  ${sequence&&route==='case-pli.html'?`<link rel="stylesheet" href="css/cloth.css?v=${edition}">`:''}
  <script>document.documentElement.classList.add('js');</script>
  ${scripts.map(x=>`<script src="js/${x}.js?v=${edition}" defer></script>`).join('\n  ')}
</head>
<body id="top" data-page="${kind}" ${extra}>
  ${home?'':header(false)}
  <main id="main">
    ${body}
  </main>
  ${footer()}
  ${view?viewer():''}
</body>
</html>`);
}

const [accessories,fashion,food,furniture]=topics;
function pilot(where='home-process',specific=null) {
  return `<section class="pilot wrap">
    <div>${tag('A paid pilot','Платный пилот')}
      <h2 class="display">${lines([['Start with','one product.'],['Начнём с','одного товара.']])}</h2></div>
    <div class="pilot-copy">
      <p>${tr('One visual direction, two or three finished stills and one agreed revision. Send a reference and tell me where the images will run.','Одно визуальное направление, два или три финальных кадра и одна согласованная правка. Пришлите референс и расскажите, где будут использоваться изображения.')}</p>
      <p class="muted">${tr('We agree on the fee, schedule and formats before production. Motion, print and workflow handoff are scoped separately.','До начала работы согласуем стоимость, сроки и форматы. Видео, полиграфию и передачу рабочего процесса оценим отдельно.')}</p>
      ${contact(where,specific?I(specific):null,specific?.action)}
    </div>
  </section>`;
}
function pairedGallery(s,keys) {
  return `<div class="pair-grid ${s.folder==='fashion'?'portraits':''}">${keys.map(k=>print(I(s,k))).join('\n')}</div>`;
}
function compare(s,{compact=false}={}) {
  const a=I(s,s.base), b=I(s,s.pair);
  const split=s.split??(s.folder==='fashion'&&s.base==='before'?27:48);
  const titleEn='Show more of '+a.en, titleRu='Показать больше: '+a.ru;
  return `<div class="compare-block ${compact?'compact':''}">
    <div class="compare-panes" data-compare style="--split:${split}%;--ratio:${a.width} / ${a.height}">
      <div class="comparison-after">${image(b)}<span>${tr(s.labels[1])}</span></div>
      <div class="comparison-before">${image(a)}<span>${tr(s.labels[0])}</span></div>
      <i class="comparison-seam js-only" aria-hidden="true"><i></i></i>
      <input class="js-only" type="range" min="0" max="100" step="1" value="${split}" ${label(titleEn,titleRu)}>
    </div>
    <div class="compare-meta">
      <span class="js-only compare-hint">${tr('Drag to compare','Двигайте разделитель')}</span>
      <button class="js-only zoom-compare" type="button" aria-pressed="false" data-zoom-compare ${label('Inspect in 2× detail','Детали с увеличением вдвое')}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="6.8" cy="6.8" r="5"/><path d="m10.5 10.5 4 4"/></svg>2×</button>
      <a class="text-link" href="${b.src}"${altMedia('href',b.src,b.altSrc)} data-view="${b.id}" data-mode="compare" data-item-id="${b.id}">${tr('View side by side','Сравнить рядом')}</a>
    </div>
  </div>`;
}
function venuePrint(){
  return `<section class="print-feature">
    <div class="wrap cafe-grid">
      <a href="${printCase}" class="print-feature-photo">${image(I(food,'collection'))}</a>
      <div>${tag('Lunetta · Café concept','Lunetta · Концепция кафе')}
        <h2 class="display">${lines([['On the','menu.'],['Кафе','на бумаге.']])}</h2>
        <p>${tr('A two-sided menu and a folded tasting guide, available in English and Russian.','Двустороннее меню и складной буклет о вкусах. Есть версии на русском и английском.')}</p>
        ${link(printCase,['Explore the print set','Посмотреть полиграфию'],'button')}
      </div>
    </div>
  </section>`;
}
// An installation is not an unrelated image replacing a print. Its own
// caption, 3D study and independent Blender movement belong to that mesh.
const exhibition=[
  {folder:'accessories',s:accessories,name:'Meridian 03',film:'assembly',
    kicker:['Meridian · Interactive 3D','Meridian · Интерактивная модель'],
    hero:[['Inside','the dial.'],['Часы','по слоям.']],
    line:['Turn the watch to inspect the case, or see the bezel and hands settle into place in the Blender film.',
          'Поверните часы и рассмотрите корпус. В ролике из Blender видно, как безель и стрелки встают на место.']},
  {folder:'fashion',s:fashion,name:'Air / 04',film:'pull',
    kicker:['Air / 04 · Interactive 3D','Air / 04 · Интерактивная модель'],
    hero:[['Pull','detail.'],['Петля','и шнур.']],
    line:['Follow the orange cord from the metal loop to the grip. Watch the ribbed tip swing in the film.',
          'Оранжевый шнур продет в металлическую петлю. В ролике видно, как покачивается рельефный наконечник.']},
  {folder:'soda',s:ready.find(p=>p.key==='vyra'),name:'Vyra',film:'launch',
    kicker:['Vyra · Interactive 3D','Vyra · Интерактивная модель'],
    hero:[['Two','flavors.'],['Два','вкуса.']],
    line:['Switch between cherry and peach on the same can. Watch the tab lift and the soda break into droplets.',
          'Смените вишнёвую этикетку на персиковую. В ролике поднимается язычок и разлетаются капли газировки.']},
  {folder:'furniture',s:furniture,name:'Arc 01',film:'assembly',
    kicker:['Arc 01 · Interactive 3D','Arc 01 · Интерактивная модель'],
    hero:[['Built','in parts.'],['Сборка','кресла.']],
    line:['Turn the chair to check the walnut shell. The film brings the frame, seat and backrest together.',
          'Поверните кресло и рассмотрите спинку из ореха. В ролике видно, как каркас, сиденье и спинка встают на место.']}
].map((e,index)=>{
  if(!models[e.folder]||!e.s)return null;
  const [stem,anchor]=models[e.folder];
  return {...e,index,stem,to:e.s.detail+'?model=1#'+anchor};
});
function installations(){
  return exhibition.filter(Boolean).map(({index,name,stem,to})=>`<a class="installation" data-installation="${index}" data-mesh="${stem}" hidden tabindex="-1" href="${to}">
      <canvas width="1" height="1" aria-hidden="true"></canvas>
      <span class="mesh-caption">${name} <span>${tr('Interactive 3D','3D-модель')}</span></span>
    </a>`).join('\n      ');
}
function objectStory(index){
  const show=exhibition[index];
  if(!show)return '';
  const clip=F(show.s).find(f=>f.id.endsWith('-film-'+show.film));
  return `<div class="object-story">
    ${tag(show.kicker)}
    <h2 class="display">${lines(show.hero)}</h2>
    <p class="station-lead">${tr(show.line)}</p>
    <div class="hero-actions">${link(show.to,['Rotate in 3D','Вращать в 3D'],'button')}${filmLink(clip)}</div>
  </div>`;
}
function smallScreenOrbit(n){
  const show=exhibition[n];
  if(!show)return '';
  const caption=[
    ['Rotate the watch in 3D','Повернуть часы в 3D'],['Move the zip pull in 3D','Бегунок молнии в 3D'],
    ['Open a Vyra can in 3D','Открыть банку Vyra в 3D'],['Assemble the chair in 3D','Собрать кресло в 3D']
  ][n];
  return `<a class="small-orbit js-only" href="${show.to}">
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.45">
      <path d="M7.5 9V5.8L12 3.2l4.5 2.6V9M7.5 5.8 12 8.4l4.5-2.6M12 8.4v4.3M5.2 11Q1.5 12.2 1.5 14.5c0 4.5 15 6.6 20 .7M18.8 11Q22.5 12.2 22.5 14.5v3.8M22.5 14.5h-3.8"/>
    </svg>${tr(caption)}</a>`;
}
function tour(){
  return `<section class="flight-shell" id="exhibition" ${label('Exhibition','Выставка')}>
    <div class="flight" id="spatialScene" data-current="0">
      ${header(true)}
      <div class="atmosphere" aria-hidden="true"></div>
      <canvas id="galleryCanvas" aria-hidden="true"></canvas>
      <div class="stage" aria-hidden="true">
        ${topics.map((s,n)=>`<div class="plane plane-${s.folder}" data-plane="${n}" style="--r:${I(s).width/I(s).height}">
          <a class="art-panel" tabindex="-1" href="${s.detail}" ${label(s.work[0],s.work[1])}>
            ${image(I(s),{eager:n===0,desc:false,cls:'world-image'})}
            <span class="glass"></span>
          </a>
          <div class="reflection">${image(I(s),{desc:false})}</div>
        </div>`).join('\n        ')}
      </div>
      ${installations()}
      <div class="scrim"></div>
      <div class="wrap station-frame">
        <h1 class="sr-only">${tr('Mikhail · Product imagery and ComfyUI workflows','Михаил · Предметные изображения и процессы в ComfyUI')}</h1>
        ${topics.map((s,n)=>`<article class="station" id="station-${n}" data-station="${n}" role="tabpanel" aria-labelledby="tab-${n}" ${n?'hidden':''}>
          <div class="station-copy"><div class="print-story">
            ${tag(s.kicker)}
            <h2 class="display">${lines(s.hero)}</h2>
            <p class="station-lead">${tr(s.lead)}</p>
            <div class="hero-actions">${link(s.detail,['View project','Смотреть кейс'],'button')}${n===0&&shortList.length===6?quickReel('watch-link',true)+'<noscript>'+filmLink(actionFilm(s))+'</noscript>':filmLink(s===fashion?F(s)[0]:actionFilm(s))}</div>
            ${smallScreenOrbit(n)}
          </div>${objectStory(n)}</div>
          <a class="art-caption${exhibition[n]?' split-caption':''}" href="${s.page}"><span>${tr(s.work)}</span><span>${tr('Blender study','Этюд в Blender')}</span></a>
        </article>`).join('\n        ')}
      </div>
      <div class="flight-controls wrap">
        <span class="scroll-hint"><svg viewBox="0 0 16 24" width="16" height="24" fill="none" stroke="currentColor" aria-hidden="true"><rect x=".75" y=".75" width="14.5" height="22.5" rx="7"/><path d="M8 6v5" stroke-width="2"/></svg>${tr('Scroll to travel','Листайте вниз')}</span>
        <nav class="tabs" role="tablist" ${label('Select a scene','Выбрать сцену')}>
          ${topics.map((s,n)=>`<a href="${s.page}" id="tab-${n}" data-tab="${n}" role="tab" aria-controls="station-${n}" aria-selected="${n===0}" class="tab">${tr(s.tab||s.short)}<i></i></a>`).join('')}
        </nav>
        ${link('#work',['Work index','К работам'],'index-jump')}
      </div>
    </div>
  </section>`;
}
function workIndex() {
  // Pair the distinct campaign direction with the study that introduced its sector.
  const keyframes=[['orelle','hero'],['pli','fit'],['vyra','duo'],['vela','pair']];
  const pairs=[['hero','macro'],['fit','source'],['table','tart'],['apartment','detail']].map(([main,second],n)=>{
    const [key,frame]=keyframes[n],feature=ready.find(p=>p.key===key);
    return feature?[I(feature,frame),I(topics[n],main)]:[I(topics[n],main),I(topics[n],second)];
  });
  return `<section class="work-index wrap" id="work">
    <div class="section-title"><h2 class="display">${lines([['Selected','work.'],['Избранные','работы.']])}</h2>
      <div class="audience-paths"><p class="lede">${tr('Choose a project by format or open a working ComfyUI example. The images and films below are independent studies.','Выберите проект по формату или откройте рабочий пример ComfyUI. Ниже авторские серии и ролики.')}</p>
        <div class="actions">${link('campaigns.html',['All projects · '+(allProjects.length+1),'Все проекты · '+(allProjects.length+1)],'button')}${link('workflow.html',['ComfyUI · Graphs & API','ComfyUI · Графы и API'])}</div>
      </div>
    </div>
    <div class="index-grid">${topics.map((s,n)=>`<article class="index-entry entry-${s.folder}">
      <a class="index-art" href="${s.page}" ${label('View '+s.name[0],'Открыть раздел: '+s.name[1])}>
        <div class="index-primary">${image(pairs[n][0])}</div>
        <div class="index-secondary">${image(pairs[n][1])}</div>
      </a>
      <div class="entry-text">
        <div><h3>${link(s.page,s.name,'entry-name')}</h3>
        <p>${tr(s.line)}</p></div>
        <div class="entry-links">${link(s.page,['Full series','Вся серия'])}${link(s.detail,s.work)}${casesIn(s).map(c=>link(c.detail,c.title)).join('')}</div>
      </div>
    </article>`).join('\n')}</div>
  </section>`;
}
function cineFeature(){
  const f=films.find(it=>it.id==='vela-film-construction')||films.find(it=>it.id==='orelle-film-motion')||F(accessories).find(it=>it.id==='accessories-film-assembly')||F(accessories)[0]||films[0];if(!f)return '';
  return `<section class="cinema">
    <div class="wrap cine-grid">
      <div>${tag('Motion studies','Видеоэтюды')}
        <h2 class="display">${lines([['Made to','move.'],['Вещи','в движении.']])}</h2>
        <p>${tr('A closer look at material, construction and light. Choose a film or browse the complete collection.','Фактура, устройство предмета и свет в движении. Можно включить ролик здесь или перейти ко всей подборке.')}</p>
        <div class="actions">${link('motion.html',['All films ('+films.length+')','Все ролики ('+films.length+')'],'button')}${link(f.detail,['View project','Смотреть кейс'])}</div>
      </div>
      <figure>${video(f)}<figcaption>${name(f)} <span>${tr('Silent · Blender','Без звука · Blender')}</span></figcaption></figure>
    </div>
  </section>`;
}
function methods(){
  return `<section class="methods wrap" id="approach">
    <div>${tag('ComfyUI · Production','ComfyUI · Работа с серией')}
      <h2 class="display">${lines([['Keep the','detail.'],['Сохраняю','детали.']])}</h2>
      <p>${tr('A small change to the zip should not change the cut of the gilet. I build repeatable ComfyUI workflows for product shots, virtual try-on and revisions, then check each result against your reference.','Правка бегунка не должна менять крой жилета. Я собираю процессы в ComfyUI для предметных кадров, виртуальной примерки и локальных правок. Результат сверяю с вашим референсом.')}</p>
      <p class="muted">${tr('Both frames are Blender renders. In the ComfyUI example you can inspect the mask and check which pixels stayed untouched.','Оба кадра созданы в Blender. В примере ComfyUI можно рассмотреть маску и проверить, какие пиксели не изменились.')}</p>
      <div class="actions">${link('workflow.html#proof-air',['Check this edit in ComfyUI','Проверить правку в ComfyUI'],'text-link')}${sequence?link(sequence.route,['See a revision across motion','Правка в движении']):''}</div>
    </div>
    ${compare(fashion,{compact:true})}
  </section>`;
}
page({route:'index.html',title:['Product imagery, motion & ComfyUI workflows','Предметная графика, видео и ComfyUI'],desc:'Mikhail, independent ComfyUI workflow engineer. Product stills, fashion, food and interiors, with original Blender motion studies and a café print collection.',kind:'home',theme:'#081011',hero:I(accessories),body:tour()+workIndex()+cineFeature()+methods()+venuePrint()+pilot()});

function chapter(s){
  const featured=s===fashion?F(s)[0]:actionFilm(s);
  const refs=s.folder==='food'?['tart','latte','table']:s.folder==='fashion'?['source','before']:s.folder==='accessories'?['before','macro']:['studio','detail'];
  const first=I(s);
  const title=`<section class="category-lead wrap">
    <div>${independent()}<h1 id="categoryTitle">${tr(s.name)}</h1></div>
    <div><p id="categoryNote" class="lede">${tr(s.line)}</p>
      <div class="actions chapter-actions">${link(s.detail,casesIn(s).length?s.work:['Read the case','Смотреть кейс'],'button')}${casesIn(s).map(c=>link(c.detail,c.title)).join('')}${link('#films',['Films','Ролики'])}</div>
    </div>
  </section>`;
  const refsStrip=`<aside class="refs wrap">
      <span class="eyebrow">${tr('Study references','Исходные кадры')}</span>
      <div>${refs.map(k=>`<a href="${I(s,k).src}" data-view="${I(s,k).id}" data-mode="result" ${label(I(s,k).en,I(s,k).ru)}>${image(I(s,k),{desc:false})}</a>`).join('')}</div>
      <p>${tr('Original Blender renders. Open a revised view to compare it with its reference.','Авторские рендеры в Blender. Откройте изменённый кадр, чтобы сравнить с исходным.')}</p>
    </aside>`;
  const subnav=`<nav class="series-nav" ${label('Series','Серии')}><div class="wrap">${groups[s.id].map((g,n)=>link('#series-'+(n+1),[g.en,g.ru],'subnav-link')).join('')}
      ${link('#films',['Short films','Ролики'],'subnav-link')}
      ${link(s.detail,['Case study','Кейс'],'subnav-link end-link')}</div></nav>`;
  const gallery=`<div id="gallery" data-static-category="true" class="wrap">
    ${groups[s.id].map(({en,ru,ids:keys,project:extra,detail},n)=>`<section class="project-group" id="series-${n+1}">
      <div class="group-header">
        <h2>${tr(en,ru)}</h2>
        ${extra?link(detail,['Project & process','Перейти к кейсу']):s.folder==='food' && n===2?link(printCase,['Print files','Файлы для печати']):keys.includes(makeId(s,s.folder==='food'?'meringue-toasted':s.pair))?link(s.detail+'#compare',['Before & after','До и после']):''}
      </div>
      <div class="series-grid count-${keys.length} ${keys.every(k=>{const i=items.find(a=>a.id===k);return i.width<i.height;})?'portraits':''}">
        ${keys.map(k=>print(items.find(i=>i.id===k))).join('\n')}
      </div>
    </section>`).join('\n')}
  </div>`;
  const reel=`<section class="category-films cinema" id="films">
    <div class="wrap">
      <div class="group-header"><h2>${tr('Short films','Короткие ролики')}</h2>${link('motion.html',['All films','Все ролики'])}</div>
      <div class="film-deck ${featured?.height>featured?.width?'portrait-player':''}">
        <figure>${video(featured)}<figcaption>${featured?name(featured):''}<span>${tr('Silent · Blender','Без звука · Blender')}</span></figcaption></figure>
        <div class="film-grid">${sectionFilms(s).filter(f=>f!==featured).map(f=>`<figure>${poster(f)}<figcaption>${name(f)}</figcaption></figure>`).join('')}</div>
      </div>
    </div>
  </section>`;
  page({route:s.page, title:s.name,desc:s.line[0],kind:s.id,hero:first,extra:`data-direction="${s.folder}"`,
    body:`<nav class="sector-nav wrap" ${label('Portfolio sections','Разделы портфолио')}>${sectionLinks(s)}</nav>`+title+refsStrip+subnav+gallery+reel+pilot('category',s)});
}
for(const s of topics)chapter(s);

function caseIntro(s) {
  const visual=s.folder==='furniture'?'gallery':s.folder==='food'?'table':s.cover;
  return `<section class="case-intro wrap ${s.folder}"><div>
    <div class="path">${link(s.page,s.name)}<span>${tr('Case study','Кейс')}</span></div>
    <h1 class="display">${lines(s.heading)}</h1>
    <p class="lede">${tr(s.brief)}</p>
    ${independent()}
    <div class="actions">${link('#compare',s.folder==='food'&&!showToast?['View the pair','Посмотреть пару']:['Compare views','Сравнить кадры'],'button')}${filmLink(s===fashion?F(s)[0]:actionFilm(s))}</div>
    ${models[s.folder]?link('#'+models[s.folder][1],['Interactive 3D model','Интерактивная 3D-модель'],'text-link model-jump'):''}
    </div>${print(I(s,visual),{caption:false,eager:true})}</section>`;
}
function caseEdit(s){
  return `<section class="case-edit wrap" id="${s===food&&showToast?'pair':'compare'}">
    <div>${tag('The review','Разбор')}
      <h2>${tr(s.change)}</h2><p>${tr(s.check)}</p>
      ${s===fashion?link('workflow.html#proof-air',['Inspect the mask & API graph','Маска и граф ComfyUI']):''}
      ${s.folder==='food'?link(printCase,['Open the print case','Открыть кейс полиграфии']):link(s.page+'#series-'+(s.folder==='furniture'?1:2),['See the full frames','Смотреть целые кадры'])}
    </div>
    ${s.folder==='food'?pairedGallery(s,['tart','latte']):compare(s)}
  </section>`;
}
function caseToast(s) {
  if(s!==food||!showToast)return '';
  return `<section class="case-edit wrap material-test" id="compare">
    <div>${tag('Material test · Blender','Тест материала · Blender')}
      <h2>${tr('Just the tips','До золотистой корочки')}</h2>
      <p>${tr('An independent color study. The plate, camera and lighting stay fixed. Only the meringue changes: a warm toasted edge brings out every peak.','Авторская проба цвета. Камера, свет и тарелка остаются на месте. Меняется только меренга: золотистая корочка подчёркивает форму каждого пика.')}</p>
      ${lab.some(x=>x.id==='meringue')?link('workflow.html#proof-meringue',['Inspect the mask & API graph','Маска и граф ComfyUI']):''}
      ${link(s.page+'#series-4',['See both frames','Оба кадра целиком'])}
    </div>
    ${compare({...s,base:'meringue-white',pair:'meringue-toasted',labels:[['Untoasted','До'],['Toasted','После']]})}
  </section>`;
}
function caseFilm(s){
  const f=F(s)[0];if(!f)return '';
  const ideas={
    accessories:[['Around the dial','Вокруг циферблата'],['The case catches the light as the angle changes. In the film collection, switch from the full face to details of the crown and strap.','Смена ракурса подчёркивает кромки корпуса. В подборке роликов можно перейти от общего плана к головке и ремешку.']],
    furniture:[['In the round','Со всех сторон'],['A moving camera gives a second read of the curved rails. The other films show the chair in the room and in separate parts.','В движении лучше виден изгиб деревянных деталей. В других роликах можно рассмотреть кресло в комнате и по частям.']],
    food:[['A closer serving','Десерт крупным планом'],['A short dessert study for a portrait screen, paired with a separate film for the latte.','Короткая зарисовка для вертикального экрана. В паре с ней идёт отдельный ролик про латте.']],
    fashion:[['The turn','Поворот'],['The dressed mannequin turns to show how the quilted panels sit together. Separate cuts isolate the fastening and the layers of the garment.','На повороте манекена видно, как соединяются стёганые секции жилета. В отдельных роликах можно рассмотреть застёжку и устройство изделия.']]
  };
  const [head,text]=ideas[s.folder];
  return `<section class="cinema">
    <div class="wrap cine-grid ${f.height>f.width?'portrait-cine':''}">
      <div>${tag('Motion · Blender','Движение · Blender')}<h2>${tr(head)}</h2><p>${tr(text)}</p>
      ${link('motion.html#cut-'+project(s),['Review the animation','Анимация по кадрам'],'button')} ${link(s.page+'#films',['All films','Все ролики'],'text-link')}</div>
      <figure>${video(f)}<figcaption>${name(f)}<span>${tr('Silent film','Без звука')}</span></figcaption></figure>
    </div>
  </section>`;
}
function caseMaterial(s) {
  if(s===food)return venuePrint();
  const map={
    accessories:['macro',['A closer look','Ближе к детали'],['A wide frame sells the shape. A close frame lets a buyer inspect the finish. For a real watch, I would ask for a straight-on dial reference and a side view of the crown before matching the details.','Общий кадр показывает форму, крупный позволяет рассмотреть отделку. Для реальных часов мне нужны фронтальный снимок циферблата и вид заводной головки сбоку.']],
    fashion:['source',['Off the form','Без манекена'],['The separate garment view gives us a baseline. For a new try-on brief I ask for the front, back and close-ups of any lettering or trim that must match.','Отдельный вид изделия служит для сверки. Для новой примерки попрошу снять перед, спинку, надписи и фурнитуру, которые нужно сохранить.']],
    furniture:['detail',['Wood & fabric','Дерево и ткань'],['A close-up makes it easier to agree on surface finish. For a real collection I would pair the full-chair views with a material swatch and a dimensioned reference.','На крупном плане легче согласовать отделку. Для реальной коллекции к общим видам кресла я попрошу образец материала и схему с размерами.']]
  };
  const [k,h,p]=map[s.folder];
  return `<section class="case-material wrap ${s.folder}">${print(I(s,k),{caption:false})}
    <div>${tag('Reference check','Сверка с референсом')}<h2>${tr(h)}</h2><p>${tr(p)}</p>${link('process.html',['How I check a brief','Как я проверяю бриф'])}</div>
  </section>`;
}
function orbit(s) {
  if(!models[s.folder])return '';
  const [stem,anchor]=models[s.folder];
  const spec={
    arc:['Arc 01',35,'studio',['Interactive Arc 01 chair','Интерактивная модель кресла Arc 01'],['Rotate chair','Поворот кресла'],['Take a closer look','Осмотрите кресло'],
      ['Take the chair apart to see where the curved walnut rails meet the upholstered back.','Раздвиньте детали кресла, чтобы увидеть, как гнутые опоры из ореха соединяются с мягкой спинкой.']],
    meridian:['Meridian 03',20,'hero',['Interactive Meridian watch','Интерактивная модель часов Meridian'],['Rotate watch','Поворот часов'],['Inspect the case','Рассмотрите корпус'],
      ['Separate the bezel, hands and dial. Rotate the case to check the crown and strap. This view shows the exterior layers, not a watch movement.','Раздвиньте безель, стрелки и циферблат. Поверните корпус, чтобы рассмотреть заводную головку и ремешок. Здесь показаны внешние слои, не часовой механизм.']],
    vela:['Vela 02',17,'chalk',['Interactive Vela lamp','Интерактивная модель лампы Vela'],['Rotate lamp','Поворот светильника'],['Your choice of finish','Выберите отделку'],
      ['Change the stone finish. As you raise the glow of the shade, the brass dial turns through 125°.','Выберите отделку камня. При регулировке света латунная ручка поворачивается на 125°.']],
    vyra:['Vyra',348,'cherry',['Interactive Vyra can','Интерактивная модель банки Vyra'],['Rotate can','Поворот банки'],['Read around the can','Этикетка по кругу'],
      ['Switch flavors without changing the angle, then lift the tab. This preview omits the droplets in the film.','Смените вкус в том же ракурсе и поднимите язычок. Капли конденсата оставлены для ролика.']],
    pull:['Air / 04',15,'after',['Interactive zipper pull','Интерактивная модель бегунка'],['Rotate pull','Поворот бегунка'],['A closer fit','Крепление шнура'],
      ['Swing the loop and grip around their pivot. The slider follows 48 positions from the Blender animation.','Покачайте петлю со шнуром. Ползунок воспроизводит 48 положений шарнира из анимации Blender.']]
  }[stem];
  const [title,rotation,visual,alt,drag,heading,note]=spec;
  const motion={
    meridian:[['Layer spacing','Расстояние между слоями'],['Separate layers','Раздвинуть слои']],
    arc:[['Part spacing','Расстояние между деталями'],['Take apart','Разобрать']],
    pull:[['Grip swing','Движение петли'],['Show the swing','Отклонить петлю']],
    vyra:[['Tab motion','Движение язычка'],['Lift the tab','Поднять язычок']]
  }[stem];
  const rocker=activeParts[stem]&&motion?`<div class="pose-rail" data-motion-parts>
    <div class="pose-lead">
      <label for="part-progress">${tr(motion[0])}</label>
      <button type="button" aria-pressed="false" data-show-parts>${tr(motion[1])}</button>
    </div>
    <div class="pose-scale">
      <input id="part-progress" type="range" min="0" max="100" step="1" value="0" data-body-pose>
      <output for="part-progress" data-parts-label>0%</output>
    </div>
  </div>`:'';
  const flavor=stem==='vyra'?`<div class="lamp-swatches" role="group" ${label('Can artwork','Этикетка')}>
      <button type="button" aria-pressed="true" data-flavor="cherry"><i></i>${tr('Cherry','Вишня')}</button>
      <button type="button" aria-pressed="false" data-flavor="peach"><i></i>${tr('Peach','Персик')}</button>
    </div>`:'';
  const finish=stem==='vela'?`<div class="lamp-chooser">
      <div class="lamp-swatches" role="group" ${label('Stone finish','Отделка камня')}>
        <button type="button" aria-pressed="true" data-finish="chalk"><i></i>${tr('Chalk','Светлая')}</button>
        <button type="button" aria-pressed="false" data-finish="ink"><i></i>${tr('Ink','Тёмная')}</button>
      </div>
      <label class="light-range">${tr('Light','Свет')}<input type="range" min="0" max="100" step="1" value="0" data-intensity ${label('Shade brightness','Яркость плафона')}><output data-strength>0%</output></label>
    </div>`:'';
  return `<section class="orbit-wrap" id="${anchor}"><div class="wrap orbit-grid" data-arc="${stem}">
    <div class="orbit-copy">
      ${tag(title+' · Interactive 3D',title+' · Интерактивная 3D-модель')}
      <h2>${tr(heading)}</h2>
      <p>${tr(note)}</p>
      <p class="muted">${tr('This lightweight model uses the geometry from the Blender scene. Lighting and materials are simplified for the browser.','Облегчённая модель использует геометрию сцены Blender. Для браузера свет и материалы упрощены.')}</p>
      <button class="button js-only" type="button" data-load-arc>${tr('Open 3D view','Открыть в 3D')}</button>
      <p role="status" aria-live="polite"></p>
      <div data-orbit hidden>
        <div class="camera-controls">
          <button type="button" data-camera="0">${tr('Front','Спереди')}</button>
          <button type="button" data-camera="90">${tr('Side','Сбоку')}</button>
          <button type="button" data-camera="180">${tr('Back','Сзади')}</button>
          <button type="button" data-camera="reset">${tr('Reset','Сбросить')}</button>
        </div>
        <div class="rotation">
          <input type="range" min="0" max="359" value="${rotation}" ${label(...drag)}>
          <output>${rotation}°</output>
          <button type="button" data-zoom="-.12" ${label('Zoom out','Отдалить')}>−</button>
          <button type="button" data-zoom=".12" ${label('Zoom in','Приблизить')}>+</button>
        </div>
        ${finish}${flavor}${rocker}
        <p>${tr('Drag to rotate, or focus the model and use the arrow keys.','Перетаскивайте модель или выберите её и используйте стрелки на клавиатуре.')}</p>
      </div>
    </div>
    <div class="arc-stage">
      ${image(I(s,visual))}
      <canvas hidden tabindex="0" ${label(...alt)}></canvas>
    </div>
  </div></section>`;
}

function nextStudy(s){
  const next=topics[(topics.indexOf(s)+1)%topics.length];
  return `<nav class="next-study wrap" ${label('More work','Ещё работы')}>
    ${link(s.page,['Full series','Вся серия'])}${link(next.detail,['Next case: '+next.work[0],'Следующий кейс: '+next.work[1]])}
  </nav>`;
}
for(const s of topics){
  const sequence=s===fashion?[caseMaterial,caseEdit,orbit,caseFilm]:s===furniture?[orbit,caseEdit,caseFilm,caseMaterial]:s===accessories?[caseEdit,caseFilm,orbit,caseMaterial]:[caseEdit,caseFilm,caseToast,caseMaterial];
  page({route:s.detail,title:[s.work[0]+' · '+s.name[0],s.work[1]+' · '+s.name[1]],desc:s.brief[0],kind:'case',hero:I(s),extra:`data-direction="${s.folder}"`,
    body:caseIntro(s)+sequence.map(block=>block(s)).join('')+pilot('case',s)+nextStudy(s)});
}

function downloads(type){
  return `<div class="actions pdf-row">${['en','ru'].map(l=>`<a class="button" download data-no-campaign href="media/menu/${type}${l==='ru'?'-ru':''}.pdf">${tr('Download PDF','Скачать PDF')} · ${l.toUpperCase()}</a>`).join('')}</div>`;
}
const cafe=`<section class="edition-cover"><div class="wrap">
    <div class="edition-head"><img src="media/menu/mark.svg" width="100" height="80" alt="">
      <div>${tag('Independent café concept','Авторская концепция кафе')}<h1>Lunetta</h1></div>
      <p>${tr('A menu and a pocket tasting guide for a fictional café. Two formats, each typeset in English and Russian.','Меню и карманный буклет о вкусах для вымышленного кафе. Два формата, каждый свёрстан на русском и английском языках.')}</p>
    </div>
    ${print(I(food,'collection'),{caption:false,eager:true})}
  </div></section>
  <div class="wrap">
    <section class="paper-case">
      <div>${tag('A5 · 148 × 210 mm','А5 · 148 × 210 мм')}<h2>${tr('The café menu','Меню кафе')}</h2>
        <p>${tr('A lemon tart and latte share the front. The reverse sets out four pastries and four coffees, with prices aligned for an easy scan.','На лицевой стороне лимонный тарт и латте. На обороте четыре десерта и четыре вида кофе. Цены собраны в ровную колонку.')}</p>
        ${downloads('menu')}</div>${print(I(food,'menu'),{caption:false})}
    </section>
    <section class="paper-case second">
      <div>${tag('A6 folded · 210 × 148 mm flat','А6 в сложенном виде · 210 × 148 мм в развороте')}<h2>${tr('The tasting guide','Буклет о вкусах')}</h2>
        <p>${tr('The small foldout pairs tasting notes with a recipe for lemon sugar. A lemon shaped like a coffee cup ties the pieces together.','Внутри буклета описания вкусов, на обороте рецепт лимонного сахара. Оба макета связывает знак в виде лимона-чашки.')}</p>
        ${downloads('brochure')}</div>${print(I(food,'brochure'),{caption:false})}
    </section>
    <div class="print-note"><p>${tr('The CMYK PDFs include embedded fonts, a FOGRA39L Coated profile and 3 mm bleed on each side. Confirm paper, fold and color requirements with your printer before production.','В PDF встроены шрифты и цветовой профиль FOGRA39L Coated, вылеты по 3 мм со всех сторон. Перед печатью согласуйте с типографией бумагу, сгиб и требования к цвету.')}</p>
        ${link(food.detail,['See the café imagery','Посмотреть кадры для кафе'])}
        ${ready.some(p=>p.key==='rollout')?link('case-tart-oclock.html',['See the café campaign','Реклама кафе']):''}
        ${contact('case',I(food,'collection'),['Discuss a café project','Обсудить проект для кафе'])}
    </div>
  </div>`;
page({route:printCase,title:['Café menus & print · Lunetta','Меню и полиграфия · Lunetta'],desc:'A bilingual café menu and tasting brochure with separate printable editions for a fictional café.',kind:'edition',hero:I(food,'collection'),theme:'#fdf7e6',body:cafe});

function screening(){
  const controls=[['all',['All','Все']],...topics.map(s=>[s.folder,s.short])];
  const intro=films.some(f=>f.sound)?['A shot, a whole project or a six-cut edit. The café spot has music. In a sequence it starts muted.','Отдельный план, целый проект или шесть избранных роликов. В рекламе кафе есть музыка. При показе подряд она отключена.']:['Play a single shot, a project sequence or six highlights from across the portfolio.','Включите один план, весь проект или шесть избранных роликов из разных серий.'];
  return `<section class="film-intro wrap">
    <h1 class="display">${lines([['Product','animation.'],['Предметная','анимация.']])}</h1>
    <div>${tag('Independent films · Blender & motion design','Авторские ролики · Blender и моушн-дизайн')}<p class="lede">${tr(intro)}</p>
      <div class="film-actions">${quickReel('button play-sequence highlight-action')}
      ${films.length?`<a class="button play-sequence js-only" data-sequence="all" href="${films[0].src}" data-film="${films[0].id}">${play} ${tr('Play all '+films.length+' films','Все ролики · '+films.length)}</a>`:''}</div>
    </div>
  </section>
  ${studyShelf(allProjects)}
  <div class="filter-wrap js-only" id="library"><div class="filters wrap" role="group" ${label('Filter films','Отфильтровать ролики')}>
    ${controls.map(([folder,n])=>`<button type="button" data-filter="${folder}" aria-pressed="${folder==='all'}">${tr(n)}</button>`).join('')}
    <output id="filmCount" aria-live="polite">${films.length}</output></div></div>
  <div class="wrap film-library">
    ${allProjects.filter(s=>F(s).length).map(s=>`<section class="shelf" data-shelf="${topics.find(t=>t.id===s.id).folder}" id="${project(s)}">
      <div class="group-header"><h2>${link(s.detail,s.key?s.title:s.work,'entry-name')}</h2>
        <div class="series-actions">
          ${F(s).length>1?`<a class="watch-link js-only" ${filmAttrs(F(s)[0])} data-sequence="${s.key?'project':'series'}"><span class="mini-play">${play}</span>${tr('Play collection','Смотреть серию')}</a>`:''}
          ${link(s.detail,['View project','Смотреть кейс'])}
        </div></div>
      <div class="shelf-grid clips-${F(s).length} ${F(s)[0]?.height>F(s)[0]?.width?'portrait-shelf':''}">
        ${F(s).map(f=>`<figure>${poster(f)}<figcaption>${name(f)}</figcaption></figure>`).join('')}
      </div>
    </section>`).join('\n')}
  </div>
  <div class="wrap film-ending"><p>${tr('A product film starts with one approved view.','Работа над роликом начинается с одного согласованного ракурса.')}</p>${contact('category',null,['Discuss motion','Обсудить видео'],'button','film')}</div>`;
}
page({route:'motion.html',title:['Product films','Предметные ролики'],desc:'Watch original product films and motion design in fashion, lighting, interiors, food and beauty.',kind:'motion',theme:'#101211',hero:I(accessories,'macro'),body:screening()});

const processCopy=`<section class="service-lead wrap">
  <div>${tag('Mikhail · ComfyUI workflow engineer','Михаил · Специалист по ComfyUI')}
    <h1 class="display">${lines([['Built for','a series.'],['От кадра','к серии.']])}</h1></div>
  <div><p class="lede">${tr('I design ComfyUI workflows for repeatable product imagery. Together we decide which details must stay fixed and where the art direction can change.','Я собираю в ComfyUI процессы для серийной работы с товарами. Вместе определяем, какие детали должны остаться неизменными и где можно менять художественное решение.')}</p>
  <div class="actions">${contact('hero',null,['Send a brief','Отправить бриф'])}${link('workflow.html',['Get the API graph','Скачать граф API'])}</div></div>
</section>
<section class="service-grid wrap">
  <div>
    <h2>${tr('What needs to match?','Что важно сохранить?')}</h2>
    <p>${tr('Choose a type of brief to see what I would ask for.','Выберите тип проекта, чтобы увидеть, какие материалы мне понадобятся.')}</p>
    <div class="briefs">
    ${[
      [fashion,['Fashion & try-on','Одежда и примерка'],['Front and back garment photos, a close-up of the fabric and trim, and an approved model reference you can use. We check the silhouette, seams and fasteners before extending the look.','Вид спереди и сзади, фактура ткани, фурнитура и согласованный референс модели с правами на использование. До расширения серии сверяем силуэт, швы и застёжки.']],
      [accessories,['Small products','Предметная съёмка'],['A straight-on view, side views, exact lettering and finish samples. I compare scale, markings and reflection edges. Where text must be exact, we plan for compositing the approved artwork.','Фронтальный и боковые виды, точные надписи и образцы отделки. Сравниваю пропорции, деления и границы бликов. Для точных надписей заранее предусматриваем наложение утверждённого оригинала.']],
      [food,['Food & hospitality','Еда и рестораны'],['The actual serving, portion size, plate and current menu copy. We agree on plating and the intended crop before producing stills or adapting the art to print.','Фото реальной подачи, размер порции, посуда и актуальный текст меню. Согласуем сервировку и кадрирование до подготовки серии или печатных макетов.']],
      [furniture,['Furniture & interiors','Мебель и интерьеры'],['Dimensions, finish samples and views from several angles. I check the proportions, contact shadows and material in each room. A single frontal photo cannot verify the back.','Размеры, образцы отделки и виды с нескольких сторон. Проверяю пропорции, контактные тени и материал в разных интерьерах. По одной фронтальной фотографии нельзя проверить спинку сзади.']]
    ].map(([s,h,p],n)=>`<details name="brief" data-brief="${s.folder}" ${n===0?'open':''}><summary>${tr(h)}</summary><p>${tr(p)}</p>${link(s.detail,['View related study','Смотреть пример'])}</details>`).join('')}
    </div>
  </div>
  <div class="proof">
    ${[fashion,accessories,food,furniture].map((s,n)=>`<div data-proof="${s.folder}" ${n?'hidden':''}>${print(I(s,s===food?'table':s===accessories?'macro':s===furniture?'detail':'fit'),{caption:false,eager:n===0})}</div>`).join('')}
    <p>${tr('Illustrations: independent Blender studies. They show the review criteria, not outputs from a ComfyUI graph.','Иллюстрации: авторские работы в Blender. На них показаны критерии проверки, а не результаты работы графа ComfyUI.')}</p>
  </div>
</section>
<section class="handoff">
  <div class="wrap"><h2>${tr('What you receive','Что вы получите')}</h2>
    <div class="deliverables">
      <article><h3>${tr('A review frame','Кадр на согласование')}</h3><p>${tr('We start with a single view next to your reference. I flag missing angles and agree on any intentional changes before producing variants.','Начинаем с одного ракурса рядом с референсом. Отмечаю недостающие виды и согласую намеренные изменения до выпуска вариантов.')}</p></article>
      <article><h3>${tr('A matched series','Согласованная серия')}</h3><p>${tr('I keep the approved setup, make the agreed edits and check each image at full size. The delivery list covers file types, crops and naming.','Сохраняю утверждённые настройки, вношу согласованные правки и проверяю каждый кадр в полном размере. Заранее фиксируем форматы, кадрирование и названия файлов.')}</p></article>
      <article><h3>${tr('A repeatable setup','Рабочий процесс')}</h3><p>${tr('If your team needs to run the workflow, we can scope an editable graph, dependencies, API integration or GPU deployment. Model licenses and source-file rights are checked separately.','Если команда будет сама запускать процесс, можно отдельно согласовать передачу графа и списка зависимостей, интеграцию по API или развёртывание на GPU. Права на исходники и лицензии моделей проверяем отдельно.')}</p></article>
    </div>
  </div>
</section>`+pilot();
page({route:'process.html',title:['ComfyUI production workflow','Работа в ComfyUI'],desc:'What to send for a product image brief, how references and revisions are checked, and how to scope a paid pilot.',kind:'process',hero:I(fashion),body:processCopy});

const contactBody=`<div class="contact-grid wrap">
  <section class="contact-intro">
    ${tag('Project inquiries','Обсуждение проекта')}
    <h1 class="display">${lines([['Let’s','talk.'],['Обсудим','проект.']])}</h1>
    <p class="lede">${tr('Send a reference, the intended use and a rough scope. I’ll reply with questions and a proposed plan before we agree on the fee and dates.','Пришлите референс, расскажите о задаче и примерном объёме. Я уточню детали и предложу план, затем согласуем стоимость и сроки.')}</p>
    <div class="copy-email-row"><a href="mailto:ekkonwork@gmail.com" data-cta-position="contact">ekkonwork@gmail.com</a><button type="button" class="js-only text-link" data-copy-email="ekkonwork@gmail.com">${tr('Copy email','Копировать')}</button><span data-copy-status aria-live="polite"></span></div>
    <div class="payment"><h2>${tr('Payment','Оплата')}</h2><p>${tr('EasyStaff or USDT can be discussed before work begins. We confirm the method, scope and terms for each project.','До начала работы можно обсудить оплату через EasyStaff или в USDT. Способ, объём и условия согласуем отдельно для каждого проекта.')}</p></div>
  </section>
  <section class="contact-form" ${label('Project form','Форма проекта')}>
    <div class="chosen" data-chosen hidden><img alt="" width="80" height="80"><div><p>${tr('Selected work','Выбранная работа')}</p><strong></strong></div></div>
    <section data-selected-projects hidden>
      <div class="set-contact-title"><p>${tr('Your selection','Ваша подборка')}</p>${link('campaigns.html',['View selection','Открыть подборку'])}</div>
      <ul data-selected-list></ul>
    </section>
    ${outline({tr,label})}
    ${read('scripts/templates/contact.html')}
    <p class="processor">${tr('Formspree processes this form.','Данные формы обрабатывает Formspree.')} ${link('privacy.html',['Privacy notice','Конфиденциальность'])}</p>
  </section>
</div>`;
page({route:'contact.html',title:['Discuss a project','Обсудить проект'],desc:'Contact Mikhail about an image series, motion, print or ComfyUI workflow.',kind:'contact',body:contactBody,view:false});
page({route:'privacy.html',title:['Privacy notice','Конфиденциальность'],desc:'Privacy and analytics choices for Mikhail’s portfolio website.',kind:'privacy',body:`<article class="notice wrap"><h1>${tr('Privacy notice','Конфиденциальность')}</h1>${read('scripts/templates/privacy.html')}</article>`,view:false});
catalogue.showcases=buildDirector({tr,lines,tag,esc,label,link,contact,page,topics,ready,printCase,I,F,image,filmLink,quickReel,actionFilm,models,play});
write('js/curated.js','/* Generated by scripts/build_category_pages.mjs. Edit scripts/catalog.mjs. */\nwindow.PORTFOLIO = '+JSON.stringify(catalogue,null,2)+';');
buildCampaignCases({ready,topics,tr,tag,label,link,contact,page,printCase,I,F,print,compare,video,filmLink,orbit,bookmarks,lab,sequenceSection:sequence?.section});
buildLab({lab,sequence,tr,tag,lines,label,esc,link,contact,page,hero:I(fashion,'after')});
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...canonicalPages].sort().map(url=>`  <url><loc>${esc(url)}</loc></url>`).join('\n')}
</urlset>`);
console.log(`${check?'Verified':preview?'Private preview':'Generated'}: ${sections.length} sections, ${items.length} works, ${films.length} films.${preview?' Pending assets: '+missing.length:''}`);
