/* Map only the real 14-node evidence graphs. The wires below are derived
 * from the submitted API link arrays, not from an illustrative screenshot.
 */
export function graphInspector({primary,tr,tag,label,esc}){
  const graph=JSON.parse(primary.graph);
  const position={
    1:[0,0],2:[0,2.1],3:[0,1.05],
    4:[1,2.10],5:[2,3.15],6:[2,2.1],7:[3,2.1],
    8:[1,1.05],9:[2,0],10:[2,1.05],11:[3,3.15],
    12:[3,.525],13:[4,1.6],14:[5,1.6]
  };
  const names={
    1:['Base','Основа'],2:['Alternative','Вариант'],3:['Matte','Маска'],4:['Composite','Сборка'],
    5:['Master','Итог'],6:['480 px','480 px'],7:['Preview','Превью'],8:['Mask to RGB','Маска в RGB'],
    9:['Base · 400','Основа · 400'],10:['Matte · 400','Маска · 400'],11:['Edit · 400','Итог · 400'],
    12:['Pair','Склейка'],13:['Join','Сравнение'],14:['Review','Триптих']
  };
  const reasons={
    1:['Read the approved base plate without cropping it.','Загружаем исходное изображение без обрезки.'],
    2:['Read the matching alternative rendered in Blender. In a product placement this is the separate product layer.','Загружаем второй вариант из Blender. При сборке рекламного кадра это отдельный слой товара.'],
    3:['Read the red channel of the grayscale control image. Black protects the base; white admits the alternative.','Берём красный канал полутоновой маски. Чёрный сохраняет исходник, белый переносит замену.'],
    4:['Match the two renders at their original resolution. Gray edges receive a proportional mix of the two layers.','Совмещаем оба рендера в исходном разрешении. На серых краях доля каждого слоя зависит от значения маски.'],
    5:['Keep the full-size PNG. The browser check compares its decoded RGB checksum and every protected pixel.','Сохраняем полноразмерный PNG. В браузере можно сверить контрольную сумму RGB и каждый защищённый пиксель.'],
    6:['Scale the composite to 480 pixels wide. A zero height keeps the original aspect ratio.','Уменьшаем результат до ширины 480 пикселей. Нулевая высота сохраняет исходные пропорции.'],
    7:['Save a compact copy for review. The master remains at the source resolution.','Сохраняем компактный просмотр. Полноразмерный файл остаётся в исходном разрешении.'],
    8:['Represent the mask as a grayscale RGB image so it can sit between the two views.','Преобразуем маску в нейтральное RGB-изображение для сравнения с двумя кадрами.'],
    9:['Prepare a 400-pixel-wide base view for the left panel.','Уменьшаем исходник до 400 пикселей по ширине для левой части.'],
    10:['Size the visible matte to match the left panel without changing the mask used for the edit.','Приводим изображение маски к размеру левого кадра. Маска, по которой сделана правка, не меняется.'],
    11:['Prepare the composite for the right panel using the same scale.','В том же масштабе готовим результат для правой части.'],
    12:['Join the base and matte with an eight-pixel white gutter.','Соединяем исходный кадр и маску, оставляя между ними восемь белых пикселей.'],
    13:['Append the edited view to the right. Three 400-pixel panels and two gutters make a 1,216-pixel strip.','Добавляем итог справа. Три кадра по 400 пикселей и два отступа дают полосу шириной 1216 пикселей.'],
    14:['Write the three-panel strip for approval. Its RGB hash is recorded separately from the master and preview.','Сохраняем триптих для согласования. Контрольная сумма хранится отдельно от результата и превью.']
  };
  const outputs=[5,7,14];
  const coord=id=>[71+position[id][0]*182,42+position[id][1]*96];
  const wires=[];
  const nodes=Object.entries(graph).map(([id,node])=>{
    const [x,y]=coord(id);
    const incoming=Object.values(node.inputs).filter(v=>Array.isArray(v));
    incoming.forEach(([start,slot],i)=>{
      if(slot!==0||!position[start])throw Error('Missing socket for '+id);
      let [ax,ay]=coord(start);ax+=68;
      const bx=x-68,by=y+(i-(incoming.length-1)/2)*10;
      let reach=(bx-ax)*.44;
      const path=`M${ax},${ay} C${ax+reach},${ay} ${bx-reach},${by} ${bx},${by}`;
      wires.push(`<g data-from="${start}" data-to="${id}"><path d="${path}"/><circle cx="${bx}" cy="${by}" r="3.2"/></g>`);
    });
    const text=names[id];
    return `<button type="button" class="wire-terminal ${outputs.includes(Number(id))?'is-export':''}" data-node="${id}" aria-pressed="false" tabindex="-1" style="--column:${x/1052*100}%;--row:${y/386*100}%" ${label('Node '+id+': '+text[0],'Узел '+id+': '+text[1])}>
      <small>${id.padStart(2,'0')}</small>${tr(text)}
    </button>`;
  }).join('');
  if(wires.length!==15)throw Error('The review graph changed.');
  const docs=Object.entries(graph).map(([id,node])=>`<div data-node-note="${id}" hidden>
    <h3><span>${id.padStart(2,'0')}</span> ${esc(node.class_type)}</h3>
    <p>${tr(reasons[id])}</p>
  </div>`).join('');
  return `<section class="trace" id="wiring" data-trace hidden>
    <div class="trace-bar">
      <div>
        ${tag('Trace an output','Путь к файлу')}
        <strong data-trace-title>${esc(primary.name)}</strong>
      </div>
      <div class="trace-destinations" role="group" ${label('Follow the path to','Проследить путь к')}>
        ${outputs.map(id=>`<button type="button" data-branch="${id}" aria-pressed="false">${tr(names[id])}</button>`).join('')}
      </div>
    </div>
    <div class="wire-grid" role="group" ${label('Select a graph node. Use the arrow keys to step between nodes.','Выберите узел графа. Для перемещения между узлами используйте стрелки.')}>
      <svg viewBox="0 0 1052 386" preserveAspectRatio="none" focusable="false" aria-hidden="true">${wires.join('')}</svg>
      ${nodes}
    </div>
    <p class="trace-hint">${tr('Choose a node to inspect its inputs. Use the arrow keys to step through the graph.','Выберите узел, чтобы увидеть его параметры. Между узлами можно перемещаться стрелками.')}</p>
    <div class="trace-note">
      <div aria-live="polite" aria-atomic="true">${docs}</div>
      <dl class="trace-fields" data-parameters></dl>
    </div>
    <div class="trace-download">
      <a class="text-link" download data-no-campaign data-canvas href="canvas/${primary.id}.json">${tr('Canvas JSON','JSON холста')}</a>
      <a class="text-link" download data-no-campaign data-replay-source href="${primary.dir+primary.zip}">${tr('Inputs & API runner','Исходники и API-скрипт')} · ZIP</a>
      <a class="text-link" data-destination data-no-campaign href="${primary.dir}master.png">${tr('Open selected output','Открыть выбранный файл')} <span data-resolution></span></a>
    </div>
  </section>`;
}
