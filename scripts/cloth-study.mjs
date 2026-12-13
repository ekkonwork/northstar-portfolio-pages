/* This is a synchronized review of sampled, measured composites.
 * It never substitutes for the native Blender motion film on this page.
 */
import fs from 'node:fs';
import {createHash} from 'node:crypto';

export function clothStudy({file,exists,tr,tag,esc,label,link,partial}){
  const dir='sequence/pli/';
  const archives=['replay-pli-motion-1.zip','replay-pli-motion-2.zip'];
  const assets=['README.md','graph-api.json','verified.json','clasp-points.json','base.png','result.png','matte.png','depth.png',...archives];
  if(partial&&!assets.every(k=>exists(dir+k)))return null;
  const raw=name=>fs.readFileSync(file(dir+name));
  const read=name=>JSON.parse(raw(name));
  const claim=read('verified.json'),markers=read('clasp-points.json').points;
  if(claim.case!=='pli-motion'||claim.replays<3||claim.protected_changed!==0||!claim.repeatable_rgb||claim.has_cache_hits||
    claim.frames.length!==24||claim.clasp_checks!==24||claim.columns!==6||claim.native_frames!==120||
    claim.graph_sha256!==createHash('sha256').update(raw('graph-api.json')).digest('hex'))
    throw Error('Cloth sequence needs a validated replay.');
  const frames=claim.frames.map((f,i)=>{
    const anchor=markers[i];
    if(f.frame!==1+i*5||f.protected_changed||f.replacement_errors||f.edge_peak_8bit>1.00001||!f.clasp_held||
      f.frame!==anchor.frame||f.stone_px.join()!==anchor.stone_px.join())throw Error('Cloth frame mismatch at '+i);
    return [f.frame,...f.stone_px,f.protected,f.changed];
  });
  const size=archives.map(name=>(fs.statSync(file(dir+name)).size/1e6).toFixed(1));
  const variants=[['base','Cobalt','Кобальт'],['matte','Satin matte','Маска атласа'],['depth','Depth map','Глубина']];
  const tile=([key,en,ru])=>`<figure class="cloth-cell" data-plate="${key}" ${['base','result'].includes(key)?'':'hidden'}>
    <div class="cloth-window">
      <img width="1620" height="1920" loading="lazy" decoding="async" alt="${en}" data-alt-en="${en}" data-alt-ru="${ru}" src="${dir+key}.png">
      <i aria-hidden="true"></i>
    </div>
    <figcaption>${tr(en,ru)}</figcaption>
  </figure>`;
  const release=`<div class="project-links">
    <a class="button" download data-no-campaign href="${dir+archives[0]}">${tr('1. Graph + cobalt','1. Граф и кобальт')} · ZIP ${size[0]} MB</a>
    <a class="button" download data-no-campaign href="${dir+archives[1]}">${tr('2. Amber','2. Янтарь')} · ZIP ${size[1]} MB</a>
    <a class="text-link" download data-no-campaign href="canvas/pli-motion.json">${tr('Canvas JSON','JSON холста')}</a>
    <a class="text-link" download data-no-campaign href="${dir}graph-api.json">API JSON</a>
    <a class="text-link" download data-no-campaign href="${dir}verified.json">${tr('Frame checks','Проверка по кадрам')}</a>
    <a class="text-link" download data-no-campaign href="${dir}README.md">${tr('Read instructions','Инструкция')}</a>
  </div>`;
  const section=()=>`<section class="cloth-study" id="motion-study" data-sampling="${esc(JSON.stringify(frames))}">
    <div class="wrap">
      <div class="project-note">
        <div>${tag('ComfyUI · Batch check','ComfyUI · Пакетная проверка')}
          <h2>${tr('Does the clasp move with the dress?','Застёжка движется вместе с платьем?')}</h2>
        </div>
        <div><p>${tr('Both colors were rendered in Blender. For every fifth pose the graph replaces just the satin, leaving the belt hardware untouched. Move through the 24 samples or check a pose in the full 120-frame film.','Обе расцветки отрендерены в Blender. Для каждой пятой позы граф заменяет атлас, сохраняя фурнитуру на поясе. Проверьте 24 образца или откройте нужную позу в полном ролике из 120 кадров.')}</p>
          <p>${tr('The ring marks a 3D point projected from the clasp stone, not an AI detector. Depth is a reference layer.','Кольцо отмечает проекцию точки на камне застёжки, рассчитанную в 3D. Здесь нет детектора. Карта глубины показана для сверки.')}</p></div>
      </div>
      <div class="cloth-console js-only">
        <div class="cloth-wall">
          ${variants.map(tile).join('')}${tile(['result','Amber composite','Янтарный композит'])}
        </div>
        <div class="cloth-desk">
          <div class="cloth-reference" role="group" ${label('Compare with','Сравнить с')}>
            ${variants.map(([k,en,ru],n)=>`<button type="button" aria-pressed="${n===0}" data-plate-choice="${k}">${tr(en,ru)}</button>`).join('')}
          </div>
          <button type="button" data-probe aria-pressed="true"><i></i>${tr('Mark clasp','Показать застёжку')}</button>
          <div class="cloth-readout"><span>${tr('Film frame','Кадр ролика')}</span><output data-frame-readout>001 / 120</output></div>
          <div class="cloth-timeline">
            <button type="button" data-sample-step="-1" ${label('Previous sample','Предыдущий образец')}>‹</button>
            <input type="range" min="0" max="23" value="0" step="1" ${label('Study sample','Образец для проверки')}>
            <button type="button" data-sample-step="1" ${label('Next sample','Следующий образец')}>›</button>
          </div>
          <dl class="cloth-ledger">
            <div><dt>${tr('Protected pixels','Пикселей вне маски')}</dt><dd data-held></dd></div>
            <div><dt>${tr('Outside changes','Изменений вне маски')}</dt><dd>0</dd></div>
            <div><dt>${tr('Edited pixels','Изменено в маске')}</dt><dd data-edited></dd></div>
            <div><dt>${tr('Clasp point · px','Точка на застёжке · пикс.')}</dt><dd data-anchor></dd></div>
          </dl>
          <a class="text-link" href="#cut-pli" data-jump-sample>${tr('Open this pose in the film','К этой позе в ролике')}</a>
        </div>
      </div>
      <div class="cloth-release">
        <p>${tr('The figures refer to 432 × 768 lossless samples, not the compressed video. All 24 protected areas matched the cobalt frames across three uncached ComfyUI runs.','Значения относятся к кадрам 432 × 768 без потерь, а не к сжатому видео. Во всех 24 образцах защищённые области совпали с исходными в трёх запусках ComfyUI без кэша.')}</p>
        <p>${tr('To replay the batch, extract both ZIPs to the same folder. The inputs merge under northstar-pli-motion/inputs.','Чтобы повторить проверку, распакуйте оба ZIP в одну папку. Все четыре файла должны оказаться в northstar-pli-motion/inputs.')}</p>
        ${release}
        <noscript><div class="project-links">${[...variants,['result','Composite','Композит']].map(([key,en,ru])=>link(dir+key+'.png',[en,ru])).join('')}</div></noscript>
      </div>
    </div></section>`;
  return {section,route:'case-pli.html#motion-study'};
}
