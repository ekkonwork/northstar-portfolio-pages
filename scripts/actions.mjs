/* Bookmarks are zero-based native Blender sequence indices. The counter shows one-based frames.
 * Each note describes an actual visible change, not the WebGL gallery or CSS transitions.
 */
import {project} from './registry.mjs';
export const shots={
  accessories:{
    file:'assembly',frames:60,fps:24,nick:['Meridian','Meridian'],
    feature:['Inside the watch','Часы по слоям'],
    notes:['The bezel, dial and case separate in space, then meet on the same axis. A study of the visible layers, not a diagram of the movement.','Безель, циферблат и корпус сходятся по одной оси. Это разбор видимых слоёв, а не схема часового механизма.'],
    beats:[[0,'Layers apart','Слои в разборе'],[30,'Dial drops','Циферблат опускается'],[59,'Bezel in place','Безель на месте']]
  },
  fashion:{
    file:'layers',frames:60,fps:24,nick:['Air / 04','Air / 04'],
    feature:['Inside the gilet','Как собран жилет'],
    notes:['The padded collar lifts away, the front panels open and the zip moves forward. Watch the parts rejoin before the final turn.','Объёмный воротник поднимается, полочки расходятся, молния выходит вперёд. Перед финальным поворотом детали снова сходятся.'],
    beats:[[0,'Closed','Жилет застёгнут'],[29,'Panels apart','Полочки врозь'],[59,'Reassembled','Сборка']]
  },
  food:{
    file:'kisses',frames:48,fps:24,nick:['Lunetta','Lunetta'],
    feature:['Toasting the peaks','Румяные пики'],
    notes:['A moving threshold in the Blender material browns the meringue ridges first. The piping keeps its shape while the light warms.','В материале Blender движется граница подрумянивания: сначала меняют цвет рёбра меренги. Свет теплеет, форма пиков остаётся прежней.'],
    beats:[[0,'White peaks','Белая меренга'],[24,'First color','Первая корочка'],[47,'Caramel tips','Карамельные края']]
  },
  furniture:{
    file:'assembly',frames:60,fps:24,nick:['Arc 01','Arc 01'],
    feature:['A seat takes shape','Сборка кресла'],
    notes:['The walnut rails draw together around the slats. The seat comes down first; the padded back follows.','Ореховые боковины сходятся вокруг реек. Сначала опускается сиденье, за ним мягкая спинка.'],
    beats:[[0,'Separate pieces','Отдельные детали'],[29,'Seat fixed','Сиденье на месте'],[59,'Back in place','Спинка на месте']]
  },
  orelle:{
    file:'vertical',frames:96,fps:24,nick:['Orelle','Orelle'],
    feature:['The cap lifts','Колпачок поднимается'],
    notes:['The fluted cap lifts and turns through 65°. Pause halfway to see the spray nozzle emerge.','Рифлёный колпачок поднимается и поворачивается на 65°. Остановите ролик в середине, когда появляется распылитель.'],
    beats:[[0,'Cap seated','Флакон закрыт'],[48,'Pump revealed','Виден распылитель'],[90,'Full lift','Верхняя точка']]
  },
  pli:{
    file:'motion',frames:120,fps:24,nick:['Pli / 02','Pli / 02'],
    feature:['The hem follows','Подол догоняет'],
    notes:['The waist leads the turn. Eighteen simulated pleats follow it, opening as the mannequin shifts its weight. The skirt uses Blender Cloth, not a size or fit prediction.','Поворот начинается с пояса. Восемнадцать складок раскрываются вслед за ним, когда манекен переносит вес. Юбка рассчитана в Blender Cloth. Это не прогноз посадки по размеру.'],
    beats:[[37,'Weight shift','Смена опоры'],[84,'Waist turn','Поворот пояса'],[91,'Hem follows','Подол догоняет'],[103,'Pleats open','Складки раскрыты']]
  },
  vyra:{
    file:'launch',frames:192,fps:24,nick:['Vyra','Vyra'],
    feature:['The first snap','Щелчок крышки'],
    notes:['The tab pivots up, the scored lid folds in and a crown of soda breaks into droplets. Each of the 183 droplets has its own timing in the 3D scene.','Язычок поднимается, крышка прогибается внутрь, всплеск распадается на капли. Для каждой из 183 капель в 3D-сцене задан свой момент вылета.'],
    beats:[[12,'Cold turn','Холодный блеск'],[48,'Tab closed','До открытия'],[68,'Tab lifts','Язычок вверх'],[79,'Airborne fizz','Брызги'],[119,'White peach','Белый персик'],[186,'Two flavors','Два вкуса']]
  },
  vela:{
    file:'story',frames:120,fps:24,nick:['Vela 02','Vela 02'],
    feature:['A turn of the dial','Поворот регулятора'],
    notes:['The knurled dial turns 125°. Follow the index mark in the close-up, then see the glow spread across the ribbed opal shade.','Рифлёная ручка поворачивается на 125°. Проследите за меткой крупным планом, а затем за светом на рёбрах матового плафона.'],
    beats:[[0,'Low · −53°','Минимум · −53°'],[14,'Turning · +8°','Поворот · +8°'],[29,'High · +72°','Максимум · +72°'],[119,'Full fixture','Общий план']]
  },
  rollout:{
    file:'break',frames:240,fps:30,nick:['Tart o’clock','Время тарта'],
    feature:['A spoon keeps time','Ложка вместо стрелки'],
    notes:['A golden spoon marks the seconds, the tart turns and the cup settles beside it. Four Blender scenes, type and an original score carry the café offer in eight seconds.','Золотистая ложка отсчитывает секунды, тарт поворачивается, рядом опускается кофейная пара. Восемь секунд, четыре сцены Blender, типографика и авторская музыка.'],
    beats:[[18,'Bean clock','Часы из зёрен'],[66,'Tart','Тарт'],[111,'Latte','Латте'],[176,'Pair · €9.50','Пара · 9,50 €']]
  }
};

