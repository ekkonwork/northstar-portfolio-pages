/* Independent briefs. Keep the visual decisions with the relevant deliverable;
 * the evidence page carries hashes, measurements and replay instructions.
 */
export function buildCampaignCases({ready,topics,tr,tag,label,link,contact,page,printCase,I,F,print,compare,video,filmLink,orbit,bookmarks,lab,sequenceSection}){
  const [watch,fashion,food,chair]=topics;
  function choices(title,options,selected=options[0][0]){
    return `<div class="variant-choices js-only" data-group role="group" ${label(...title)}>
      ${options.map(([key,en,ru])=>`<button type="button" aria-pressed="${key===selected}" data-pick="${key}">${tr(en,ru)}</button>`).join('')}
    </div>`;
  }
  const panel=(name,body,cls='')=>`<div class="variant ${cls}" data-variant="${name}">${body}</div>`;
  const technical=(key,caption=['Inspect this ComfyUI edit','Разобрать правку в ComfyUI'])=>{
    if(!lab.some(x=>x.id===key))throw Error('Missing matching replay: '+key);
    return link('workflow.html#proof-'+key,caption);
  };
  const display=(s,key,caption=true)=>print(I(s,key),{caption});
  const clip=(s,key)=>F(s).find(f=>f.id.endsWith('-film-'+key));
  const deck=(heading,note,cta='')=>`<div class="project-note">
    <h2>${tr(heading)}</h2>
    <div><p>${tr(note)}</p>${cta?`<div class="project-links">${cta}</div>`:''}</div>
  </div>`;
  const ribbon=(s,key,copy='')=>`<section class="project-ribbon wrap">${copy}${display(s,key,false)}</section>`;
  const pageIntro=(s,chapter)=>{
    const exits=({
      orelle:[['#compare','Compare the tint','Сравнить оттенки'],['#placements','Three formats','Три формата']],
      pli:[['#compare','Review the clasp','Проверить застёжку'],['#color','Change the satin','Сравнить ткань']],
      vyra:[['#compare','Change the label','Сменить этикетку'],['#vyra-250','Explore in 3D','Рассмотреть в 3D']],
      vela:[['#catalog','Browse finishes','Выбрать отделку'],['#vela-02','Explore in 3D','Рассмотреть в 3D']],
      rollout:[['#compare','Compare headlines','Сравнить заголовки'],['#formats','Formats & print','Форматы и печать']]
    })[s.key];
    const previous=`<div class="project-line">${link(chapter.page,chapter.short)}<span>${tr('Independent study','Авторский проект')}</span></div>`;
    const next=exits.map(([url,en,ru],n)=>link(url,[en,ru],n?'text-link':'button')).join('');
    return `<section class="project-top"><div class="wrap">${bookmarks(s,{entry:true,previous,next})}</div></section>`;
  };
  function row({id,tagline,head,text,media,controls='',links='',reverse=false,cls='',attrs=''}){
    return `<section ${id?`id="${id}"`:''} class="wrap project-row ${reverse?'project-inverse':''} ${cls}" ${attrs}>
      <div class="project-copy">${tag(tagline)}<h2>${tr(head)}</h2><p>${tr(text)}</p>
        ${controls}${links?`<div class="project-links">${links}</div>`:''}
      </div>
      <div class="project-media">${media}</div>
    </section>`;
  }

  function fragrance(s){
    const heroPair=`<section class="project-pair wrap">
      ${deck(['The signature oval','Фирменный овал'],
        ['Two interlocking rings tie the cap, label and carton together. Fine ribs on the glass pick up the copper light of the launch shot.','Два пересекающихся кольца объединяют колпачок, этикетку и коробку. В рёбрах стекла отражается медный свет рекламной сцены.'])}
      <div class="two-prints">${display(s,'hero')}${display(s,'macro')}</div>
    </section>`;
    const edit=row({id:'compare',tagline:['Revision · Liquid tint','Правка · Цвет парфюма'],head:['Keep the label clean.','Этикетка без оттенка.'],
      text:['For the second edition the liquid turns from amber to garnet. The same-camera Blender renders include the new reflections in the glass. In the ComfyUI version a separate matte protects the printed label and the set.','Во втором варианте цвет меняется с янтарного на гранатовый. В рендерах Blender с одного ракурса видны новые отражения в стекле. В версии ComfyUI отдельная маска защищает печать на этикетке и фон.'],
      media:compare(s),links:technical('orelle'),cls:'portrait-study'});
    const placements=[['banner','Banner · 16:9','Баннер · 16:9'],['social','Story · 9:16','Сторис · 9:16'],['marketplace','Shop · 1:1','Магазин · 1:1']];
    const channels=`<section class="placement-stage" id="placements" data-choices><div class="wrap">
      ${deck(['From store to launch.','От каталога к рекламе.'],
        ['A clean square makes the label easy to read. The campaign compositions make room for a headline on a vertical phone or a wide display.','В квадрате хорошо читается этикетка. В рекламных композициях оставлено место под заголовок и на экране телефона, и на широком баннере.'])}
      ${choices(['Placement','Носитель'],placements)}
      <div class="placement-frame">
        ${placements.map(([k])=>panel(k,display(s,k,false),'size-'+k)).join('')}
      </div>
    </div></section>`;
    const pack=row({tagline:['The launch set','Для запуска'],head:['From paper to glass.','Бумага и стекло.'],
      text:['A folding carton carries the same mark and palette as the bottle. A separate widescreen film moves the plinth and the metallic ribbons together.','На складной коробке повторяются знак и цвета флакона. В отдельном широкоформатном ролике вместе с подиумом движутся металлические ленты.'],
      media:display(s,'pack',false),links:filmLink(clip(s,'motion')),reverse:true,cls:'portrait-study'});
    const control=`<section class="project-pair wrap" data-choices>
      ${deck(['Check the whole bottle.','Флакон со всех сторон.'],['The angle sheet lets a producer check the silhouette and cap. The second sheet isolates the rendering passes for post-production.','На листе ракурсов продюсер может проверить силуэт и колпачок. На втором листе отдельно показаны технические слои для постобработки.'])}
      ${choices(['Reference sheet','Лист для проверки'],[['angles','Angles','Ракурсы'],['passes','Render passes','Слои рендера']])}
      ${panel('angles',display(s,'angles',false))}${panel('passes',display(s,'passes',false))}
    </section>`;
    return heroPair+edit+channels+pack+control;
  }

  function pleats(s){
    const inputs=`<section class="project-pair garment-set wrap">
      ${deck(['Follow the gold edge.','По золотистой кромке.'],
        ['Compare the dress on its own and on an ivory mannequin. At the waist the pleats meet a fitted sash; at the hem a double line traces the swing.','Сравните платье отдельно и на светлом манекене. На талии складки собраны поясом, внизу их движение подчёркивает двойная полоса.'])}
      <div class="two-prints">${display(s,'source')}${display(s,'fit')}</div>
    </section>`;
    const edit=row({id:'compare',tagline:['01 · Hardware revision','01 · Фурнитура'],head:['Add the clasp.','Добавить застёжку.'],
      text:['A pair of gilt ovals and a smoky stone sit on the pleated sash. The shadow below the clasp matters as much as the metal: the edit matte includes both.','Золотистые овалы и тёмный камень ложатся на драпированный пояс. Тень под застёжкой так же важна, как сам металл, поэтому в маску входят и фурнитура, и тень.'],
      media:compare({...s,split:25}),links:technical('pli-clasp',['Check the shadow mask','Проверить маску тени']),cls:'portrait-study'});
    const color=row({id:'color',tagline:['02 · Fabric color','02 · Цвет ткани'],head:['Cobalt to amber.','От синего к янтарному.'],
      text:['A second Blender render changes the satin. The clasp, piping and double hem are held outside the fabric edit in the ComfyUI composite.','Во втором рендере Blender меняется цвет атласа. В композите ComfyUI за пределами правки остаются застёжка, кант и двойная отделка подола.'],
      media:compare({...s,base:'fit',pair:'amber',labels:[['Cobalt','Кобальт'],['Amber','Янтарь']]}),links:technical('pli')+(sequenceSection?link('#motion-study',['Check 24 poses','Проверить 24 позы']):''),reverse:true,cls:'portrait-study'});
    const stages=[['fit','Rendered look','Рендер'],['mask','Fabric matte','Маска ткани'],['depth','Depth','Глубина']];
    const controls=row({id:'passes',tagline:['03 · Scene inputs','03 · Данные сцены'],head:['What stays fixed?','Что остаётся на месте?'],
      text:['White selects the dyed satin, not every piece of the dress. Switch to depth for the whole dressed figure: nearer surfaces are lighter. Both maps come directly from the 3D scene.','Белый выделяет окрашенный атлас, а не все детали платья. На карте глубины показана фигура целиком, ближние поверхности светлее. Обе карты получены из 3D-сцены.'],
      controls:choices(['View a render pass','Выбрать слой'],stages),media:stages.map(([k])=>panel(k,display(s,k,false))).join(''),attrs:'data-choices',cls:'portrait-study'});
    return inputs+edit+color+controls+(sequenceSection?.()||'');
  }

  function botanical(s){
    const set=ribbon(s,'duo',deck(['Two flavors. One silhouette.','Два вкуса, один силуэт.'],
      ['Black cherry with hibiscus and white peach with jasmine share a 250 ml can. The artwork and palette change, but the wordmark reads at the same scale.','Тёмная вишня с гибискусом и белый персик с жасмином. На банке 250 мл меняются рисунок и палитра, а масштаб логотипа остаётся прежним.']));
    const labelPair=row({id:'compare',tagline:['Packaging review','Проверка упаковки'],head:['Look past the label.','Посмотрите на ободок.'],
      text:['The camera and can stay put. A new printed sleeve changes the reflected color in the aluminum and water droplets. Compare the rim, not just the graphics.','Камера и банка остаются на месте. Новая этикетка меняет цвет отражений на алюминии и каплях воды. Сравните не только графику, но и ободок.'],
      media:compare(s),links:technical('vyra-sleeve',['Compare a label-only edit','Сравнить правку только этикетки']),cls:'portrait-study'});
    const editions=[['cherry','Black cherry','Тёмная вишня'],['peach','White peach','Белый персик']];
    const layers=[['master','Campaign still','Рекламный кадр'],['base','Empty set','Фон'],['matte','Can matte','Маска банки']];
    const sets=`<div class="botanical-sets">${row({id:'sets',attrs:'data-choices',cls:'portrait-study',
      tagline:['ComfyUI · Two assemblies','ComfyUI · Две сборки'],head:['Match the botanicals.','Каждому вкусу свой фон.'],
      text:['Two sets, two isolated cans and the same silhouette. The ComfyUI graph places each product on its own background without regenerating the label. Switch flavors or inspect a layer.','Две сцены, две банки и один силуэт. Граф ComfyUI помещает каждый продукт на свой фон без перерисовки этикетки. Выберите вкус и посмотрите слои.'],
      controls:choices(['Flavor','Вкус'],editions)+choices(['Layer','Слой'],layers),
      links:editions.map(([k,en,ru])=>technical('vyra-'+k,[en+' · API',ru+' · API'])).join(''),
      media:editions.map(([k,en,ru])=>layers.map(([layer,el,rl])=>{
        const src='evidence/vyra-'+k+'/'+layer+'.png';
        return panel(k+':'+layer,`<figure><a class="print-link" data-no-campaign href="${src}"><img width="1280" height="1600" loading="lazy" decoding="async" src="${src}" alt="${en} · ${el}" data-alt-en="${en} · ${el}" data-alt-ru="${ru} · ${rl}"></a><figcaption>${tr(en+' · '+el,ru+' · '+rl)} <span>1280 × 1600</span></figcaption></figure>`);
      }).join('')).join('')})}</div>`;
    const macro=row({tagline:['Motion detail','Деталь ролика'],head:['Catch the opening.','В момент открытия.'],
      text:['The pull tab moves on its own pivot. The scored panel folds in and individually timed droplets lift from the rim. The macro still makes the final position easy to inspect.','Язычок поворачивается на креплении. Панель вдавливается внутрь, от кромки разлетаются отдельные капли. На макрокадре можно проверить конечное положение.'],
      links:link('#cut-vyra',['Back to the animation','К анимации']),media:display(s,'detail',false),cls:'portrait-study',reverse:true});
    return set+labelPair+orbit(s)+sets+macro;
  }

  function lighting(s){
    const finishes=[['chalk','Chalk','Светлая'],['ink','Ink','Тёмная']];
    const angles=[['three','¾','¾'],['front','Front','Спереди'],['side','Side','Сбоку'],['rear','Back','Сзади']];
    const matrix=row({id:'catalog',tagline:['Catalogue · 2 × 4','Каталог · 2 × 4'],head:['Check every side.','Проверьте все стороны.'],
      text:['Chalk travertine and brass, or dark stone and copper. Switch finishes without losing the angle. Each of the eight views is a separate studio render.','Светлый травертин с латунью или тёмный камень с медью. Меняйте отделку, не меняя ракурс. Все восемь видов отрендерены отдельно в студийной сцене.'],
      controls:choices(['Finish','Отделка'],finishes)+choices(['Camera angle','Ракурс'],angles),
      media:finishes.map(([finish])=>angles.map(([angle])=>panel(finish+':'+angle,
        display(s,angle==='three'?finish:angle+(finish==='ink'?'-ink':'')))).join('')).join(''),
      links:filmLink(clip(s,'spin')),attrs:'data-choices',cls:'portrait-study'});
    const campaign=`<section class="project-pair wrap">
      ${deck(['The arch and the capsule.','Арка и капсула.'],
        ['A ribbed diffuser hangs inside a stone frame. In the campaign image the dial catches a sliver of copper light; the close-up shows the transition between materials.','В каменной раме подвешен рифлёный плафон. В рекламном кадре на ручке виден медный блик, в крупном плане можно рассмотреть стык материалов.'])}
      <div class="two-prints">${display(s,'hero')}${display(s,'detail')}</div>
    </section>`;
    const finishesEdit=row({id:'compare',tagline:['Revision · Product finish','Правка · Материалы'],head:['Hold the silhouette.','Тот же контур.'],
      text:['The outline and depth are identical across the two studio renders. The matte for the ComfyUI composite follows the whole fixture, down to the dial.','В студийных рендерах совпадают силуэт и карта глубины. Маска для сборки в ComfyUI повторяет контур всего светильника, включая регулятор.'],
      media:compare(s),reverse:true,cls:'portrait-study',
      links:technical('vela')+link('#passes',['View scene data','Посмотреть слои'])});
    const room=row({id:'light',tagline:['Interior · Light study','Интерьер · Свет'],head:['When daylight fades.','Когда сумерки сгущаются.'],
      text:['The room and camera stay fixed. As the daylight falls, the shade lights up and the pool of light on the table grows. The short film shows the change over time.','Комната и камера не меняются. Дневной свет меркнет, плафон загорается, пятно света на столе растёт. В ролике видно, как меняется освещение.'],
      media:compare({...s,base:'day',pair:'night',labels:[['Day','День'],['Dusk','Сумерки']]}),links:filmLink(clip(s,'dimmer'))});
    const passes=[['story','Vertical still','Вертикальный кадр'],['matte','Object matte','Маска'],['depth','Depth','Глубина']];
    const object=row({id:'passes',tagline:['Delivery · Vertical & controls','Материалы · Вертикаль и слои'],head:['Behind the light.','Как устроен свет.'],
      text:['The vertical still is its own composition. The object matte and depth map use the three-quarter catalogue view so the product can be isolated for a revision.','Для вертикального кадра собрана отдельная композиция. Маска и карта глубины относятся к каталожному ракурсу в три четверти: так предмет можно выделить для правок.'],
      controls:choices(['Deliverable','Материал'],passes),media:passes.map(([k])=>panel(k,display(s,k,false),'size-'+k)).join(''),
      links:clip(s,'construction')?filmLink(clip(s,'construction')):'',attrs:'data-choices',cls:'portrait-study',reverse:true});
    const together=ribbon(s,'pair',deck(['Arc meets Vela.','Arc и Vela.'],
      ['The walnut chair and stone lamp share a room. Both designs have their own interactive model to check from other angles.','Кресло из ореха и каменная лампа в одном интерьере. Оба предмета можно рассмотреть с других сторон в интерактивных моделях.'],
      link(chair.detail,['Open the chair study','К проекту кресла'])));
    return matrix+campaign+finishesEdit+orbit(s)+room+object+together;
  }

  function campaign(s){
    const ab=row({id:'compare',tagline:['Editorial test · A / B','Редакторская проба · А / Б'],head:['Lead with time or savings?','Время или выгода?'],
      text:['“Tart o’clock” or “Save €1”: a €6.50 tart and a €4 latte cost €9.50 together. Only the headline changes. No ad performance was measured.','«Время тарта» или «Экономия 1 €»: тарт за 6,50 € и латте за 4 € вместе стоят 9,50 €. Меняется только заголовок. Эффективность рекламы не измеряли.'],
      controls:`<div class="js-only copy-positions" role="group" ${label('Headline preview','Показать вариант')}>
        <button type="button" data-headline="100" aria-pressed="true">${tr('A · Time','А · Время')}</button>
        <button type="button" data-headline="50" aria-pressed="false">${tr('Split','Сравнить')}</button>
        <button type="button" data-headline="0" aria-pressed="false">${tr('B · Save €1','Б · Выгода')}</button>
      </div>
      <button type="button" class="js-only headline-toggle" data-guide aria-pressed="false">${tr('Show editable area','Показать область правки')}</button>
      <details class="copy-check"><summary>${tr('What stayed the same?','Что осталось без изменений?')}</summary>
        <p>${tr('The grid reserves 1,296 × 272 pixels for the headline. In both language editions, all 2,239,488 pixels outside that area match exactly between A and B. This was checked on the original 1,440 × 1,800 PNGs, not the compressed web previews.','В сетке под заголовок отведено 1296 × 272 пикселя. В каждой языковой версии все 2 239 488 пикселей вне этой области одинаковы у вариантов А и Б. Сравнивались исходные PNG размером 1440 × 1800, а не сжатые превью.')}</p>
      </details>`,
      media:compare({...s,split:100}),attrs:'data-guide-region',cls:'portrait-study headline-review'});
    const carousel=`<section class="project-pair wrap" data-choices>
      ${deck(['A three-part story.','Три кадра, одна история.'],
        ['Start with the offer. Show the toasted peaks and lemon curd next, then close on the rosetta and the order line. Switch the site language to see the other edition.','Сначала предложение, затем подрумяненная меренга и лимонный крем, в финале розетта и призыв заказать пару. Смените язык сайта, чтобы увидеть вторую версию.'])}
      ${choices(['Opening headline','Первый заголовок'],[['a','A · Time','А · Время'],['b','B · Save €1','Б · Выгода']])}
      <div class="three-prints"><div>${panel('a',display(s,'feed'))}${panel('b',display(s,'feed-alternative'))}</div>${display(s,'feed-2')}${display(s,'feed-3')}</div>
    </section>`;
    const formats=[['feed','Feed · 4:5','Лента · 4:5'],['story','Story · 9:16','Сторис · 9:16'],['sign','Board · 16:9','Экран · 16:9'],['editorial','Poster · A3','Плакат · А3']];
    const proof=`<section class="placement-stage rollout-formats" id="formats" data-choices><div class="wrap">
      ${deck(['New space, new layout.','Новый формат, новая вёрстка.'],
        ['Compare the image before the lettering with the final layout. The text area on the vertical version is a guide for this concept, not a platform requirement.','Сравните изображение до добавления текста и готовый макет. Границы для текста в вертикальной версии выбраны для этого проекта, это не правило площадки.'])}
      ${choices(['Campaign format','Формат'],formats)}
      <div class="placement-frame">${formats.map(([k])=>{
        const isStory=k==='story';
        const comp=compare({...s,base:k+'-base',pair:k,labels:[['Image','Основа'],['Layout','Макет']],split:31});
        const show=isStory?`<div class="story-guide" data-guide-region>
          <div class="guide-visual">${comp}</div>
          <button type="button" class="js-only" data-guide aria-pressed="false">${tr('Text area','Зона текста')} · 6–94% / 14–65%</button>
        </div>`:comp;
        return panel(k,show,'size-'+k);
      }).join('')}</div>
    </div></section>`;
    const poster=row({id:'poster',tagline:['A3 · 297 × 420 mm','А3 · 297 × 420 мм'],head:['From screen to café.','С экрана в кафе.'],
      text:['The tart, latte and €9.50 pairing match the café menu. Each language edition has its own PDF. Look for the lemon-cup mark on the menu and the pocket tasting guide, too.','Цены на тарт, латте и пару за 9,50 € сверены с меню кафе. Для каждого языка подготовлен отдельный PDF. Знак в форме лимона-чашки повторяется в меню и карманном буклете.'],
      controls:`<div class="actions pdf-row">${['en','ru'].map(lang=>`<a class="button" download data-no-campaign href="media/rollout/editorial${lang==='ru'?'-ru':''}.pdf">${tr('Poster','Плакат')} · PDF ${lang.toUpperCase()}</a>`).join('')}</div>`,
      media:display(s,'editorial',false),links:link(printCase,['Menu & tasting guide','Меню и буклет']),cls:'portrait-study',reverse:true});
    return ab+carousel+proof+poster;
  }

  const chapters={orelle:fragrance,pli:pleats,vyra:botanical,vela:lighting,rollout:campaign};
  const pitch={
    orelle:[['A new beauty launch?','Запускаете аромат?'],['Send a clear label file, a front view and a photograph that shows how light passes through the glass.','Пришлите этикетку, вид флакона спереди и фотографию, где видно, как свет проходит через стекло.']],
    pli:[['A collection in motion?','Коллекция в движении?'],['Send front and back views, a trim close-up and a short movement reference. Tell me which items must stay identical across colorways.','Пришлите вид спереди и сзади, деталь отделки и короткий пример движения. Отметьте, что должно совпадать во всех расцветках.']],
    vyra:[['Another flavor?','Новый вкус?'],['Start with the label artwork, can dimensions and one launch format. I can plan a matching product view and an action shot around it.','Начнём с макета этикетки, размеров банки и одного рекламного формата. Под него можно спланировать предметный кадр и сцену в движении.']],
    vela:[['A new finish?','Новая отделка?'],['Send a drawing, material samples and the required angles. We can start with one product and one agreed camera before expanding the catalogue.','Пришлите чертёж, образцы материалов и список ракурсов. Перед расширением каталога можно начать с одного предмета и согласовать камеру.']],
    rollout:[['A new café special?','Новое предложение кафе?'],['Send the menu item, final price and the first place the offer will run. We can approve one layout before adapting it for other displays and print.','Пришлите позицию меню, итоговую цену и первый формат. Согласуем макет до адаптации на другие экраны и в печать.']]
  };
  for(const s of ready){
    const chapter=topics.find(t=>t.id===s.id);
    const [question,input]=pitch[s.key];
    const end=`<section class="project-close"><div class="wrap">
      ${deck(question,input,contact('case',I(s),['Discuss a pilot','Обсудить пилот'])+link('process.html',['Production process','Процесс работы']))}
    </div></section><nav class="wrap next-study" ${label('Explore related work','Другие работы')}>
      ${link(chapter.page,chapter.name)}${link(chapter.detail,chapter.work)}${link('campaigns.html',['All projects','Все проекты'])}
    </nav>`;
    page({route:s.detail,title:[s.title[0]+' · '+s.label[0],s.title[1]+' · '+s.label[1]],desc:s.line[0],
      kind:'campaign',hero:I(s),extra:`data-direction="${chapter.folder}" data-project="${s.key}"`,
      body:pageIntro(s,chapter)+chapters[s.key](s)+end});
  }
}
