// Раскадровка «А что если тебя зовут Диана?» — тайминги из words.json
const D = { shirt: '#8E5BE8', style: 'long', hair: '#3A2416', clip: true };      // героиня
const D2 = { shirt: '#3BB273', style: 'long', hair: '#C98A3A' };                  // вторая Диана
const BOY = { shirt: '#2F6FE4', style: 'spiky', hair: '#6B3E1F' };
const GIRL = { shirt: '#FF5D8F', style: 'bob', hair: '#E0A030' };
const MOM = { shirt: '#E5294A', style: 'bun', hair: '#6B3E1F', mouth: 'yell' };
const GRAN = { shirt: '#5B8DEF', style: 'bun', hair: '#BDBDBD', specs: true, mouth: 'yell' };
const ground = (y, c = '#8BCB6A') => `<div class="abs" style="left:0;right:0;top:${y}px;bottom:0;background:${c};border-top:9px solid #111"></div>`;

// 1. «А что, если тебя зовут Диана?»
scene(0, 2.5, '#FFD83D', rays('#FFE77A', 540, 1150) +
  T(0.05, 'А что если…', 't-black', 540, 200, 62, -4) +
  BIG(wt('тебя'), 'тебя зовут', 335, 84) +
  E(wt('Диана') - 0.1, 150, 470, `<div class="badge"><div class="bh">МЕНЯ ЗОВУТ</div><div class="big bn">ДИАНА</div></div>`) +
  P(0, { ...D, mouth: 'shock', arms: 'up', sweat: true }, 340, 960, 2.0, { anim: 'none' }), 0);

// 2. «Поздравляем. Ты богиня. Правда, богиня охоты.»
scene(2.5, 5.75, '#B79CF2', rays('#C8B3F7', 540, 1100) +
  T(2.6, 'Поздравляем!', 't-yellow', 540, 190, 64, -3) +
  T(wt('богиня', 3), 'ты богиня', 't-black', 540, 330, 76, 2) +
  svgEl(wt('богиня', 3), 400, 520, 280, 280, '-140 -140 280 280',
    `<path d="M0 -90 A90 90 0 1 0 0 90 A120 120 0 0 1 0 -90Z" fill="#FFD83D" stroke="#111" stroke-width="9" stroke-linejoin="round"/>`) +
  P(2.5, { ...D, mouth: 'smile', arms: 'up' }, 340, 850, 2.0, { anim: 'none', until: wt('богиня', 4.5) }) +
  P(wt('богиня', 4.5), { ...D, mouth: 'smirk', arms: 'hold', bow: true }, 340, 850, 2.0, { anim: 'none' }) +
  T(wt('охоты'), '…охоты', 't-red', 820, 720, 58, 6), 0);

// 3. «Если Диана опаздывает — она не опаздывает. Она охотится.»
scene(5.75, 10.15, '#CFE6F5',
  `<div class="abs" style="left:80px;top:430px;width:920px;height:640px;background:#F6E7D2;border:9px solid #111;border-radius:12px"></div>
   <div class="abs awning" style="left:50px;top:400px;width:980px;height:120px"></div>
   <div class="abs big" style="left:80px;top:540px;width:920px;font-size:70px">КАФЕ</div>
   <div class="abs" style="left:640px;top:680px;width:260px;height:390px;background:#7FC8F8;border:9px solid #111;border-bottom:none"></div>` +
  ground(1060, '#B9B9C3') +
  P(5.8, { ...BOY, mouth: 'flat', arms: 'hips' }, 90, 760, 1.35, { anim: 'none' }) +
  P(5.8, { ...GIRL, mouth: 'flat', arms: 'down', lids: true }, 330, 760, 1.35, { anim: 'none' }) +
  svgEl(wt('опаздывает'), 120, 130, 260, 260, '-100 -100 200 200',
    `<circle r="88" fill="#fff" stroke="#111" stroke-width="10"/><path d="M0 0 V-62 M0 0 L44 22" stroke="#111" stroke-width="10" stroke-linecap="round"/><circle r="8" fill="#111"/>`) +
  T(wt('опаздывает') + 0.2, 'опаздывает', 't-red', 730, 230, 60, 5) +
  P(wt('опаздывает', 8), { ...D, mouth: 'smirk', arms: 'hold', bow: true }, 650, 700, 1.5, { anim: 'slideL' }) +
  T(wt('охотится'), 'она охотится', 't-black', 540, 1170, 66, 3), 0);

