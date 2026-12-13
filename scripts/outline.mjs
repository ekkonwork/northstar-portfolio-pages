/* Optional inquiry, supplied as a readable example before any text is inserted.
 * No contact details are inspected. No new fields, autosave, network or tracking.
 */
export const opening={
  stills:[
    ['Stills','Кадры'],
    ['Could we start with a paid pilot for one product? I’d like two or three images in a single visual direction, with one revision. What would it cost and when could we start?',
     'Можно ли начать с платного пилота для одного товара? Нужны два или три изображения в едином стиле и одна правка. Сколько это будет стоить и когда можно начать?']
  ],
  film:[
    ['Film','Ролик'],
    ['I’d like a short product film built around one action. Could we agree on the key poses, duration and framing before the final render? Please include a fee and schedule.',
     'Нужен короткий предметный ролик с одним действием. Предлагаю до финального рендера согласовать ключевые позы, длительность и формат кадра. Подскажите стоимость и сроки.']
  ],
  launch:[
    ['Campaign','Кампания'],
    ['Can we adapt one concept for a campaign? I’d like to compare two headlines before preparing the digital and print editions. What do you need to estimate the fee and timing?',
     'Нужно адаптировать одну идею для рекламной кампании. До подготовки макетов для экрана и печати хочу сравнить два заголовка. Что нужно для оценки стоимости и сроков?']
  ],
  workflow:[
    ['ComfyUI','ComfyUI'],
    ['I’d like to test a repeatable edit on a small batch in ComfyUI. Could we agree on acceptance checks, the graph and dependencies to hand over, and the cost of a pilot?',
     'Хочу проверить повторяемую правку на небольшой выборке в ComfyUI. Можно согласовать критерии приёмки, передачу графа со списком зависимостей и стоимость пилота?']
  ]
};
export const checks={
  accessories:['How would you check fine marks and lettering as the light changes?','Как проверить мелкие деления и надписи при смене света?'],
  orelle:['What views do you need to match the glass and label?','Какие ракурсы понадобятся, чтобы точно передать стекло и этикетку?'],
  fashion:['Which close-ups would help check the stitching and zip?','Какие крупные планы нужны, чтобы сверить строчку и молнию?'],
  pli:['Can we vary the fabric color while protecting the trim and clasp?','Можно ли менять цвет ткани, сохраняя отделку и застёжку?'],
  food:['What references do you need to match the serving and texture?','Что прислать, чтобы сохранить реальную подачу и фактуру?'],
  print:['What menu copy, paper sizes and printer requirements should I send?','Какие тексты меню, форматы бумаги и требования типографии прислать?'],
  vyra:['How do we keep the artwork legible across flavors?','Как сохранить читаемость этикеток для разных вкусов?'],
  rollout:['How would we check the wording and price across languages and formats?','Как сверить текст и цену в разных форматах и языковых версиях?'],
  furniture:['Which measurements and material samples would you need to match the proportions and finish?','Какие размеры и образцы материала нужны, чтобы сохранить пропорции и отделку?'],
  vela:['How would you match the viewing angle across different finishes?','Как сохранить ракурс при смене отделки?']
};
export function outline({tr,label}){
  return `<details class="draft-kit js-only" data-outline data-clarity-mask="true">
    <summary>${tr('Start with an example brief','Взять за основу пример брифа')}</summary>
    <div class="draft-switch" role="group" ${label('Type of project','Тип работы')}>
      ${Object.entries(opening).map(([key,[title]])=>`<button type="button" class="draft-chip" id="brief-${key}" data-draft-kind="${key}" aria-pressed="false">${tr(title)}</button>`).join('')}
    </div>
    <div hidden>
      ${Object.entries(opening).map(([key,[,copy]])=>`<p data-draft-body="${key}">${tr(copy)}</p>`).join('')}
      ${Object.entries(checks).map(([key,copy])=>`<p data-draft-extra="${key}">${tr(copy)}</p>`).join('')}
    </div>
    <p data-preview-text aria-live="polite"></p>
    <div class="draft-use">
      <button type="button" class="button" data-use-draft>${tr('Use this draft','Вставить текст')}</button>
      <p data-draft-help>${tr('Edit it before sending. Nothing is sent now.','Перед отправкой текст можно изменить. Сейчас ничего не отправится.')}</p>
      <p role="status" hidden data-has-message>${tr('Your message is already started. To keep it, copy any lines you need from the example.','Вы уже начали писать. Чтобы не потерять текст, скопируйте нужные фразы из примера.')}</p>
    </div>
  </details>`;
}
