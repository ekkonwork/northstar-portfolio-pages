/* Curated selection. Static study links remain the default without JavaScript. */
export function collectionUI({catalogue,tr,lines,tag,label,link,play}){
  const has=new Set(catalogue.map(item=>item.key));
  const sets=[
    [['Fashion','Одежда'],['pli','air']],
    [['Product launches','Запуск продукта'],['orelle','vyra','meridian']],
    [['Café','Кафе'],['lunetta','rollout','print']],
    [['Interiors','Интерьеры'],['vela','arc']]
  ].filter(([,keys])=>keys.every(key=>has.has(key)));
  const intro=`<details class="js-only set-intro">
    <summary>${tr('Make a selection to share','Собрать подборку')}</summary>
    <p>${tr('Add up to four projects in the order you want them shown. The link opens your selection with a playlist of the chosen films.','Добавьте до четырёх проектов в нужном порядке. По ссылке откроется подборка со своими роликами.')}</p>
    ${sets.length?`<div class="set-presets">${sets.map(([title,keys])=>`<button type="button" class="set-preset" data-use-set="${keys.join(',')}">${tr(title)}</button>`).join('')}</div>`:''}
  </details>`;
  const tray=`<div class="selection-tray" hidden data-tray><div class="wrap">
    <div data-strip></div>
    <p class="sr-only" data-pins-status role="status"></p>
    <button type="button" class="under" data-clear-set>${tr('Clear','Очистить')}</button>
    <a class="button" href="#selection" data-see-set>${tr('View selection','К подборке')} <span data-pin-count></span></a>
  </div></div>`;
  const head=`<section class="selection-cover" data-set-cover hidden>
    <div class="wrap">
      <div>
        ${tag('Mikhail · ComfyUI & product imagery','Михаил · ComfyUI и предметная графика')}
        <div class="display" data-set-heading role="heading" aria-level="1" tabindex="-1">${lines([['Selected','projects.'],['Подборка','работ.']])}</div>
      </div>
      <div class="selection-intro">
        <p>${tr('Open a case to see the brief, the decisions and the final images. These are independent studies made with original Blender scenes.','В каждом кейсе есть задача, разбор решений и готовые работы. Все проекты авторские, со своими сценами в Blender.')}</p>
        <div class="actions">
          <a class="button" data-set-contact href="contact.html" data-contact-link data-cta-position="category">${tr('Discuss a brief','Обсудить задачу')}</a>
          <a class="watch-link" data-set-film href="motion.html" data-sequence="selection" hidden><span class="mini-play">${play}</span><span data-film-label></span></a>
        </div>
      </div>
    </div>
    <div class="wrap selection-utilities">
      ${link('#studies',['All projects','Все проекты'],'text-link','data-set-back')}
      <button type="button" data-print-set>${tr('Print selection','Распечатать')}</button>
      <button type="button" data-copy-set>${tr('Copy link','Скопировать ссылку')}</button>
      <button type="button" data-show-qr aria-expanded="false" aria-controls="selection-code" hidden>${tr('QR code','QR-код')}</button>
      <output data-copy-note role="status"></output>
      <input type="text" readonly hidden ${label('Link to this selection','Ссылка на подборку')} data-copy-field>
    </div>
    <div class="wrap paper-contact" id="selection-code">
      <svg viewBox="0 0 49 49" width="196" height="196" shape-rendering="crispEdges" aria-hidden="true" focusable="false">
        <rect width="49" height="49" fill="#fff"/><path data-set-pattern fill="#000"/>
      </svg>
      <div>
        <strong data-scan-tip>${tr('Scan to open this selection on your phone.','Наведите камеру телефона, чтобы открыть подборку.')}</strong>
        <a data-paper-set href="campaigns.html">${tr('View the online selection','Подборка на сайте')}</a>
        <a data-paper-contact href="contact.html">${tr('Discuss this project','Обсудить проект')}</a>
      </div>
    </div>
  </section>`;
  const pin=item=>`<button type="button" class="brief-pin js-only" data-pin="${item.key}" aria-pressed="false" ${label('Include in selection: '+item.title[0],'Включить в подборку: '+item.title[1])}>
    <span aria-hidden="true"></span>
    <span>${tr('Add','В подборку')}</span><span>${tr('Added','В подборке')}</span>
  </button>`;
  return {intro,tray,head,pin};
}