// 4. ФАКТ #1
factCard(10.15, 11.3, 1, 'имя', 10.6);

// 5. «Тебя никто не может правильно назвать. Дина, Дана, Даяна.»
scene(11.3, 15.75, '#F8D9E4',
  BIG(11.35, 'как тебя<br>зовут?', 180, 96) +
  T(wt('Дина', 13), '<s>ДИНА</s>', 't-white', 230, 520, 66, -8) +
  T(wt('Дана', 13), '<s>ДАНА</s>', 't-white', 830, 600, 66, 7) +
  T(wt('Даяна', 13), '<s>ДАЯНА</s>', 't-white', 540, 760, 70, -3) +
  P(11.3, { ...D, mouth: 'flat', arms: 'down', sweat: true }, 340, 940, 2.0, { anim: 'none' }), 1);

// 6. «Бабушка в поликлинике упорно зовёт тебя Динарой.»
scene(15.75, 18.65, '#DDEFE6',
  `<div class="abs sign" style="left:240px;top:180px;width:600px">+ РЕГИСТРАТУРА</div>` +
  P(15.8, { ...GRAN, mouth: 'flat' }, 130, 560, 1.6, { anim: 'none', until: wt('Динарой') }) +
  P(wt('Динарой'), GRAN, 130, 560, 1.6, { anim: 'none' }) +
  `<div class="abs" style="left:0;top:960px;width:760px;height:600px;background:#C98B55;border:9px solid #111"></div>` +
  P(15.8, { ...D, mouth: 'shock', arms: 'down' }, 720, 980, 1.5, { anim: 'none' }) +
  T(wt('Динарой') - 0.1, 'ДИНАРА!', 't-yellow', 600, 440, 84, -6) +
  T(wt('упорно'), 'упорно', 't-black', 330, 1100, 54, 3), 1);

// 7. «В кофейне на стакане пишут „Дина“, ты уже не споришь.»
scene(18.65, 22.1, '#F3EBDD',
  svgEl(18.7, 230, 170, 620, 880, '0 0 310 440',
    `<path d="M40 70 H270 L240 430 H70Z" fill="#fff" stroke="#111" stroke-width="10" stroke-linejoin="round"/>
     <path d="M52 180 H258 L248 300 H62Z" fill="#B5651D" stroke="#111" stroke-width="8"/>
     <rect x="24" y="30" width="262" height="48" rx="12" fill="#3A3A44" stroke="#111" stroke-width="10"/>
     <rect x="80" y="8" width="150" height="30" rx="8" fill="#3A3A44" stroke="#111" stroke-width="8"/>`) +
  E(wt('Дина', 19.5), 330, 360, `<div class="hand">Дина</div>`, { anim: 'fade' }) +
  P(18.7, { ...D, mouth: 'flat', arms: 'down', lids: true }, 60, 1020, 1.45, { anim: 'none' }) +
  T(wt('споришь') - 0.3, 'ты не споришь', 't-black', 720, 1150, 54, -3), 1);

// 8. «По средам ты просто Дина.»
scene(22.1, 24.45, '#FFD83D', rays('#FFE77A', 540, 1100) +
  E(22.15, 330, 170, `<div class="cal"><div class="ch">СРЕДА</div><div class="big" style="font-size:150px;margin-top:14px">ср</div></div>`) +
  P(22.2, { ...D, mouth: 'flat', arms: 'down', lids: true, label: 'ДИНА' }, 340, 900, 2.0, { anim: 'none' }) +
  T(wt('просто'), 'просто дина', 't-red', 540, 760, 64, 4), 1);

