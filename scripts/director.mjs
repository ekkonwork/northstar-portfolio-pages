/* One creative route through the actual cases. Do not count language editions as separate films. */
import {collectionUI} from './selection.mjs';
export function buildDirector({tr,lines,tag,esc,label,link,contact,page,topics,ready,printCase,I,F,image,filmLink,quickReel,actionFilm,models,play}) {
  const [watch,fashion,food,chair]=topics;
  const find=name=>ready.find(s=>s.key===name);
  const smell=find('orelle'),dress=find('pli'),drink=find('vyra'),light=find('vela'),cafe=find('rollout');
  const catalogue=[
    smell,
    dress,
    {topic:watch,title:watch.work,key:'meridian',medium:['Accessories','Аксессуары'],
      line:['A dial in two lighting setups, macro studies and a 3D watch to turn by hand.','Циферблат при двух вариантах света, макросъёмка и 3D-модель, которую можно вращать.'],intent:['catalog','motion','spatial']},
    drink,light,
    {topic:fashion,title:fashion.work,key:'air',medium:['Fashion · Detail','Одежда · Детали'],
      line:['A quilted gilet on a moving form and a tightly controlled zip revision.','Стёганый жилет на подвижном манекене и точечная правка бегунка.'],intent:['catalog','motion','control']},
    {topic:food,title:food.work,key:'lunetta',medium:['Food · Stills','Еда · Предметные кадры'],
      line:['A café pairing with a matched before and after for the meringue.','Пара для меню кафе и сравнение меренги до и после обжига.'],intent:['catalog','campaign','motion','control']},
    cafe,
    {topic:food,title:['Lunetta · Print','Lunetta · Печать'],key:'print',visual:'collection',detail:printCase,medium:['Café · Printed matter','Кафе · Полиграфия'],
      line:['A bilingual menu and a folded tasting guide, with the print files to inspect.','Двуязычное меню и складной буклет с файлами для печати.'],intent:['campaign','print']},
    {topic:chair,title:chair.work,key:'arc',medium:['Furniture · Interiors','Мебель · Интерьеры'],visual:'apartment',
      line:['One walnut chair in a studio, a gallery and a reading room. The 3D model shows the other side.','Кресло из ореха в студии, галерее и уголке для чтения. 3D-модель можно посмотреть с любого ракурса.'],intent:['catalog','campaign','motion','spatial']}
  ].filter(Boolean);
  const filters=[
    ['all','All projects','Все проекты'],['catalog','E-commerce','Каталог'],['campaign','Campaigns','Реклама'],
    ['motion','Motion','Ролики'],['spatial','Interactive 3D','3D-модели'],['print','Print','Печать'],['control','ComfyUI','ComfyUI']
  ];
  const ui=collectionUI({catalogue,tr,lines,tag,label,link,play});
  const entries=[];
  const card=(item,n)=>{
    const topic=item.topic||item,route=item.detail||topic.detail,art=I(topic,item.visual||topic.cover);
    const film=item.intent.includes('motion')?(topic===fashion?F(topic)[0]:actionFilm(topic)):null;
    if(models[topic.folder]&&!item.intent.includes('spatial'))item.intent.push('spatial');
    const spatial=models[topic.folder];
    const objects={
      meridian:['Watch in 3D','Часы в 3D'],air:['Zip pull in 3D','Бегунок в 3D'],arc:['Chair in 3D','Кресло в 3D'],
      vela:['Lamp in 3D','Лампа в 3D'],vyra:['Can in 3D','Банка в 3D']
    };
    const modelJump=spatial?`<a class="brief-spatial" href="${route}?model=1#${spatial[1]}">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5"/>
      </svg>${tr(objects[item.key])}</a>`:'';
    entries.push({id:item.key,image:art.id,film:film?.id||null,route,en:item.title[0],ru:item.title[1]});
    const cls=art.height>art.width?'vert':'horiz';
    return `<article class="brief-card ${cls}" data-set-id="${item.key}" data-intent="${item.intent.join(' ')}">
      <div class="brief-art"><a class="brief-visual" href="${route}" ${label('Open: '+item.title[0],'Открыть: '+item.title[1])}>${image(art)}</a>${modelJump}</div>
      <div class="brief-card-text">
        <p class="eyebrow"><span data-project-position>${String(n+1).padStart(2,'0')}</span> &nbsp; / &nbsp; ${tr(item.medium)}</p>
        <h2>${link(route,item.title,'entry-name')}</h2>
        <p>${tr(item.line)}</p>
        <div class="brief-card-actions">${link(route,['View project','Смотреть кейс'])}${film?filmLink(film):''}${ui.pin(item)}</div>
      </div>
    </article>`;
  };
  const hero=smell?I(smell,'banner'):I(watch,'hero');
  const top=`<section class="director-hero ${smell?'ribbon':'timepiece'}">
      <div class="director-backdrop">${image(hero,{eager:true})}</div>
      <div class="director-type wrap">
        ${tag('Creative portfolio · Independent work','Портфолио · Авторские проекты')}
        <h1 class="display">${lines([['From shelf','to screen.'],['От витрины','до экрана.']])}</h1>
        <p>${tr('Choose a brief, then see the decisions behind the final frame.','Выберите задачу и посмотрите, как устроена работа над кадром.')}</p>
        <div class="actions">${link('#studies',['Choose a project','Выбрать проект'],'button')}${quickReel()}</div>
      </div>
    </section>`;
  const body=ui.head+top+`<section class="director-lead wrap" id="studies">
      <div>${tag('For art directors and brand teams','Арт-директорам и брендам')}
        <h2>${tr('What do you need made?','Какая у вас задача?')}</h2>${ui.intro}</div>
      <div><p>${tr('Start with the deliverable: a clear shop image, a launch film, a poster or an interactive product. The examples below are self-initiated concepts with new Blender artwork.','Начните с результата: карточки товара, ролика к запуску, плаката или интерактивной модели. Ниже авторские концепции с новой графикой из Blender.')}</p>
      ${link('workflow.html',['Looking for the ComfyUI graphs?','Нужны графы ComfyUI?'])}</div>
    </section>
    <div class="brief-filter-bar js-only"><div class="wrap">
      <div class="brief-filters" role="group" ${label('Filter projects','Фильтр по задачам')}>
        ${filters.map(([id,en,ru])=>`<button type="button" aria-pressed="${id==='all'}" data-intent-filter="${id}">${tr(en,ru)}</button>`).join('')}
      </div>
      <output aria-live="polite" data-intent-count>${catalogue.length} / ${catalogue.length}</output>
    </div>${ui.tray}</div>
    <section class="brief-wall wrap" id="selection" ${label('All creative cases','Все проекты')}>${catalogue.map(card).join('\n')}</section>
    <aside class="director-close"><div class="wrap">
      <div>${tag('A small paid pilot','Небольшой платный пилот')}<h2>${tr('Start with one product.','Начнём с одного товара.')}</h2></div>
      <div><p>${tr('Send a reference and the intended placement. We can agree on one art direction, two or three final stills and one revision. Films and print are separate scopes.','Пришлите референс и укажите площадку. Для пилота согласуем одно направление, два или три финальных кадра и одну правку. Ролики и печать оценим отдельно.')}</p>
      <div class="actions">${contact('category',null,['Send a brief','Отправить бриф'])}${link('process.html',['How it works','Как проходит работа'])}</div></div>
    </div></aside>`;
  page({route:'campaigns.html',kind:'director',hero,theme:'#280d16',
    title:['Creative portfolio · Campaigns & studies','Портфолио · Кампании и проекты'],
    desc:'A creative index of product and fashion work, ads, food, interiors, campaigns, motion, print and interactive 3D.',body});
  return entries;
}
