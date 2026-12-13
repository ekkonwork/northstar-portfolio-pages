/* This page is assembled from measured, model-free API replays, not sample statistics. */
import fs from 'node:fs';
import {sourcePaths} from './pack-render.mjs';
import {repository as git,revision} from './pack-index.mjs';
import {graphInspector} from './graph-inspector.mjs';
import {scopeMarkup} from './probe-points.mjs';
import {createHash} from 'node:crypto';

const projects=[
  {id:'air',name:'Air / 04',route:'case-fashion-images.html',section:'fashion',
   label:['Zip pull','Бегунок молнии'],
   note:['A short, dark pull becomes a brushed loop with an orange cord. The mask follows the new hardware rather than the whole gilet.','Короткий тёмный бегунок заменён петлёй с оранжевым шнуром. Маска повторяет контур фурнитуры, не затрагивая весь жилет.']},
  {id:'meringue',name:'Lunetta',route:'case-food-campaign.html',section:'food',
   label:['Toasted tips','Золотистая корочка'],
   note:['Two renders of the same tart. The meringue changes color; the plate, surrounding crumbs and stone surface are held outside the edit.','Два рендера одного тарта. Меренга меняет цвет, а тарелка, крошки и поверхность стола остаются за пределами правки.']},
  {id:'vela',name:'Vela 02',route:'case-vela.html',section:'furniture',
   label:['Stone finish','Отделка из камня'],
   note:['A matching view of the same lamp in two finishes. A separate object matte keeps the new finish inside the silhouette.','Светильник в двух вариантах отделки с одного ракурса. Маска удерживает обновлённый материал в границах силуэта.']},
  {id:'pli',name:'Pli / 02',route:'case-pli.html',section:'fashion',
   label:['Fabric color','Цвет ткани'],
   note:['The satin mask excludes the stitched gold trim, clasp, mannequin and studio. The fold pattern comes from the same geometry.','Маска атласа защищает золотистую отделку, застёжку, манекен и студийный фон. Геометрия складок одинакова в обоих вариантах.']},
  {id:'pli-clasp',name:'Pli · 02-B',route:'case-pli.html',section:'fashion',
   label:['Gilt clasp','Золотистая застёжка'],
   note:['A removable clasp is added to the pleated waistband. The expanded mask includes the local contact shadow so the new hardware sits against the fabric.','На драпированный пояс добавляется съёмная застёжка. Расширенная маска захватывает контактную тень, чтобы фурнитура естественно легла на ткань.']},
  {id:'orelle',name:'Orelle / 08',route:'case-orelle.html',section:'accessories',
   label:['Liquid tint','Цвет парфюма'],
   note:['Two versions of a fragrance bottle from one camera. A matte constrains the shift from amber to garnet without tinting the set.','Два варианта флакона при неизменном ракурсе. Маска ограничивает смену оттенка с янтарного на гранатовый, не затрагивая фон.']},
  {id:'vyra-sleeve',name:'Vyra · Label',route:'case-vyra.html',section:'food',
   label:['Print area only','Только этикетка'],
   note:['Two Blender cans were composited over one neutral set in ComfyUI. A tighter print mask admits the peach artwork without changing the metal or background. This differs from the physically relit studio views.','Две банки из Blender помещены на один нейтральный фон в ComfyUI. Узкая маска печати позволяет заменить рисунок на персиковый, не меняя металл и фон. Это отдельная проверка, а не физический пересчёт отражений.']},
  {id:'vyra-cherry',name:'Vyra · Cherry',route:'case-vyra.html',section:'food',
   label:['A new set','Сборка сцены'],
   note:['A clean set, a separate product layer and an aligned matte. The graph places the cherry can without redrawing the label.','Чистый фон, отдельный слой банки и точная маска. Граф совмещает их без перерисовки вишнёвой этикетки.']},
  {id:'vyra-peach',name:'Vyra · Peach',route:'case-vyra.html',section:'food',
   label:['A second SKU','Второй вкус'],
   note:['Repeat the same assembly with the peach can and a new background. The same export rules apply to both flavors.','Та же сборка с персиковой банкой на другом фоне. Для обоих вкусов действуют одинаковые правила экспорта.']}
];