// 9. ФАКТ #2
factCard(24.45, 26.45, 2, 'рифмы', wt('Рифмы'));

// 10. Рифмы
scene(26.45, 31.4, '#FFF3C4',
  T(26.5, 'рифмы', 't-black', 540, 170, 70, -3) +
  E(26.5, 120, 360, `<div class="card" style="transform:rotate(-3deg)">ДИАНА — <span>С ДИВАНА</span></div>`) +
  E(wt('банана'), 120, 580, `<div class="card" style="transform:rotate(2deg)">ДИАНА — <span>БАНАНА</span></div>`) +
  E(wt('обмана') - 0.6, 120, 800, `<div class="card" style="transform:rotate(-2deg)">ДИАНА — <span>ОБМАНА</span></div>`) +
  P(26.5, { ...D, mouth: 'flat', arms: 'down', lids: true }, 380, 1040, 1.6, { anim: 'none' }), 2);

// 11. «А в третьем классе кто-то придумал „Диван“.»
scene(31.4, 34.05, '#CFE6F5',
  `<div class="abs board" style="left:110px;top:190px;width:860px;height:300px"><div>3 «Б»</div></div>` + ground(1080, '#C98B55') +
  P(31.45, { ...BOY, mouth: 'laugh', arms: 'point' }, 40, 770, 1.15, { anim: 'none' }) +
  P(31.45, { ...GIRL, mouth: 'laugh', arms: 'point' }, 260, 790, 1.1, { anim: 'none' }) +
  P(31.45, { shirt: '#FF9F1C', style: 'spiky', hair: '#222', mouth: 'laugh', arms: 'point' }, 470, 780, 1.12, { anim: 'none' }) +
  P(31.45, { ...D, mouth: 'shock', arms: 'down', sweat: true }, 750, 740, 1.25, { anim: 'none' }) +
  T(wt('диван', 33) - 0.1, 'ДИВАН', 't-red', 820, 630, 64, 6) +
  T(wt('придумал'), 'кто-то придумал', 't-yellow', 540, 520, 52, -3), 2);

// 12. «И всё, ты диван до выпускного.»
scene(34.05, 36.8, '#B79CF2', rays('#C8B3F7', 540, 1100) +
  T(34.1, 'и всё.', 't-black', 540, 190, 66, -3) +
  P(34.1, { ...D, mouth: 'flat', arms: 'down', lids: true, gradcap: true, label: 'ДИВАН' }, 340, 900, 2.0, { anim: 'none' }) +
  T(wt('выпускного'), 'до выпускного', 't-yellow', 540, 330, 70, 3) +
  T(wt('диван', 34.5), 'ДИВАН', 't-red', 820, 780, 58, 8), 2);

// 13. ФАКТ #3
factCard(36.8, 38.75, 3, 'тёзки', wt('Тёски'));

// 14. «В классе всегда две Дианы… вы „Диана Ка“ и „Диана Эм“.»
scene(38.75, 44.88, '#CFE6F5', ground(1240, '#C98B55') +
  BIG(wt('две'), '2 дианы', 180, 120, '#FFD83D') +
  P(38.8, { ...D, mouth: 'smile', arms: 'down' }, 110, 760, 1.7, { anim: 'none' }) +
  P(wt('две') + 0.1, { ...D2, mouth: 'smile', arms: 'down' }, 620, 760, 1.7, { anim: 'pop' }) +
  T(wt('К', 43) - 0.1, 'ДИАНА К.', 't-black', 280, 600, 56, -5) +
  T(wt('М', 43.7) - 0.15, 'ДИАНА М.', 't-red', 790, 600, 56, 5), 3);

