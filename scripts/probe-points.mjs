/* Manually identified details in the final, full-resolution 8-bit RGB masters.
 * Coordinates are zero-based, from the top left. The first is protected; the
 * second is an actual change. Both are independently checked in evidence.py.
 */
export const anchors={
  "air": [
    [
      482,
      192,
      "Collar stitch",
      "Стежок воротника"
    ],
    [
      325,
      446,
      "Orange cord",
      "Оранжевый шнур"
    ]
  ],
  "meringue": [
    [
      874,
      650,
      "Lemon zest",
      "Полоска цедры"
    ],
    [
      652,
      568,
      "Toasted edge",
      "Румяный край"
    ]
  ],
  "vela": [
    [
      982,
      1440,
      "Contact shadow",
      "Контактная тень"
    ],
    [
      285,
      742,
      "Stone arch",
      "Каменная арка"
    ]
  ],
  "pli": [
    [
      399,
      417,
      "Clasp stone",
      "Камень застёжки"
    ],
    [
      428,
      591,
      "Pleated satin",
      "Складка атласа"
    ]
  ],
  "pli-clasp": [
    [
      473,
      562,
      "Belt under the clasp",
      "Пояс в просвете"
    ],
    [
      340,
      596,
      "Clasp stone",
      "Камень застёжки"
    ]
  ],
  "orelle": [
    [
      623,
      1073,
      "Printed letter",
      "Буква на этикетке"
    ],
    [
      1040,
      1199,
      "Tinted glass",
      "Цвет стекла"
    ]
  ],
  "vyra-cherry": [
    [
      208,
      355,
      "Hibiscus",
      "Гибискус"
    ],
    [
      675,
      771,
      "Can lettering",
      "Надпись на банке"
    ]
  ],
  "vyra-peach": [
    [
      1011,
      1098,
      "Jasmine",
      "Жасмин"
    ],
    [
      675,
      771,
      "Can lettering",
      "Надпись на банке"
    ]
  ],
  "vyra-sleeve": [
    [
      675,
      230,
      "Metal rim",
      "Край крышки"
    ],
    [
      675,
      771,
      "Can lettering",
      "Надпись на банке"
    ]
  ]
};
export function scopeMarkup(study,tr,label){
  const pair=anchors[study.id];
  if(pair?.length!==2)throw Error('Missing inspection positions: '+study.id);
  const marker=`<div class="scope-overlay" data-map-layer hidden>
    <canvas width="1" height="1" tabindex="0" role="img"
      ${label('Pixel difference map. Tap or use the arrow keys to inspect a point. Shift moves ten pixels.',
        'Карта изменений. Коснитесь изображения или выберите пиксель стрелками. С клавишей Shift шаг составит десять пикселей.')}></canvas>
    <i aria-hidden="true" data-reticle></i>
  </div>`;
  const panel=`<section class="scope-readings" hidden data-sample-panel ${label('RGB sample','Проба RGB')}>
    <p>${tr('Amber marks pixels that changed. Red would flag a change outside the matte. Tap the map or use the arrow keys.',
      'Янтарным отмечены изменённые пиксели. Красный означал бы правку вне маски. Коснитесь карты или используйте стрелки.')}</p>
    <div class="probe-chips">
      ${pair.map(([x,y,en,ru],n)=>`<button type="button" data-spot="${study.id}" data-x="${x}" data-y="${y}" data-zone="${n?'edit':'held'}" aria-pressed="false">${tr(en,ru)}</button>`).join('')}
    </div>
    <div class="probe-values">
      ${[['input','Base','Основа'],['matte','Matte','Маска'],['output','Output','Итог']].map(([key,en,ru])=>`<figure>
        <div class="sample-tile" aria-hidden="true"><canvas width="35" height="35" data-swatch="${key}"></canvas></div>
        <figcaption>${tr(en,ru)} <b data-reading="${key}"></b></figcaption>
      </figure>`).join('')}
    </div>
    <output class="sample-state" data-sample-state aria-live="polite"></output>
  </section>`;
  return {marker,panel};
}