export function labData(file,hasPage) {
  return projects.filter(p=>fs.existsSync(file('evidence/'+p.id+'/verified.json'))&&hasPage(p.route)).map(p=>{
    const dir='evidence/'+p.id+'/', bytes=name=>fs.readFileSync(file(dir+name));
    const measured=JSON.parse(bytes('verified.json'));
    const graph=bytes('graph-api.json');
    if(measured.case!==p.id || !measured.repeatable_rgb || measured.replays<3 || measured.has_cache_hits!==false ||
      measured.protected_changed!==0 || measured.replacement_errors!==0 || measured.node_count!==14 ||
      measured.graph_sha256!==createHash('sha256').update(graph).digest('hex'))
      throw Error('Replay not verified: '+p.id);
    for(const name of ['base.png','matte.png','master.png','review.png','preview.png','README.md'])bytes(name);
    const zip='replay-'+p.id+'.zip',size=bytes(zip).length;
    return {...p,dir,zip,mb:(size/1e6).toFixed(1),measured,graph:graph.toString('utf8')};
  });
}

export function buildLab({lab,sequence,tr,tag,lines,label,esc,link,contact,page,hero}){
  if(!lab.length)return;
  const n=(v)=>tr(v.toLocaleString('en-US'),v.toLocaleString('ru-RU'));
  const fig=(x,asset,alt,eager=false)=>{
    const {dir,measured:m}=x;
    const [w,h]=m.outputs[asset]?.dimensions||[m.width,m.height];
    return `<img src="${dir+asset}.png" width="${w}" height="${h}" alt="${esc(alt[0])}" data-alt-en="${esc(alt[0])}" data-alt-ru="${esc(alt[1])}" ${eager?'fetchpriority="high"':'loading="lazy" decoding="async"'}>`;
  };
  const study=x=>{
    const scope=scopeMarkup(x,tr,label);
    const split=x.id==='air'?27:x.id==='pli-clasp'?25:48;
    const m=x.measured,d=x.dir,hash=m.outputs.master.rgb_sha256;
    return `<article class="proof-study wrap" id="proof-${x.id}" data-replay data-title="${esc(x.name)}" data-protected="${m.fully_protected}" data-rgb-sha="${hash}" data-changed="${m.pixels_different_to_base}">
      <div class="proof-visual">
        <div class="proof-pane" data-layer="split" style="--wipe:${split}%;aspect-ratio:${m.width}/${m.height}">
          <div class="proof-result">${fig(x,'master',['ComfyUI composite: '+x.name,'Композит ComfyUI: '+x.name])}</div>
          <div class="proof-base">${fig(x,'base',['Base plate: '+x.name,'Исходный слой: '+x.name])}</div>
          <div class="proof-mask">${fig(x,'matte',['White edit area on black: '+x.name,'Белая область правки на чёрном фоне: '+x.name])}</div>
          ${scope.marker}
          <i class="proof-seam" aria-hidden="true"><i></i></i>
          <input class="js-only" type="range" min="0" max="100" step="1" value="${split}" ${label('Compare base and composite: '+x.name,'Сравнить основу и результат: '+x.name)}>
        </div>
        <div class="layer-buttons js-only" role="group" ${label('Inspect layers','Посмотреть слои')}>
          ${[['split','Compare','До / после'],['base','Base','Основа'],['mask','Matte','Маска'],['result','Output','Итог'],['changes','Changes','Изменения']].map(([mode,en,ru])=>`<button type="button" data-layer-choice="${mode}" aria-pressed="${mode==='split'}">${tr(en,ru)}</button>`).join('')}
        </div>
        ${scope.panel}
      </div>
      <div class="proof-copy">
        ${tag(x.name+' · CPU replay',x.name+' · Проверка на CPU')}
        <h2>${tr(x.label)}</h2><p>${tr(x.note)}</p>
        <dl class="audit-table">
          <div><dt>${tr('Master resolution','Размер результата')}</dt><dd>${m.width} × ${m.height}</dd></div>
          <div><dt>${tr('Protected pixels','Пикселей вне маски')}</dt><dd>${n(m.fully_protected)}</dd></div>
          <div><dt>${tr('Changes outside the matte','Изменений вне маски')}</dt><dd>${m.protected_changed}</dd></div>
          <div><dt>${tr('Changed pixels in the edit','Изменено в области правки')}</dt><dd>${n(m.pixels_different_to_base)}</dd></div>
          <div><dt>${tr('Identical runs, no cache','Совпадений без кэша')}</dt><dd>${m.replays} / ${m.replays}</dd></div>
        </dl>
        <div class="proof-actions">
          <button type="button" class="button js-only" data-check-rgb>${tr('Inspect pixels','Проверить пиксели')}</button>
          ${link(x.route,['View creative case','Смотреть кейс'])}
        </div>
        <p class="audit-note" role="status" aria-live="polite" data-check-result>${tr('This checks the supplied PNGs locally. It does not send files or run a model.','Проверка готовых PNG проходит в браузере. Файлы никуда не отправляются, модель не запускается.')}</p>
        <details class="proof-details"><summary>${tr('Graph & files','Граф и файлы')}</summary>
          <div class="proof-downloads">
            ${link('#wiring',['Trace nodes','Разобрать связи'],'text-link js-only')}
            <a class="text-link" download href="${d+x.zip}" data-no-campaign>${tr('Replay kit','Комплект для запуска')} · ZIP ${x.mb} MB</a>
            <a class="text-link" download href="canvas/${x.id}.json" data-no-campaign>${tr('Canvas JSON','JSON холста')}</a>
            <a class="text-link" download href="${d}graph-api.json" data-no-campaign>API JSON</a>
            <a class="text-link" download href="${d}verified.json" data-no-campaign>${tr('Checksums','Контрольные суммы')}</a>
            <a class="text-link" download href="${d}README.md" data-no-campaign>${tr('Instructions','Инструкция')}</a>
            <a class="text-link" href="${d}master.png" data-no-campaign>${tr('Master PNG','Итоговый PNG')}</a>
            <a class="text-link" href="${d}preview.png" data-no-campaign>${tr('480 px preview','Превью 480 px')}</a>
            <a class="text-link" href="${d}review.png" data-no-campaign>${tr('Review sheet','Лист проверки')}</a>
          </div>
          <p>${tr('For the visual editor, use the canvas JSON with the matching inputs from the ZIP. The API file is the measured request.','Для редактора нужен JSON холста и исходники из соответствующего ZIP. Запрос, который прошёл проверку, сохранён в формате API.')} <a class="text-link" download data-no-campaign href="canvas/README.md">${tr('How to load it','Как открыть')}</a></p>
          <p>${tr('Master RGB · SHA-256','RGB результата · SHA-256')}</p><code>${hash}</code>
          <details class="proof-source"><summary>${tr('Read the API graph','Посмотреть API-граф')}</summary><pre tabindex="0"><code>${esc(x.graph)}</code></pre></details>
        </details>
        <noscript><p>${link(d+'review.png',['Base, matte and output','Исходный слой, маска и результат'])}</p></noscript>
      </div>
    </article>`;
  };
  const primary=lab[0],m=primary.measured;
  const labels={
    'air':['Air · Zip','Air · Молния'],meringue:['Lunetta','Lunetta'],vela:['Vela','Vela'],
    pli:['Pli · Color','Pli · Цвет'],'pli-clasp':['Pli · Clasp','Pli · Застёжка'],orelle:['Orelle','Orelle'],
    'vyra-sleeve':['Vyra · Label','Vyra · Печать'],'vyra-cherry':['Vyra · Cherry','Vyra · Вишня'],'vyra-peach':['Vyra · Peach','Vyra · Персик']
  };
  const route='workflow.html';

  const body=`<section class="lab-intro wrap">
    <div>${tag('ComfyUI · API demonstration','ComfyUI · Демонстрация API')}
      <h1 class="display">${lines([['One mask.','Three exports.'],['Одна маска.','Три файла.']])}</h1>
      <p class="lede">${tr('A product revision is easier to approve when you can see exactly what changed. Here you can check the pixels and replay the graph.','Правку проще согласовать, когда видно, какие пиксели изменились. Здесь можно проверить результат и повторить запуск графа.')}</p>
      <div class="actions">
        <a class="button" href="${primary.dir+primary.zip}" data-no-campaign download>${tr('Download replay kit','Скачать пример')} · ${primary.mb} MB</a>
        <a download class="text-link" href="canvas/${primary.id}.json" data-no-campaign>${tr('Editable canvas','Редактируемый граф')}</a>
        ${link('#proof-'+primary.id,['Check '+lab.length+' examples','Проверить примеры · '+lab.length])}
        ${sequence?link(sequence.route,['Motion · 24 samples','Движение · 24 кадра']):''}
      </div>
    </div>
    <figure>
      <a href="${primary.dir}review.png" class="print-link">${fig(primary,'review',['Gilet, zip mask and measured composite.','Жилет, маска молнии и проверенный результат.'],true)}</a>
      <figcaption class="review-key"><span>01 ${tr('Base','Основа')}</span><span>02 ${tr('Matte','Маска')}</span><span>03 ${tr('Output','Результат')}</span></figcaption>
      <p>${tr('Blender supplies the input renders. ComfyUI composites, resizes and assembles the review strip. This test uses no generative model.','Рендеры для теста подготовлены в Blender. ComfyUI совмещает слои, меняет размер и собирает лист проверки. В этом тесте нет генеративной модели.')}</p>
    </figure>
  </section>
  <section class="lab-flow"><div class="wrap">
    <div class="lab-heading">${tag('ComfyUI '+m.comfyui+' · CPU','ComfyUI '+m.comfyui+' · CPU')}
      <h2>${tr('The working graph','Как устроен граф')}</h2>
      <p>${tr('Fourteen built-in nodes. No model weights, custom nodes or paid APIs.','Четырнадцать штатных узлов. Без весов моделей, сторонних узлов и платных API.')}</p>
    </div>
    ${graphInspector({primary,tr,tag,label,esc})}
    <div class="node-rail">
      <div><div class="node-title"><small>01 · 02 · 03</small>${tr('Read the layers','Входные слои')}</div>
        <p>${tr('Two aligned PNGs and a grayscale mask, read from the red channel.','Два совмещённых по ракурсу PNG и маска в градациях серого. Берём красный канал маски.')}</p>
        <code>LoadImage</code><code>LoadImageMask</code></div>
      <div><div class="node-title"><small>04</small>${tr('Protect the original','Защита исходника')}</div>
        <p>${tr('Black preserves the base. White replaces it. Gray controls the blend along the edge.','Чёрный сохраняет основу, белый заменяет её, серый задаёт переход на границе.')}</p>
        <code>ImageCompositeMasked</code></div>
      <div><div class="node-title"><small>05 – 14</small>${tr('Build the handoff','Подготовка файлов')}</div>
        <p>${tr('Save the master at source resolution, a 480 px preview and a strip for visual review.','Сохраняем исходное разрешение, превью шириной 480 пикселей и полосу для сверки.')}</p>
        <code>ImageScale</code><code>MaskToImage</code><code>ImageStitch</code><code>SaveImage</code></div>
    </div>
    <div class="lab-method">
      <details><summary>${tr('How the check works','Что проверяет тест')}</summary>
        <p>${tr('The replay script submits the API graph to a local ComfyUI instance, checks the job history and reads the three PNG exports. With the node cache disabled, each input set was run three times. The decoded RGB of every export was identical across those runs.','Скрипт передаёт граф локальному ComfyUI через API, проверяет статус задания и считывает три PNG. Каждый набор исходников прошёл три запуска без кэша. Значения RGB каждого из трёх файлов совпали во всех запусках.')}</p>
        <p>${tr('The replay checks every protected pixel against the base, every fully replaced pixel against the alternative and every soft edge against the blend equation. Only the edge allows one 8-bit code level of rounding. The browser check below compares the protected area and master checksum, not a new inference run.','Скрипт сверяет защищённые пиксели с основой, полностью заменённые с альтернативным слоем, а полупрозрачную границу с формулой смешивания. Только на границе допустимо округление на один уровень из 255. В браузере проверяются защищённая область и контрольная сумма готового кадра без нового запуска графа.')}</p>
        <code class="formula">RGB = base × (1 − mask / 255) + revision × mask / 255</code>
        <p>${tr('A matte checks only the designated region. It cannot certify garment fit, product dimensions, likeness or model quality.','Контроль по маске относится только к заданной области. Он не подтверждает посадку одежды, размеры товара, сходство человека или качество модели.')}</p>
        <div class="proof-downloads">${link('https://github.com/Comfy-Org/ComfyUI/tree/'+m.comfyui_commit,['ComfyUI source','Исходный код ComfyUI'])}${link('https://docs.comfy.org/development/comfyui-server/comms_routes',['API routes','Документация API'])}</div>
      </details>
    </div>
  </div></section>
  <nav class="lab-nav" ${label('Verified examples','Проверенные примеры')}><div class="wrap">
    ${lab.map(x=>link('#proof-'+x.id,labels[x.id],'subnav-link')).join('')}
    ${sequence?link(sequence.route,['Motion · 24','Движение · 24'],'subnav-link'):''}
    ${link('#open-code',['Public code','Открытый код'],'subnav-link')}
  </div></nav>
  ${lab.map(study).join('\n')}
  ${sequence?`<aside class="batch-teaser wrap"><div>${tag('ComfyUI · Sequence','ComfyUI · Последовательность')}<h2>${tr('A revision in motion.','Правка в движении.')}</h2></div><div><p>${tr('Check every fifth pose in the Pli film against a second render. The separate 15-node graph writes 24 composites and four review sheets.','Сопоставьте каждую пятую позу из ролика Pli с другим вариантом ткани. Отдельный граф из 15 узлов собирает 24 кадра и четыре листа для проверки.')}</p>${link(sequence.route,['Inspect the 24 samples','Сравнить 24 кадра'])}</div></aside>`:''}
  <section class="open-code" id="open-code"><div class="wrap">
    <div>${tag('Public repository · Google Colab','Открытый репозиторий · Google Colab')}<h2>Free ComfyUI<br>Colab Pack</h2></div>
    <div>
      <p>${tr('My public notebook collection shows another part of the job: adapting existing workflows to limited VRAM, connecting GGUF loaders and checking graph links before handing them over.','В моей открытой подборке блокнотов показана другая часть работы: адаптация готовых графов под ограниченную видеопамять, подключение загрузчиков GGUF и проверка связей перед передачей.')}</p>
      <p>${tr('The linked revision contains 14 workflow files. Nine use a GGUF UNet loader. Those are code counts, not a claim that all models were benchmarked on this machine. Sources and adaptations are credited in the repository.','В этой версии 14 файлов графов. В девяти есть загрузчик GGUF для UNet. Это данные по коду, а не результаты нового теста всех моделей на одном компьютере. В репозитории указаны первоисточники и изменения.')}</p>
      <div class="proof-downloads">
        ${link(git+'/tree/'+revision,['Explore repository','Открыть репозиторий'])}
        ${link(git+'/blob/'+revision+'/docs/WORKFLOW_SOURCES.md',['Graph sources','Источники графов'])}
        ${link(git+'/blob/'+revision+'/scripts/check_workflows.py',['Static QA script','Скрипт проверки'])}
      </div>
    </div>
  </div>
  ${sourcePaths({tr,tag,esc,label,link})}
  </section>
  <section class="lab-ending wrap"><h2>${tr('A workflow for your team','Процесс для вашей команды')}</h2>
    <div><p>${tr('Send a sample input, the expected outputs and the deployment constraints. I can scope the graph, reference checks, API integration and documentation separately from image production.','Пришлите пример исходника, ожидаемые результаты и ограничения по запуску. Отдельно от производства изображений можно согласовать граф, контроль по референсу, API и документацию.')}</p>
      <div class="actions">${contact('case',null,['Discuss a workflow','Обсудить ComfyUI'],'button','workflow')}${link('process.html',['How I work','Как я работаю'])}</div></div>
  </section>`;
  page({route,title:['ComfyUI · Local revision workflow','ComfyUI · Проверка правок'],desc:'Download the API graph and rerun a model-free proof of product revisions, with Blender plates, native ComfyUI nodes and pixel checks.',kind:'workflow',hero,view:false,body});
}