// 15. Чат класса: «Диана, скинь домашку» — обе выходят из сети
scene(44.88, 50.9, '#1E1B3A',
  `<div class="abs phone" style="left:170px;top:170px;width:740px;height:1300px"><div class="scr">
     <div class="ph"><div class="av" style="background:#FFD83D">5Б</div><div><div class="pt">Чат 5 «Б»</div><div class="ps">28 участников</div></div></div></div></div>` +
  E(wt('Диана', 46), 236, 440, `<div class="msg"><div class="mn" style="color:#E5294A">Коля</div>Диана, скинь домашку</div>`, { anim: 'pop', origin: '0 50%' }) +
  E(wt('молча'), 300, 640, `<div class="pill">Диана К. теперь не в сети</div>`, { origin: '50% 50%' }) +
  E(wt('выходите'), 300, 730, `<div class="pill">Диана М. теперь не в сети</div>`, { origin: '50% 50%' }) +
  T(wt('сети') - 0.2, 'обе вышли', 't-red', 700, 1000, 62, -5) +
  P(44.9, { ...D, mouth: 'flat', arms: 'phone', phone: true, lids: true }, 40, 1150, 1.3, { anim: 'none' }) +
  P(44.9, { ...D2, mouth: 'flat', arms: 'phone', phone: true, lids: true }, 760, 1150, 1.3, { anim: 'none', flip: true }), 3);

// 16. ФАКТ #4
factCard(50.9, 53.2, 4, 'принцесса', wt('Принцесса'));

// 17. «Каждую Диану хоть раз спросили: „А ты как принцесса Диана?“»
scene(53.2, 57.02, '#CFE6F5', ground(1240) +
  P(53.3, { ...BOY, mouth: 'shock', arms: 'point' }, 90, 810, 1.6, { anim: 'none' }) +
  P(53.3, { ...D, mouth: 'flat', arms: 'down' }, 620, 810, 1.6, { anim: 'none' }) +
  T(wt('А', 55), 'а ты как<br>принцесса диана?', 't-white', 540, 330, 60, -3), 4);

// 18. «И каждая Диана хоть раз ответила „Да“. Без сомнений.»
scene(57.02, 61.1, '#FF8FB8', rays('#FFA8C9', 540, 1100) +
  P(57.05, { ...D, mouth: 'flat', arms: 'down' }, 340, 900, 2.0, { anim: 'none', until: wt('Да', 59) }) +
  P(wt('Да', 59), { ...D, mouth: 'smile', arms: 'hips', crown: true }, 340, 900, 2.0, { anim: 'none' }) +
  BIG(wt('Да', 59), 'ДА.', 230, 260, '#FFD83D') +
  T(wt('сомнений') - 0.3, 'без сомнений', 't-black', 540, 560, 62, -3), 4);

// 19. ФАКТ #5
factCard(61.1, 63.85, 5, 'как зовёт мама', wt('мама') - 0.3);

// 20. «„Дианочка“ — всё хорошо. „Дианка“ — надо что-то сделать.»
const lamp = (at, cy, c) => svgEl(at, 90, cy, 220, 220, '-110 -110 220 220', `<circle r="88" fill="${c}" stroke="#111" stroke-width="8"/><circle cx="-30" cy="-34" r="20" fill="#fff" opacity=".6"/>`, { anim: 'fade' });
scene(63.85, 67.96, '#F3EBDD',
  `<div class="abs" style="left:70px;top:200px;width:260px;height:780px;background:#2B2B3A;border:9px solid #111;border-radius:50px"></div>` +
  [230, 460, 690].map(y => svgEl(63.85, 90, y, 220, 220, '-110 -110 220 220', `<circle r="88" fill="#55556A" stroke="#111" stroke-width="8"/>`, { anim: 'none' })).join('') +
  lamp(wt('Дианочка'), 690, '#3BD16F') + lamp(wt('Дианка'), 460, '#FFD83D') +
  T(wt('Дианочка'), '«ДИАНОЧКА»', 't-white', 690, 690, 54, -2) +
  T(wt('хорошо') - 0.2, 'всё хорошо', 't-green', 690, 820, 46, 2) +
  T(wt('Дианка'), '«ДИАНКА»', 't-white', 690, 440, 54, 2) +
  T(wt('надо') , 'надо что-то сделать', 't-yellow', 680, 590, 40, -2) +
  P(63.9, { ...D, mouth: 'smile', arms: 'down' }, 460, 1040, 1.4, { anim: 'none', until: wt('Дианка') }) +
  P(wt('Дианка'), { ...D, mouth: 'shock', arms: 'down', sweat: true }, 460, 1040, 1.4, { anim: 'none' }), 5);

