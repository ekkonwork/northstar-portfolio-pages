import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {shots} from '../scripts/actions.mjs';
import {campaigns} from '../scripts/campaigns.mjs';
import {topics,printCase,edition,origin} from '../scripts/catalog.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const file=p=>path.join(root,p);
const text=p=>fs.readFileSync(file(p),'utf8');
const env={window:{}};
vm.runInNewContext(text('js/curated.js'),env);
const {sections,groups,items,references,films,highlights}=env.window.PORTFOLIO;
assert.equal(sections.length,4);
const staging=process.argv.length===3&&process.argv[2]==='--staging';
assert(process.argv.length===2||staging,'Unknown verification mode.');
const added=campaigns.filter(c=>!staging||films.some(f=>f.project===c.key));
const projects=[...topics,...added];
const projectName=s=>s.key||s.folder;
const {showcases}=env.window.PORTFOLIO;
assert.equal(showcases.length,projects.length+1);
assert.equal(new Set(showcases.map(s=>s.id)).size,showcases.length);
assert.equal(new Set(showcases.map(s=>s.route)).size,showcases.length);
for(const entry of showcases){
  assert(/^[a-z0-9-]{1,16}$/.test(entry.id));
  assert(entry.en&&entry.ru);
  assert(items.some(i=>i.id===entry.image&&i.detail===entry.route));
  assert(!entry.film?entry.id==='print':films.some(f=>f.id===entry.film&&f.detail===entry.route));
  assert(text('campaigns.html').includes('data-pin="'+entry.id+'"'));
  const spatial=text('campaigns.html').split('data-set-id="'+entry.id+'"')[1].split('</article>')[0];
  const jump=spatial.match(/class="brief-spatial" href="([^"]+)\?model=1#([^"]+)"/);
  assert.equal(!!jump,text(entry.route).includes(' data-arc='),'Direct model link: '+entry.id);
  if(jump)assert(jump[1]===entry.route&&text(entry.route).includes('id="'+jump[2]+'"'),'Incorrect model destination: '+entry.id);
}
for(const m of text('campaigns.html').matchAll(/data-use-set="([^"]+)"/g)){
  const keys=m[1].split(',');
  assert(keys.length>1&&keys.length<=4&&new Set(keys).size===keys.length);
  assert(keys.every(k=>showcases.some(s=>s.id===k)));
}
const releaseCounts={accessories:[4,5],fashion:[4,5],food:[8,5],furniture:[4,5],orelle:[10,2],pli:[7,1],vyra:[4,1],vela:[16,3],rollout:[7,1]};
const hasAssembly=films.some(f=>f.id==='vela-film-construction');
if(hasAssembly)releaseCounts.vela[1]++;
const include=k=>projects.some(x=>projectName(x)===k);
if(!staging)assert.deepEqual(Object.keys(releaseCounts).sort(),projects.map(projectName).sort());
for(const p of projects){
  const k=projectName(p),[stillCount,clipCount]=releaseCounts[k];
  assert.equal(items.filter(a=>a.project===k).length,stillCount,'Art count '+k);
  assert.equal(films.filter(a=>a.project===k).length,clipCount,'Film count '+k);
}
assert.equal(items.length,projects.reduce((n,p)=>n+releaseCounts[projectName(p)][0],0));
assert.equal(films.length,projects.reduce((n,p)=>n+releaseCounts[projectName(p)][1],0));
assert.equal(references.length,include('rollout')?4:0);
assert(references.every(r=>r.sourceOnly&&r.project==='rollout'&&r.key.endsWith('-base')));
assert(items.every(i=>!i.sourceOnly));
for(const field of ['src','poster','id'])assert.equal(new Set(films.map(f=>f[field])).size,films.length);
const models=[['furniture','arc'],['accessories','meridian']];
if(!staging||fs.existsSync(file('media/fashion/pull.glb')))models.push(['fashion','pull']);
if(include('vyra'))models.push(['soda','vyra'],['soda','vyra-peach']);
if(include('vela'))models.push(['vela','vela']);
const flight=text('index.html');
for(const [,stem] of models.filter(([,stem])=>!['vela','vyra-peach'].includes(stem)))
  assert(flight.includes('data-mesh="'+stem+'"'),stem+' not in the flight');
