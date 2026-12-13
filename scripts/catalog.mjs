/**
 * Editorial source. Product references are new studio renders, not client photographs.
 * Artwork shown on the site and the names of proposed services are deliberately separate.
 */
export const edition = 'ns-studio-20261212-03';
export const origin = 'https://ekkonwork.github.io/northstar-portfolio-pages/';
export const folders = ['accessories','fashion','food','furniture'];
export const printCase = 'case-cafe-editions.html';
export const topics = [
  {
    folder:'accessories', id:'jewelry-watch', page:'jewelry.html', detail:'case-watch-detail.html',
    name:['Jewelry & watches','Украшения и часы'], short:['Watches','Часы'], work:['Meridian','Meridian'],
    cover:'hero', base:'before', pair:'after', ratio:[4,3],
    line:['A studio watch, a change of light and a close look at the crown.','Студийный ракурс, смена света и заводная головка крупным планом.'],
    hero:[['Product','imagery.'],['Предмет','в кадре.']],
    kicker:['Mikhail · ComfyUI workflow engineer','Михаил · Специалист по ComfyUI'],
    lead:['I create product stills and short films, and build ComfyUI workflows for entire collections.','Создаю изображения и короткие ролики для брендов. Настраиваю ComfyUI под всю линейку товаров.'],
    heading:[['A study in','time.'],['Время','в деталях.']],
    brief:['Give a watch two uses: a clear product view for the shop and a darker lead image for a launch. The minute track has to survive the change of light.','Для магазина нужен ясный предметный кадр, для запуска коллекции нужен контрастный. При смене света минутная шкала должна оставаться читаемой.'],
    check:['Look at the minute marks and the edge of the bezel. The case stays in place while the surface and lighting change.','Сверьте минутные отметки и кромку безеля. Корпус остаётся на месте, меняются свет и поверхность под часами.'],
    action:['Discuss a watch series','Обсудить серию для часов'],
    change:['Light & setting','Свет и окружение'], labels:[['Light paper','Светлая бумага'],['Dark plinth','Тёмный подиум']],
    groups:[
      [['The object','Предмет'],['hero','macro']],
      [['Two lighting setups','Два варианта света'],['before','after']]
    ],
    stills:[
      ['hero','Meridian','Meridian','A watch with a deep blue-green dial and a warm metallic case.','Часы с сине-зелёным циферблатом и корпусом тёплого оттенка.'],
      ['macro','At close range','Крупный план','The edge of the dial and fine detailing of the case.','Кромка циферблата и мелкие детали корпуса.'],
      ['before','Studio light','Студийный свет','The Meridian Series 03 watch resting on light paper.','Часы Meridian Series 03 на светлой бумаге.'],
      ['after','After hours','После заката','The same watch on a dark, stepped plinth.','Те же часы на тёмном ступенчатом подиуме.']
    ],
    films:[
      ['motion','Dial orbit','Вокруг циферблата','poster'],
      ['crown','The fluted crown','Рельеф заводной головки'],
      ['seconds','Small seconds','Секундная стрелка'],
      ['lugs','Case & strap','Корпус и ремешок'],
      ['assembly','Dial in layers','Слои циферблата']
    ],
    frame:[16,9]
  },
  {
    folder:'fashion', id:'virtual-try-on', page:'vton.html', detail:'case-fashion-images.html',
    name:['Virtual try-on','Виртуальная примерка'], short:['Fashion','Одежда'], work:['Air / 04','Air / 04'],
    cover:'fit', base:'before', pair:'after', ratio:[4,5],
    line:['A quilted gilet on a studio form, from the first look to a hardware revision.','Стёганый жилет на манекене: от общего вида до правки фурнитуры.'],
    hero:[['Virtual','try-on.'],['Примерка','в 3D.']],
    kicker:['Air / 04 · Fashion study','Air / 04 · Одежда'],
    lead:['A gilet on a dress form, a turn in the studio and one small change to the zip.','Жилет на манекене, поворот в студии и точечная правка застёжки.'],
    heading:[['One small','revision.'],['Точечная','правка.']],
    brief:['Show the quilting on its own and on a dress form. Then change the zip detail without redesigning the rest of the garment.','Показать стёжку на самом изделии и на манекене. Затем изменить деталь молнии, не трогая остальной жилет.'],
    check:['A brushed metal loop, orange cord and ribbed grip replace the short dark pull. Compare the seam beside it. The animated mannequin demonstrates the presentation, not a fit prediction or a cloth simulation.','Вместо тёмного бегунка появилась металлическая петля с оранжевым шнуром и рельефным наконечником. Сверьте строчку рядом. Движение манекена показывает изделие, но не моделирует посадку и физику ткани.'],
    action:['Discuss a fashion series','Обсудить съёмку одежды'],
    change:['A hardware revision','Правка фурнитуры'], labels:[['Original trim','Базовая версия'],['Revised trim','Правка']],
    groups:[
      [['Garment & dress form','Изделие и манекен'],['source','fit']],
      [['Zip detail','Деталь застёжки'],['before','after']]
    ],
    stills:[
      ['source','The garment','Изделие','A quilted burgundy gilet shown on its own.','Бордовый стёганый жилет отдельно от манекена.'],
      ['fit','On the form','На манекене','The gilet presented on a studio dress form.','Жилет на студийном манекене.'],
      ['before','Tonal trim','Фурнитура в тон','A closer look at the original zipper pull.','Исходный бегунок крупным планом.'],
      ['after','Contrast trim','Контрастная фурнитура','The revised pull and cord at the same camera angle.','Изменённый бегунок и шнур с того же ракурса.']
    ],
    films:[
      ['turn','On the form','На манекене','poster'],
      ['orbit','Garment orbit','Облёт изделия'],
      ['pull','Zip detail','Деталь молнии'],
      ['layers','Construction layers','Слои конструкции'],
      ['loft','Quilt volume','Объём стёжки']
    ],
    frame:[4,5]
  },
  {
    folder:'food', id:'food-design', page:'food.html', detail:'case-food-campaign.html',
    name:['Food & drink','Еда и напитки'], short:['Food','Еда'], work:['Lunetta','Lunetta'],
    cover:'table', base:'tart', pair:'latte', ratio:[4,5],
    line:['Lemon tart and coffee, from a pair of stills to a café menu and a pocket brochure.','Лимонный тарт и кофе в серии кадров, меню и карманном буклете для кафе.'],
    hero:[['Morning','service.'],['Утро','в кафе.']],
    kicker:['Lunetta · Food & print','Lunetta · Еда и печать'],
    lead:['Two menu items, a table by the window and printed pieces for a café.','Две позиции из меню, столик у окна и полиграфия для кафе.'],
    heading:[['A table','for two.'],['Столик','на двоих.']],
    brief:['Make the tart and latte work separately on a menu and together in a wider campaign frame. Carry the same visual cues into a printed set for a fictional café.','Показать тарт и латте по отдельности для меню и собрать их в одном рекламном кадре. Перенести мотивы серии в полиграфию вымышленного кафе.'],
    check:['The meringue holds a pattern of small peaks. The latte has a rosetta. Both need to read clearly even when the image is reduced to menu size.','Мелкие пики меренги и рисунок на пене должны оставаться чёткими даже на маленькой иллюстрации в меню.'],
    action:['Discuss food & drink imagery','Обсудить съёмку для кафе'],
    change:['From plate to page','От тарелки до меню'],labels:[['Tart','Тарт'],['Latte','Латте']],
    groups:[
      [['At the counter','На стойке'],['tart','latte']],
      [['Table setting','Сервировка'],['table']],
      [['Menu & brochure','Меню и буклет'],['collection','menu','brochure']],
      [['Meringue color','Цвет меренги'],['meringue-white','meringue-toasted']]
    ],
    stills:[
      ['tart','Lemon meringue','Лимонный тарт','A lemon tart with piped meringue and citrus zest.','Лимонный тарт с меренгой и цедрой.'],
      ['latte','Rosetta','Розетта','Latte art in a ceramic cup on a saucer.','Латте с рисунком на молочной пене в керамической чашке на блюдце.'],
      ['table','Morning service','Утренний стол','Lemon tart and coffee served together.','Лимонный тарт и кофе на столике.',[3,2]],
      ['collection','Lunetta in print','Полиграфия Lunetta','Menu and folded brochure designed for a fictional café.','Меню и складной буклет для вымышленного кафе.',[3,2],'menu'],
      ['menu','The two-sided menu','Двустороннее меню','Front and back of the A5 café menu.','Лицевая и оборотная стороны меню А5.',[3,2],'menu'],
      ['brochure','The pocket brochure','Карманный буклет','A folded A6 brochure and its open spread.','Буклет формата А6 и его разворот.',[3,2],'menu'],
      ['meringue-white','Untoasted meringue','Белая меренга','A lemon tart with white tips on the piped meringue.','Лимонный тарт с белыми пиками меренги.'],
      ['meringue-toasted','Toasted meringue','Золотистая меренга','The same meringue with a toasted finish on the tips.','Та же меренга с подрумяненными верхушками.']
    ],
    films:[
      ['tart','Lemon meringue','Лимонный тарт','poster'],
      ['latte','Rosetta','Розетта'],
      ['table','Morning service','Утренний стол'],
      ['zest','Freshly sliced','Лимон в разрезе'],
      ['kisses','Swiss meringue','Швейцарская меренга']
    ],
    frame:[4,5]
  },
  {
    folder:'furniture', id:'furniture', page:'furniture.html', detail:'case-furniture-scenes.html',
    name:['Furniture','Мебель'], short:['Interiors','Интерьеры'], work:['Arc 01','Arc 01'],
    cover:'apartment', base:'studio', pair:'gallery', ratio:[3,2],
    line:['An upholstered walnut chair in a studio, a plaster gallery and a reading room.','Кресло из ореха в студии, галерее и комнате для чтения.'],
    hero:[['Room','to read.'],['Место','для чтения.']],
    kicker:['Arc 01 · Furniture study','Arc 01 · Мебель'],
    lead:['One walnut chair moves from a studio into two interiors. Watch the light shift across the grain.','Одно кресло из ореха в студии и двух интерьерах. Проследите, как меняется свет на дереве.'],
    heading:[['One chair,','two rooms.'],['Кресло','в интерьере.']],
    brief:['Present the same chair as an isolated product, an architectural object and a place to sit. Use the wood grain and upholstery as the points of comparison.','Показать кресло отдельно, в пространстве галереи и дома. Ориентиры для сравнения: рисунок дерева и фактура обивки.'],
    check:['The studio and gallery views use a matching composition. Compare the silhouette of the frame and the shadows where the feet meet the floor.','Ракурс студии совпадает с ракурсом галереи. Сравните силуэт каркаса и тени в местах, где ножки касаются пола.'],
    action:['Discuss a furniture series','Обсудить серию с мебелью'],
    change:['A change of room','Смена пространства'], labels:[['Studio','Студия'],['Gallery','Галерея']],
    groups:[
      [['A change of room','Смена пространства'],['studio','gallery']],
      [['Up close & at home','Крупный план и интерьер'],['apartment','detail']]
    ],
    stills:[
      ['studio','Studio portrait','Предметный кадр','A walnut chair with a light upholstered seat in a studio.','Кресло с каркасом из ореха и светлой обивкой в студии.'],
      ['gallery','In the gallery','В галерее','The same chair against architectural plaster surfaces.','То же кресло в оштукатуренном пространстве галереи.'],
      ['apartment','The reading room','Комната для чтения','The chair in a residential interior.','Кресло в жилом интерьере.'],
      ['detail','Grain & weave','Дерево и ткань','A close view of the wood and upholstery.','Дерево и обивка крупным планом.']
    ],
    films:[
      ['reveal','Studio orbit','Студийный облёт','reveal'],
      ['gallery','Sun on plaster','Солнце на штукатурке','gallery'],
      ['apartment','Lamplight','Свет лампы','apartment'],
      ['detail','Timber & upholstery','Дерево и ткань','detail'],
      ['assembly','Piece by piece','Сборка кресла','assembly']
    ],
    frame:[3,2]
  }
];