// 21. «„Ди-а-на“, по слогам — беги!»
scene(67.96, 71.1, '#E5294A', rays('#EF4A65', 540, 1100) +
  BIG(67.98, 'ДИ', 170, 190, '#fff') + BIG(wt('А', 68.5), 'А', 380, 190, '#fff') + BIG(wt('На', 69), 'НА', 590, 190, '#fff') +
  T(wt('слогам') - 0.3, 'по слогам', 't-black', 540, 840, 56, -3) +
  P(68, { ...D, mouth: 'shock', arms: 'down', sweat: true }, 360, 1000, 1.6, { anim: 'none', until: wt('Беги') }) +
  P(wt('Беги'), { ...D, mouth: 'shock', arms: 'up', sweat: true }, 360, 1000, 1.6, { anim: 'runR' }) +
  T(wt('Беги'), 'БЕГИ!', 't-yellow', 540, 1000, 110, 6), 5);

// 22. «А если с отчеством — пиши завещание.»
scene(71.1, 73.75, '#141414',
  T(71.15, 'ДИАНА ВИКТОРОВНА!', 't-white', 540, 200, 58, -3) +
  svgEl(wt('пиши'), 250, 420, 580, 760, '0 0 290 380',
    `<path d="M30 20 H260 V350 Q200 330 150 360 Q90 330 30 350Z" fill="#F6E7C1" stroke="#111" stroke-width="9" stroke-linejoin="round"/>
     <text x="145" y="80" font-family="Unbounded" font-weight="900" font-size="26" text-anchor="middle">ЗАВЕЩАНИЕ</text>
     ${[130, 170, 210, 250].map(y => `<path d="M60 ${y} H230" stroke="#B9A77D" stroke-width="8" stroke-linecap="round"/>`).join('')}
     <path d="M200 300 L270 230" stroke="#111" stroke-width="10" stroke-linecap="round"/><path d="M200 300 l-6 14 14 -6z" fill="#111"/>`, { anim: 'drop' }) +
  T(wt('завещание') - 0.1, 'пиши завещание', 't-red', 540, 1230, 60, 3), 5);

// 23. ФАКТ #6
factCard(73.75, 76.25, 6, 'супергерой', wt('Супергерой'));

// 24. «Настоящее имя Чудо-женщины — Диана.»
scene(76.25, 78.85, '#5B8DEF', rays('#79A3F3', 540, 1100) +
  T(76.3, 'настоящее имя<br>чудо-женщины', 't-white', 540, 170, 54, -3) +
  P(76.3, { ...D, mouth: 'smirk', arms: 'hips', cape: '#E5294A' }, 340, 900, 2.0, { anim: 'none' }) +
  BIG(wt('Диана', 77.5), 'ДИАНА', 430, 170, '#FFD83D'), 6);

// 25. «Если Диана решила, что ты не прав — спорить бесполезно. Она уже достала лассо.»
scene(78.85, 84.58, '#F3EBDD', ground(1300, '#B9B9C3') +
  P(78.9, { ...BOY, mouth: 'shock', arms: 'down', sweat: true, shirt: '#FF9F1C' }, 60, 840, 1.5, { anim: 'none' }) +
  P(78.9, { ...D, mouth: 'flat', arms: 'hips', cape: '#E5294A', brows: 'angry' }, 640, 840, 1.5, { anim: 'none', until: wt('лассо') - 0.3 }) +
  P(wt('лассо') - 0.3, { ...D, mouth: 'smirk', arms: 'hold', cape: '#E5294A', brows: 'angry' }, 640, 840, 1.5, { anim: 'none' }) +
  svgEl(wt('лассо') - 0.3, 0, 0, 1080, 1920, '0 0 1080 1920',
    `<ellipse cx="210" cy="1080" rx="190" ry="60" fill="none" stroke="#111" stroke-width="22"/><ellipse cx="210" cy="1080" rx="190" ry="60" fill="none" stroke="#FFD83D" stroke-width="10"/>
     <path d="M396 1070 Q520 980 646 1140" fill="none" stroke="#111" stroke-width="22" stroke-linecap="round"/><path d="M396 1070 Q520 980 646 1140" fill="none" stroke="#FFD83D" stroke-width="10" stroke-linecap="round"/>`, { anim: 'fade' }) +
  T(wt('прав') - 0.1, 'ты не прав', 't-black', 790, 600, 58, 4) +
  T(wt('спорить'), 'спорить бесполезно', 't-red', 540, 220, 60, -3) +
  T(wt('лассо') - 0.1, 'лассо!', 't-yellow', 540, 380, 70, 3), 6);