assert.equal((flight.match(/class="object-story"/g)||[]).length,(flight.match(/data-installation=/g)||[]).length,'Each moving mesh needs matching copy and actions.');
for(const chapter of flight.matchAll(/<div class="object-story">([\s\S]*?)<\/div>\s*<\/div>/g)){
  assert(chapter[1].includes('?model=1#')&&chapter[1].includes('data-film='),'A 3D action and a matching native motion link must both be available.');
}
assert(text('contact.html').includes('data-use-draft')&&text('workflow.html').includes('contact.html#brief-workflow'));
assert(!/fetch\(|localStorage|sessionStorage|\.submit\(|requestSubmit\(/.test(text('js/inquiry.js')),'The draft assistant must not submit or persist text.');
const motion=text('motion.html');
assert.equal((motion.match(/ data-shot="/g)||[]).length,projects.length);
for(const p of projects){
  const key=projectName(p),spec=shots[key];
  const chosen=films.find(f=>f.id===key+'-film-'+spec.file);
  assert(chosen&&spec.fps>0&&spec.frames>0);
  const marker='data-shot="'+key+'" data-frames="'+spec.frames+'" data-fps="'+spec.fps+'" id="cut-'+key+'"';
  assert(motion.includes(marker),'Missing motion inspector for '+key);
  for(const body of [motion,...(p.key?[text(p.detail)]:[])]){
    assert(body.includes(marker),'Missing case inspector '+key);
    const shot=body.split(marker)[1].split('</article>')[0];
    assert(shot.includes(chosen.src)&&shot.includes(chosen.poster));
    assert.deepEqual([...shot.matchAll(/data-cue="(\d+)"/g)].map(m=>Number(m[1])),spec.beats.map(b=>b[0]));
    let previous=-1;
    for(const [index,en,ru] of spec.beats){
      assert(en&&ru&&index>previous&&index<spec.frames&&Number.isInteger(index));
      previous=index;
    }
  }
}
assert(highlights.length===6&&new Set(highlights).size===6&&highlights.every(id=>films.some(f=>f.id===id)));
assert(['index.html','campaigns.html','motion.html'].every(route=>text(route).includes('data-sequence="highlights"')));
assert.equal((text('campaigns.html').match(/ data-intent="/g)||[]).length,projects.length+1);
const ids=new Set(), expectedAssets=new Set(['media/menu/mark.svg',...models.map(([dir,name])=>'media/'+dir+'/'+name+'.glb')]);
const artwork=[...items,...references];
const required=(p,why='')=>{
  assert(!path.isAbsolute(p)&&!p.includes('..')&&!p.includes('\\'),`Unsafe asset URL: ${p}`);
  assert(fs.existsSync(file(p))&&fs.statSync(file(p)).isFile()&&fs.statSync(file(p)).size>0,`Missing ${p} ${why}`);
};
const requireAsset=p=>{required(p);expectedAssets.add(p);};
const everyId=new Set();
for(const item of artwork){
  assert(!everyId.has(item.id),'Duplicate visible or source-only id '+item.id);everyId.add(item.id);
  if(!item.sourceOnly)ids.add(item.id);
  for(const key of ['en','ru','noteEn','noteRu'])assert(item[key]?.length,'Missing '+key+' for '+item.id);
  assert(item.width>=520&&item.height>=480,'Small image: '+item.src);
  assert(item.src.startsWith('media/'),'Unexpected source: '+item.src);
  assert(artwork.some(i=>i.id===item.source&&i.section===item.section&&i.project===item.project),'Invalid reference for '+item.id);
  requireAsset(item.src);if(item.altSrc)requireAsset(item.altSrc);
}
const grouped=[];
for(const s of sections){
  assert(ids.has(s.cover));
  const peers=projects.filter(p=>p.id===s.id);
  for(const [idx,records] of [items,films].entries())
    assert.equal(records.filter(i=>i.section===s.id).length,peers.reduce((n,p)=>n+releaseCounts[projectName(p)][idx],0),s.id+' incomplete');
  for(const g of groups[s.id]){
    assert(g.en&&g.ru&&g.ids.length>0);
    for(const id of g.ids){
      assert(items.some(i=>i.id===id&&i.section===s.id),'Incorrect series item: '+id);
      grouped.push(id);
    }
  }
  const html=text(s.page);
  assert(html.includes('data-static-category="true"')&&html.includes('id="categoryTitle"')&&html.includes('id="categoryNote"'));
  const series=Array.from(html.matchAll(/<section class="project-group" id="series-(\d+)">([\s\S]*?)<\/section>/g));
  assert.equal(series.length,groups[s.id].length,s.page);
  for(const [n,match] of series.entries()){
    assert.equal(Number(match[1]),n+1);
    const cards=[...match[2].matchAll(/\bdata-item-id="([^"]+)"/g)].map(m=>m[1]);
    assert.deepEqual(cards,Array.from(groups[s.id][n].ids),s.page+' static mapping');
  }
  const detail=text(s.detail);
  assert(detail.includes('Авторский проект · Blender'));
  assert(detail.includes('id="compare"'));
  assert(detail.includes('data-contact-link'));
  assert(detail.includes('data-compare')&&detail.includes('data-zoom-compare'));
  if(models.some(([dir])=>dir===s.folder))assert(detail.includes('data-load-arc')&&detail.includes('data-orbit'));
  if(s.id==='food-design')assert(detail.includes('meringue-white.webp')&&detail.includes('meringue-toasted.webp'));
}
for(const c of added){
  const page=text(c.detail);
  assert(page.includes('data-project="'+c.key+'"')&&page.includes('data-contact-link'));
  assert(page.includes('id="compare"')&&page.includes('data-zoom-compare'),c.detail);
  assert(page.includes('Авторский проект')&&page.includes('Blender'),c.detail+' origin');
  if(c.files?.some(f=>f.endsWith('.glb')))assert(page.includes('data-load-arc')&&page.includes('data-orbit'));
  if(c.key==='pli'&&!staging){
    assert(page.includes('id="motion-study"')&&page.includes('extract both ZIPs')&&page.includes('распакуйте оба ZIP'));
    for(const n of [1,2])assert(page.includes('href="sequence/pli/replay-pli-motion-'+n+'.zip"'));
    assert(!page.includes('sequence/pli/replay-pli-motion.zip'));
  }
  for(const key of c.proof||[])assert(page.includes('workflow.html#proof-'+key),c.detail+' missing proof '+key);
}
assert.equal(grouped.length,ids.size);
assert.deepEqual([...ids].sort(),grouped.sort());
assert(text('motion.html').includes('data-sequence="all"'));
assert.equal([...text('motion.html').matchAll(/data-sequence="series"/g)].length,4);
for(const f of films){
  assert(f.en&&f.ru&&ids.has(f.item));
  requireAsset(f.src);requireAsset(f.poster);
  assert.equal(Boolean(f.sound),f.project==='rollout');
  assert.equal(Boolean(f.altSrc),f.project==='rollout');
  if(f.altSrc){
    requireAsset(f.altSrc);requireAsset(f.altPoster);
    for(const lang of ['en','ru']){
      const caption='subtitles/rollout-'+lang+'.vtt';required(caption);
      assert(text(caption).startsWith('WEBVTT')&&motion.includes(caption)&&text(f.detail).includes(caption));
    }
    assert(motion.includes(f.altSrc)&&motion.includes(f.altPoster));
  }
  assert(text('motion.html').includes(`data-film="${f.id}"`),f.src+' not in film library');
  assert(text(sections.find(s=>s.id===f.section).page).includes(f.src),f.src+' not in chapter');
}
for(const type of ['menu','brochure'])for(const suffix of ['','-ru']){
  const pdf='media/menu/'+type+suffix+'.pdf';requireAsset(pdf);
  assert(text(printCase).includes(`download data-no-campaign href="${pdf}"`));
  assert(fs.readFileSync(file(pdf)).subarray(0,5).toString()==='%PDF-');
}
if(include('rollout'))for(const suffix of ['','-ru']){
  const pdf='media/rollout/editorial'+suffix+'.pdf';requireAsset(pdf);
  assert(text('case-tart-oclock.html').includes('download data-no-campaign href="'+pdf+'"'));
}
const pages=['index.html','contact.html','privacy.html','process.html','motion.html','workflow.html','campaigns.html',printCase,...topics.flatMap(t=>[t.page,t.detail]),...added.map(c=>c.detail)];
if(!staging){
  assert.equal(pages.length,21);assert.equal(items.length,64);
  assert.equal(films.length,28+Number(hasAssembly));assert.equal(models.length,6);
  assert.deepEqual(fs.readdirSync(root).filter(x=>x.endsWith('.html')).sort(),[...pages,'work.html','case.html'].sort());
}
const addresses=pages.map(s=>origin+(s==='index.html'?'':s)).sort();
assert.deepEqual([...text('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]),addresses);
const urls=new Set();
for(const page of [...pages,'work.html','case.html']){
  const html=text(page);
  assert(!/assets\/curated|northstar_vton|\uFFFD|вЂ|в†|вњ|В©|Г—|РџСЂ|Р$Сѓ|РЈРє|РњРµ|РћР±/.test(html),'Old asset or invalid encoding in '+page);
  const anchors=[...html.matchAll(/(?:\s)id="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(anchors.length,new Set(anchors).size,page+' duplicate id');
  for(const attr of html.matchAll(/\b(?:src|href|poster|data-src-ru|data-href-ru|data-poster-ru)="([^"]+)"/g)){
    const raw=attr[1].replaceAll('&amp;','&');
    if(/^(https?:|mailto:)/.test(raw))continue;
    const url=new URL(raw,'https://local.test/'+page);
    const asset=url.pathname.slice(1);
    required(asset,'linked by '+page);urls.add(asset);
    if(url.hash&&asset.endsWith('.html'))assert(text(asset).includes(`id="${url.hash.slice(1)}"`),page+': invalid target '+raw);
    if(asset==='contact.html' && url.searchParams.has('item'))assert(ids.has(url.searchParams.get('item')),raw);
    if(/^(css\/|js\/|favicon\.svg)/.test(asset))assert.equal(url.searchParams.get('v'),edition,page+' resource mismatch: '+asset);
  }
  if(!pages.includes(page)){assert(html.includes('index.html#work'));continue;}
  assert(html.includes('id="langSwitch"')&&html.includes('data-privacy-settings'));
  assert(html.includes('rel="canonical"')&&html.includes('name="referrer" content="origin"'));
  const address=origin+(page==='index.html'?'':page);
  assert(html.includes('rel="canonical" href="'+address+'"')&&html.includes('property="og:url" content="'+address+'"'));
  if(!['privacy.html','contact.html'].includes(page)){
    const path=html.match(/property="og:image" content="([^"]+)"/)?.[1];
    const cover=items.find(a=>origin+a.src===path);
    assert(cover&&cover.src.endsWith('.webp')&&cover.noteEn&&cover.noteRu,'Social picture: '+page);
    for(const size of ['width','height'])assert(html.includes('property="og:image:'+size+'" content="'+cover[size]+'"'));
    assert(html.includes('name="twitter:image" content="'+path+'"'));
  }
  assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length,1,page);
  if(!['contact.html','privacy.html'].includes(page))assert(!html.includes('mailto:'),page+' should point to contact form.');
  const scriptTags=[...html.matchAll(/<script\b[^>]*src="js\/([^"?]+)[^>]*>/g)];
  assert.deepEqual(scriptTags.map(m=>m[1]).slice(0,5),['site-config.js','curated.js','conversion.js','analytics.js','contact.js']);
  assert(scriptTags.every(m=>m[0].includes('defer')));
  assert(!html.includes('assets/')&&!html.includes('http://127.0.0.1')&&!html.includes('/workspace/'));
  assert(!/<script[^>]+src="https?:/.test(html));
  for(const s of sections)assert(html.includes(`href="${s.page}"`)&&html.includes(`data-ru="${s.ru}"`),page+' section links');
  for(const a of html.matchAll(/<img [^>]+>/g))assert(a[0].includes('alt=')&&a[0].includes('width=')&&a[0].includes('height='),page+' alt/dimensions');
  for(const a of html.matchAll(/<video [^>]+>/g))assert(a[0].includes('controls')&&a[0].includes('poster=')&&a[0].includes('playsinline')&&a[0].includes('preload="none"'),page+' video fallback');
}
for(const page of pages)assert(urls.has(page),'Page not reachable: '+page);
for(const css of text('css/editorial.css').matchAll(/url\("\.\.\/([^"]+)"\)/g))required(css[1]);
assert(text('css/editorial.css').includes('prefers-reduced-motion'));
for(const script of fs.readdirSync(file('js')).filter(p=>p.endsWith('.js')))new vm.Script(text('js/'+script));
for(const [folder,stem] of models){
const modelEnv={window:{}};vm.runInNewContext(text('js/'+stem+'-offline.js'),modelEnv);
const model=fs.readFileSync(file('media/'+folder+'/'+stem+'.glb'));
assert.equal(model.subarray(0,4).toString(),'glTF');assert.equal(model.readUInt32LE(4),2);
assert(model.equals(Buffer.from(modelEnv.window.EXHIBIT_GLB,'base64')),'Offline model differs from HTTP model.');
const json=JSON.parse(model.subarray(20,20+model.readUInt32LE(12)).toString());
assert.equal(json.meshes.length,1);assert(!json.buffers.some(b=>b.uri),'Embedded model must be self-contained.');
assert(json.meshes[0].primitives.every(p=>json.accessors[p.indices].componentType===5123 && p.attributes.TEXCOORD_0!==undefined));
}
for(const p of expectedAssets)required(p);
function walk(dir) {
  for(const leaf of fs.readdirSync(file(dir),{withFileTypes:true})){
    const p=dir+'/'+leaf.name;
    assert(!leaf.isSymbolicLink(),'Never publish a linked path: '+p);
    if(leaf.isDirectory()){walk(p);continue;}
    assert(leaf.isFile());
    if(!staging)assert(expectedAssets.has(p),'Unselected media in public package: '+p);
  }
}
walk('media');
for(const internal of ['assets','.agent','research','experiments','workflows','alignment-report.json','verification.json','viewport.html','behavior.html','travel.html','layout-check.html','scripts/__pycache__'])assert(!fs.existsSync(file(internal)),'Internal artifact in public tree: '+internal);
console.log(`${staging?'STAGING ONLY':'PASS'}: ${pages.length} bilingual pages, 2 redirects, ${sections.length} sections, ${items.length} works, ${films.length} films, all links, originals and references, language, offline models, controls and versioned resources.`);