export function motionComponents({tr,tag,link,label,video,F}) {
  const featured=s=>F(s).find(f=>f.id===project(s)+'-film-'+shots[project(s)]?.file)||F(s)[0];
  const bookmarks=(s,{entry=false,previous='',next=''}={})=>{
    const id=project(s),data=shots[id],f=featured(s);
    if(!data||!f||!f.id.endsWith('-film-'+data.file))return '';
    const tall=f.height>f.width;
    const {frames,fps,beats,feature,notes}=data;
    const length=frames/fps;
    const duration=new Intl.NumberFormat('en',{maximumFractionDigits:2}).format(length);
    const heading=entry?`<h1>${tr(s.title)}</h1>`:'';
    const name=entry?'h2':'h3';
    const sound=f.sound?['Music & effects','Музыка и эффекты']:['Silent','Без звука'];
    return `<article class="shot ${tall?'shot-tall':'shot-wide'}" data-shot="${id}" data-frames="${frames}" data-fps="${fps}" id="cut-${id}" style="--clip-r:${f.width/f.height}">
      <div class="shot-copy">
        ${previous}
        ${heading}
        <${name} class="shot-head">${tr(feature)}</${name}>
        <p>${tr(notes)}</p>
      </div>
      <figure class="shot-movie">
        ${video(f)}
        <figcaption><span>Blender · ${tr([duration+' s',duration.replace('.',',')+' с'])} · ${fps} fps</span><span>${tr(sound)}</span></figcaption>
      </figure>
      <div class="shot-control">
        <div class="shot-tools js-only">
          <div class="shot-tape">
            <button type="button" data-frame-step="-1" ${label('Previous frame','Предыдущий кадр')}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M2 2h2v12H2zm12 0v12L5 8z"/></svg></button>
            <input type="range" min="0" max="${frames-1}" step="1" value="0" ${label('Video frame','Кадр ролика')}>
            <button type="button" data-frame-step="1" ${label('Next frame','Следующий кадр')}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M12 2h2v12h-2zM2 2l9 6-9 6z"/></svg></button>
            <output aria-live="off">Poster</output>
          </div>
          <div class="shot-beats" role="group" ${label('Jump to a moment','Перейти к моменту')}>
            ${beats.map(([frame,en,ru])=>`<button type="button" data-cue="${frame}" aria-pressed="false"><span class="timecode">${tr([(frame/fps).toFixed(2)+' s',(frame/fps).toFixed(2).replace('.',',')+' с'])}</span>${tr(en,ru)}</button>`).join('')}
          </div>
        </div>
        <div class="shot-exits">${next}</div>
        <div class="shot-share js-only" data-frame-share hidden>
          <button type="button" class="frame-link" data-copy-frame>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M9 15l6-6m-2-3 2-2a4.95 4.95 0 117 7l-4 4c-2 2-4 2-6 1M11 18l-2 2a4.95 4.95 0 11-7-7l4-4c2-2 4-2 6-1"/></svg>
            ${tr('Copy frame link','Ссылка на кадр')}
          </button>
          <span data-copy-frame-state role="status" aria-live="polite"></span>
          <input readonly hidden type="url" autocomplete="off" spellcheck="false" ${label('Review link','Ссылка для просмотра')}>
        </div>
      </div>
    </article>`;
  };
  const studyShelf=projects=>{
    const order=['vyra','pli','orelle','vela','rollout','accessories','fashion','food','furniture'];
    const shotsIn=order.map(id=>projects.find(s=>project(s)===id)).filter(s=>s&&featured(s)?.id.endsWith('-film-'+shots[project(s)].file));
    if(!shotsIn.length)return '';
    return `<section class="motion-lab wrap" id="animation" data-choices data-moments>
      <div class="motion-picker">
        <h2>${tr('Frame by frame','По кадрам')}</h2>
        <div class="shot-tabs js-only" data-group role="group" ${label('Scene','Сцена')}>
          ${shotsIn.map((s,i)=>`<button type="button" data-pick="${project(s)}" aria-pressed="${i===0}" aria-controls="cut-${project(s)}">${tr(shots[project(s)].nick)}</button>`).join('')}
        </div>
      </div>
      ${shotsIn.map(s=>`<div data-variant="${project(s)}">${bookmarks(s,{previous:tag(s.key?s.title:s.work),next:link(s.detail,['View project','Смотреть кейс'])+link('#library',['Film library','Все ролики'])})}</div>`).join('')}
    </section>`;
  };
  return {featured,bookmarks,studyShelf};
}
