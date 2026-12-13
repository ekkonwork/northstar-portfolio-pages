/* Independent studies built from self-assigned production briefs. No client names, purchase data or KPIs.
 *
 * A still is [file, name EN, name RU, alt EN, alt RU, reference file, frame, localized].
 * An omitted reference denotes the same image, not a second view. A film is
 * [file, title EN, title RU, frame, matching poster stem, localized?].
 * The generator reads the real dimensions of every available image.
 */
const portrait=[4,5],landscape=[3,2],wide=[16,9],story=[9,16],square=[1,1],classic=[4,3];
export const campaigns=[
  {
    key:'orelle',folder:'orelle',id:'jewelry-watch',detail:'case-orelle.html',cover:'hero',base:'before',pair:'after',
    title:['Orelle / 08','Orelle / 08'],medium:['Fragrance · Beauty','Парфюмерия'],
    label:['Bottle & carton','Флакон и упаковка'],
    line:['A studio packshot, a ribbon-lit launch and a change to the liquid tint.','Каталожная съёмка, рекламный кадр с лентой и смена оттенка парфюма.'],
    labels:[['Amber','Янтарь'],['Garnet','Гранат']],
    intent:['catalog','campaign','motion','control'],proof:['orelle'],
    groups:[
      [['Orelle · Fragrance','Orelle · Аромат'],['hero','macro']],
      [['Glass & tint','Стекло и оттенок'],['before','after','pack']],
      [['Three placements','Три формата'],['marketplace','social','banner']],
      [['Angles & control passes','Ракурсы и технические слои'],['angles','passes']]
    ],
    stills:[
      ['hero','Orelle / 08','Orelle / 08','A fluted glass bottle framed by a copper ribbon and a circle of light.','Флакон из рифлёного стекла в обрамлении медной ленты и круга света.','marketplace',classic],
      ['macro','Double oval','Двойной овал','Two interlocking ovals in gold on the fluted bottle cap.','Два пересекающихся золотистых овала на рифлёной крышке.','hero',classic],
      ['before','Amber liquid','Янтарный оттенок','The original amber liquid in the clear bottle on a pale background.','Флакон с янтарным парфюмом на светлом фоне.'],
      ['after','Garnet liquid','Гранатовый оттенок','The same setup with the garnet version of the fragrance.','Тот же ракурс с гранатовым оттенком парфюма.','before'],
      ['pack','Folding carton','Картонная упаковка','The bottle with a burgundy box carrying the same gilt motif.','Флакон и бордовая коробка с таким же золотистым мотивом.','before'],
      ['marketplace','Store · 1:1','Магазин · 1:1','The amber fragrance alone in a square product view.','Янтарный парфюм без декора в квадратном кадре.',null,square],
      ['social','Story · 9:16','Сторис · 9:16','A portrait advertising composition with space for a headline.','Вертикальная рекламная композиция с местом под заголовок.','hero',story],
      ['banner','Banner · 16:9','Баннер · 16:9','A wide landscape arrangement with the perfume on the right.','Горизонтальный кадр с флаконом справа.','hero',wide],
      ['angles','Angle sheet','Лист ракурсов','A set of bottle angles for comparing the proportions of the glass and closure.','Ракурсы флакона для проверки пропорций стекла и крышки.','marketplace',wide],
      ['passes','Control passes','Технические слои','Render passes from the Orelle bottle scene for compositing and checks.','Технические слои из сцены с флаконом для проверки и композитинга.','angles',wide]
    ],
    films:[
      ['motion','Orelle · Ribbon turntable','Orelle · Флакон на поворотном подиуме',wide,'poster'],
      ['vertical','Orelle · Cap lift','Orelle · Снятие колпачка',story,'vertical-poster']
    ]
  },
  {
    key:'pli',folder:'fashion/pli',id:'virtual-try-on',detail:'case-pli.html',cover:'fit',base:'before',pair:'after',
    title:['Pli / 02','Pli / 02'],medium:['Fashion · Draping','Одежда · Драпировка'],
    label:['Pleated satin','Атласное плиссе'],
    line:['An evening dress in motion, with two colors and a small change at the waist.','Платье в движении, два цвета ткани и правка на поясе.'],
    labels:[['First version','До'],['Revised clasp','Правка']],
    intent:['catalog','campaign','motion','control'],proof:['pli','pli-clasp'],
    groups:[
      [['Pli · Satin','Pli · Атлас'],['source','fit','amber']],
      [['Clasp review','Правка застёжки'],['before','after']],
      [['Fabric & depth','Маска и глубина'],['mask','depth']]
    ],
    stills:[
      ['source','The dress','Платье','The pleated satin dress on its own, without the mannequin.','Платье из плиссированного атласа отдельно от манекена.'],
      ['fit','Cobalt','Кобальт','Cobalt pleats and a narrow gilt edge on a pale studio mannequin.','Кобальтовое плиссе с тонкой золотистой каймой на светлом манекене.','source'],
      ['amber','Amber','Янтарь','The same pleats in a warm amber colorway.','Те же складки в тёплом янтарном оттенке.','fit'],
      ['before','Waistband · First version','Пояс · До правки','A pleated sash with tonal topstitching before the clasp is added.','Драпированный пояс с прострочкой в тон до добавления застёжки.'],
      ['after','Waistband · New clasp','Пояс · Новая застёжка','A matched close-up of the gilt clasp after the edit.','Тот же ракурс после правки золотистой застёжки.','before'],
      ['mask','Satin matte','Маска атласа','White selects the satin; the trim and mannequin remain black.','Белый выделяет атлас, фурнитура и манекен остаются чёрными.','fit'],
      ['depth','Depth pass','Карта глубины','A grayscale map of the dressed figure, with near surfaces lighter.','Карта глубины фигуры в платье. Ближние поверхности светлее.','fit']
    ],
    films:[
      ['motion','Pli · The hem in motion','Pli · Подол в движении',story,'motion-poster']
    ]
  },
  {
    key:'vyra',folder:'soda',id:'food-design',detail:'case-vyra.html',cover:'duo',base:'cherry',pair:'peach',
    title:['Vyra','Vyra'],medium:['Beverage · Packaging','Напитки · Упаковка'],
    label:['Two flavors','Два вкуса'],
    line:['One 250 ml can, two botanical editions and a separate launch scene for each.','Одна банка 250 мл, два вкуса и отдельная рекламная сцена для каждого.'],
    labels:[['Cherry','Вишня'],['Peach','Персик']],
    intent:['catalog','campaign','motion','control','spatial'],proof:['vyra-cherry','vyra-peach','vyra-sleeve'],files:['vyra.glb','vyra-peach.glb'],
    groups:[
      [['Vyra · Two editions','Vyra · Два вкуса'],['cherry','peach']],
      [['Launch & detail','Рекламный кадр и деталь'],['duo','detail']]
    ],
    stills:[
      ['cherry','Black cherry & hibiscus','Тёмная вишня и гибискус','Cherry-red botanical soda packaging on a neutral set.','Вишнёвая банка газировки на нейтральном фоне.'],
      ['peach','White peach & jasmine','Белый персик и жасмин','The peach edition of the same slim can from the same camera.','Персиковая версия той же банки с неизменного ракурса.','cherry'],
      ['duo','Vyra · Both flavors','Vyra · Два вкуса','Two chilled 250 ml cans of botanical soda in one composition.','Две охлаждённые банки газировки по 250 мл в одной композиции.','cherry',landscape],
      ['detail','The open tab','Открытая банка','The open tab and condensation on the aluminum rim.','Открытый язычок и капли конденсата на кромке банки.','cherry']
    ],
    films:[
      ['launch','Vyra · Vertical launch','Vyra · Вертикальный ролик',story,'launch-poster']
    ]
  },
  {
    key:'vela',folder:'vela',id:'furniture',detail:'case-vela.html',cover:'hero',base:'chalk',pair:'ink',
    title:['Vela 02','Vela 02'],medium:['Lighting · Interiors','Свет · Интерьеры'],
    label:['Stone & light','Камень и свет'],
    line:['Two material options, a day-to-night room and a working 3D preview.','Два варианта отделки, интерьер днём и вечером и интерактивная 3D-модель.'],
    labels:[['Chalk','Светлый'],['Ink','Тёмный']],
    intent:['catalog','campaign','motion','control','spatial'],proof:['vela'],files:['vela.glb'],
    groups:[
      [['Vela · The arch','Vela · Арка'],['hero','detail']],
      [['Chalk & Ink','Две отделки'],['chalk','ink']],
      [['Three elevations','Три проекции'],['front','side','rear']],
      [['Ink · Three elevations','Ink · Три проекции'],['front-ink','side-ink','rear-ink']],
      [['Arc & Vela','Arc и Vela'],['pair']],
      [['Room light','Свет в интерьере'],['day','night']],
      [['From the scene','Из сцены'],['matte','depth','story']]
    ],
    stills:[
      ['hero','Vela 02','Vela 02','A ridged opal shade suspended inside a stone arch.','Рифлёный плафон из опалового стекла внутри каменной арки.','chalk',landscape],
      ['chalk','Chalk · Travertine','Chalk · Травертин','A pale stone lamp with a brass dial, shown in a studio render.','Светлый каменный светильник с латунной ручкой в студийной сцене.'],
      ['ink','Ink · Dark stone','Ink · Тёмный камень','A charcoal-blue stone finish with warm copper details.','Тёмный камень с синим оттенком и тёплыми медными деталями.','chalk'],
      ['front','Front elevation','Вид спереди','A front view of the arched lamp and dial.','Вид спереди на арку и ручку светильника.','chalk'],
      ['side','Side elevation','Вид сбоку','A side angle showing the depth of the arch.','Боковой ракурс, в котором видна глубина арки.','chalk'],
      ['rear','Rear elevation','Вид сзади','The back of the lamp and its plinth.','Светильник и основание с обратной стороны.','chalk'],
      ['front-ink','Ink · Front','Ink · Спереди','Dark stone lamp viewed from the front.','Светильник из тёмного камня спереди.','front'],
      ['side-ink','Ink · Side','Ink · Сбоку','The dark stone arch in profile.','Тёмная каменная арка в профиль.','side'],
      ['rear-ink','Ink · Back','Ink · Сзади','The back of the dark stone lamp.','Светильник из тёмного камня сзади.','rear'],
      ['pair','Arc & Vela','Arc и Vela','The walnut chair and stone lamp together in one interior.','Кресло из ореха и каменный светильник в одном интерьере.','hero',landscape],
      ['day','Daylight','Дневной свет','The lamp set in a room in daylight.','Светильник в интерьере при дневном свете.','chalk',landscape],
      ['night','Evening','Вечер','A matched interior view after dark, with the lamp lit.','Тот же интерьер вечером с включённым светильником.','day',landscape],
      ['detail','Material detail','Материал крупно','Close-up of the different surfaces of Vela 02.','Поверхности Vela 02 крупным планом.','chalk',landscape],
      ['story','Story · 9:16','Сторис · 9:16','A separate portrait composition for Vela 02.','Отдельная вертикальная композиция для Vela 02.','hero',story],
      ['matte','Fixture matte','Маска светильника','White marks the visible lamp, including the shade and dial.','Белым выделен видимый силуэт, включая плафон и ручку.','chalk'],
      ['depth','Depth pass','Карта глубины','Distance from the camera, with closer parts shown lighter.','Расстояние от камеры, ближние поверхности светлее.','chalk']
    ],
    films:[
      ['spin','Vela · Studio turn','Vela · Студийный оборот',portrait,'spin'],
      ['dimmer','Vela · Dimming','Vela · Регулировка света',landscape,'dimmer'],
      ['story','Vela · Vertical cut','Vela · Вертикальный монтаж',story,'story-poster']
    ]
  },
  {
    key:'rollout',sound:true,folder:'rollout',id:'food-design',detail:'case-tart-oclock.html',cover:'feed',base:'feed',pair:'feed-alternative',
    title:['Tart o’clock','Время тарта'],medium:['Café · Campaign design','Кафе · Дизайн кампании'],
    label:['Lunetta · Campaign','Lunetta · Кампания'],
    line:['A café special from portrait feed to a menu board and an A3 poster, in two languages.','Предложение кафе для ленты, экрана и плаката А3 на двух языках.'],
    labels:[['A','А'],['B','Б']],
    intent:['campaign','motion','print'],files:['editorial.pdf','editorial-ru.pdf'],
    groups:[
      [['Lunetta · Two headlines','Lunetta · Два заголовка'],['feed','feed-alternative']],
      [['The carousel','Карусель'],['feed-2','feed-3']],
      [['Story, screen & poster','Сторис, экран и плакат'],['story','sign','editorial']]
    ],
    references:[
      ['feed-base','Feed · Background','Лента · Основа','The original feed composition, without typography.','Основа публикации в ленте без типографики.',null,portrait],
      ['story-base','Story · Background','Сторис · Основа','A vertical café still before the text layout.','Вертикальный кадр кафе до добавления текста.',null,story],
      ['sign-base','Screen · Background','Экран · Основа','A wide image of the café special without lettering.','Горизонтальный кадр предложения кафе без надписей.',null,wide],
      ['editorial-base','Poster · Background','Плакат · Основа','The poster composition before typography.','Композиция плаката до добавления текста.',null,[297,420]]
    ],
    stills:[
      ['feed','A · Tart o’clock','А · Время тарта','A portrait feed advertisement for a tart and latte at Lunetta.','Вертикальная публикация о предложении Lunetta: тарт и латте.','feed-base',portrait,true],
      ['feed-alternative','B · Save €1','Б · Экономия 1 €','The same layout with a savings-first headline.','Та же вёрстка с заголовком о выгоде.','feed',portrait,true],
      ['feed-2','First, a bite.','Сначала тарт.','Close-up of the toasted meringue, lemon curd and butter crust.','Меренга с золотистой корочкой, лимонный крем и песочная основа крупным планом.','feed',portrait,true],
      ['feed-3','Then, a sip.','Затем латте.','A rosetta in a matte ceramic cup beside the €9.50 pairing offer.','Розетта в матовой чашке и предложение за 9,50 €.','feed',portrait,true],
      ['story','Story · 9:16','Сторис · 9:16','Tall café campaign with room around the central message.','Высокий формат с отступами вокруг главного сообщения.','story-base',story,true],
      ['sign','Menu board · 16:9','Экран меню · 16:9','An in-store menu screen for the tart and latte pairing.','Экранное меню кафе с предложением тарта и латте.','sign-base',wide,true],
      ['editorial','A3 poster','Плакат А3','The print poster for the café special.','Печатный плакат о предложении кафе.','editorial-base',[297,420],true]
    ],
    films:[
      ['break','Lunetta · Tart o’clock','Lunetta · Время тарта',story,'break-poster',true]
    ]
  }
];