// 26. «Но самое страшное — в финале.»
scene(84.58, 86.4, '#141414',
  T(84.6, 'но самое страшное', 't-white', 540, 700, 60, -3) +
  BIG(wt('финале'), 'В ФИНАЛЕ', 860, 140, '#FFD83D'), 7);

// 27. «Ты богиня, принцесса и супергерой.»
scene(86.4, 89.6, '#B79CF2', rays('#C8B3F7', 540, 1100) +
  P(86.45, { ...D, mouth: 'smile', arms: 'hold', bow: true, crown: true, cape: '#E5294A' }, 340, 900, 2.0, { anim: 'none' }) +
  T(wt('богиня', 86), 'богиня', 't-yellow', 300, 260, 66, -5) +
  T(wt('принцесса', 87), 'принцесса', 't-white', 760, 420, 62, 4) +
  T(wt('супергерой', 88), 'супергерой', 't-red', 420, 580, 66, -3), 7);

// 28. «А дома всё равно слышишь: „Дианка, вынеси мусор!“»
scene(89.6, 93.2, '#CFE6F5',
  `<div class="abs" style="left:0;top:120px;width:1080px;height:1000px;background:#F2C49B;border-bottom:9px solid #111"></div>
   <div class="abs" style="left:110px;top:300px;width:420px;height:400px;background:#FFF6B0;border:9px solid #111"></div>` +
  P(89.65, MOM, 170, 380, 1.25, { anim: 'none', bob: 0 }) +
  `<div class="abs" style="left:110px;top:700px;width:420px;height:420px;background:#F2C49B;border-top:9px solid #111"></div>
   <div class="abs" style="left:90px;top:690px;width:460px;height:34px;background:#fff;border:9px solid #111"></div>` +
  ground(1110, '#8BCB6A') +
  T(wt('дома'), 'а дома…', 't-black', 800, 230, 56, 4) +
  T(wt('Дианка', 91) - 0.1, 'ДИАНКА,<br>ВЫНЕСИ МУСОР!', 't-yellow', 760, 420, 46, -4) +
  P(89.65, { ...D, mouth: 'flat', arms: 'down', crown: true, cape: '#E5294A', lids: true }, 620, 860, 1.5, { anim: 'none', until: wt('мусор') - 0.2 }) +
  P(wt('мусор') - 0.2, { ...D, mouth: 'flat', arms: 'down', crown: true, cape: '#E5294A', lids: true, bag: true }, 620, 860, 1.5, { anim: 'none' }), 7);

// 29. «А тебя как зовут? Пиши в комментариях.»
scene(93.2, 95.7, '#FFD83D', rays('#FFE77A', 540, 1100) +
  T(93.25, 'а тебя', 't-black', 540, 200, 66, -4) +
  BIG(wt('как', 93.4), 'КАК ЗОВУТ?', 330, 100, '#E5294A') +
  E(wt('Пиши'), 140, 560, `<div class="bubble">ПИШИ В КОММЕНТАРИЯХ</div>`) +
  P(93.25, { ...D, mouth: 'smile', arms: 'wave' }, 340, 950, 1.9, { anim: 'none' }), 7);
