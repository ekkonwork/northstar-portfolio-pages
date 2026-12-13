/* Normalize the independent projects into the same gallery, viewer and film library.
 * In-progress previews may omit an entire new project, but never render a broken tile.
 */
import {campaigns} from './campaigns.mjs';

export const uid=(s,key)=>(s.key||s.folder)+'-'+key;
export const project=(s)=>s.key||s.folder;

export function registerCampaigns({topics,items,films,groups,references,required,exists,dimensions,partial}) {
  const ready=[];
  for(const s of campaigns){
    const base='media/'+s.folder+'/';
    const file=(stem,ext='webp',ru=false)=>base+stem+(ru?'-ru':'')+'.'+ext;
    const complete=[];
    function still([key,en,ru,noteEn,noteRu,reference,ratio=[4,5],translated=false],sourceOnly=false){
      const src=file(key),altSrc=translated?file(key,'webp',true):null;
      complete.push(src);if(altSrc)complete.push(altSrc);
      return ()=> {
        const [width,height]=dimensions(src,ratio);
        return {id:uid(s,key), section:s.id, project:s.key, key, src, ...(altSrc?{altSrc}:{}),width,height,
          en,ru,noteEn,noteRu,source:uid(s,reference||key),detail:s.detail,...(sourceOnly?{sourceOnly:true}:{})};
      };
    }
    const artwork=s.stills.map(row=>still(row));
    const ref=(s.references||[]).map(row=>still(row,true));
    const cuts=[...s.films];
    if(s.key==='vela'&&exists(file('construction','mp4'))&&exists(file('construction'))){
      cuts.push(['construction','Vela · The arch assembles','Vela · Сборка арки',[3,2],'construction']);
    }
    const motion=cuts.map(([key,en,ru,ratio,posterStem,translated=false])=>{
      const src=file(key,'mp4'),poster=file(posterStem);
      const altSrc=translated?file(key,'mp4',true):null;
      const altPoster=translated?file(key+'-ru-poster'):null;
      complete.push(src,poster);if(altSrc)complete.push(altSrc,altPoster);
      return ()=>{
        const [width,height]=dimensions(poster,ratio);
        return {id:uid(s,'film-'+key),section:s.id,project:s.key,src,poster,width,height,en,ru,
          item:uid(s,s.cover),detail:s.detail,...(translated?{altSrc,altPoster}:{}),...(s.sound?{sound:true}:{})};
      };
    });
    for(const f of s.files||[])complete.push(base+f);
    for(const p of s.proof||[])complete.push('evidence/'+p+'/verified.json');
    if(partial&&!complete.every(exists))continue;
    for(const f of complete)required(f);
    if(!topics.some(topic=>topic.id===s.id))throw Error('Missing category for '+s.key);
    ready.push(s);
    items.push(...artwork.map(make=>make()));
    references.push(...ref.map(make=>make()));
    films.push(...motion.map(make=>make()));
    groups[s.id].push(...s.groups.map(([[en,ru],keys])=>({en,ru,ids:keys.map(k=>uid(s,k)),project:s.key,detail:s.detail})));
  }
  return ready;
}

export function collections(topics,ready,films){
  // Match the static reading order, visible queue and automatic sequence exactly.
  const result=[];
  for(const s of topics){
    const projects=[s,...ready.filter(p=>p.id===s.id)];
    const order=projects.map(project);
    const entries=films.filter(f=>f.section===s.id).sort((a,b)=>order.indexOf(a.project)-order.indexOf(b.project));
    result.push(...entries);
  }
  if(result.length!==films.length)throw Error('Unrouted film in catalogue.');
  films.splice(0,films.length,...result);
}

export function verifyRegistration({topics,ready,items,films,references,groups}){
  const all=[...items,...references,...films];
  if(new Set(all.map(x=>x.id)).size!==all.length)throw Error('Duplicate work identifier.');
  for(const entry of all){
    if(!/^[a-z0-9-]+$/.test(entry.id))throw Error('Malformed public ID: '+entry.id);
    if(entry.source&&!items.concat(references).some(i=>i.id===entry.source&&i.section===entry.section))
      throw Error('Missing source: '+entry.id);
    if(!entry.en||!entry.ru||!entry.project)throw Error('Missing bilingual data: '+entry.id);
  }
  for(const s of topics){
    const groupIds=groups[s.id].flatMap(g=>g.ids);
    if(new Set(groupIds).size!==groupIds.length||!items.filter(i=>i.section===s.id).every(i=>groupIds.includes(i.id)))
      throw Error('Gallery groups must contain every selected work once: '+s.id);
  }
  for(const p of ready){
    if(!items.some(i=>i.id===uid(p,p.cover))||!films.some(f=>f.project===p.key))
      throw Error('Incomplete campaign cover or film: '+p.key);
  }
}
