// story/plan.mjs — раскадровка ролика «Что если ты бессмертный». Запуск: node story/plan.mjs  -> story/shots.json
// Каждый кадр: K(якорь, параметры, опции). Якорь — время начала фразы (с) или [время, 'слово'] (кадр начинается с этого слова).
import fs from 'node:fs';
import path from 'node:path';
const DIR = path.dirname(new URL(import.meta.url).pathname), PROJ = path.dirname(DIR);
const words = JSON.parse(fs.readFileSync(path.join(PROJ, 'timeline/words.json'), 'utf8')).words;
const VOICE = 1330.57, DURATION = +(VOICE + 1.5).toFixed(2);
const norm = (s) => s.toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]/gu, '');

const plan = [];
const K = (anchor, params, o = {}) => plan.push({ anchor, params, ...o });

// ---------- помощники ----------
const fig = (w) => (x, o = {}) => ({ w, x, ...o });
const A = fig('A'), L = fig('L'), P = fig('P'), D = fig('D'), M = fig('M'), B = fig('B'), X = fig('X'), J = fig('J'), N = fig('N'), R = fig('R'), Y = fig('Y'), W = fig('W'), KG = fig('K'), C = fig('C'), SC = fig('S'), F = fig('F');
const WIDE = (x = 0, y = 0, z = [1, 1.06]) => ({ z, x: [x + 20, x - 20], y });
const MED = (x = 0, y = 170, z = [1.55, 1.63]) => ({ z, x: [x + 16, x - 16], y });
const CLOSE = (x = 0, y = 110, z = [2.3, 2.42]) => ({ z, x: [x + 8, x - 8], y });
const st = (set, so, cam, figs = [], objs = [], more = {}) => ({ tpl: 'st', set, so, cam, s: 1.2, figs, objs, ...more });
const ins = (set, so, objs, more = {}) => ({ tpl: 'st', set, so, blur: 12, cam: { z: [1, 1.05], x: [10, -10], y: 0 }, s: 1.2, figs: [], objs, ...more });
const face = (w, e, set, more = {}) => ({ tpl: 'face', w, e, set, ...more });
const line = (str, set, more = {}) => ({ tpl: 'line', str, set, ...more });
const bp = (name, more = {}) => ({ tpl: 'bp', bp: name, ...more });
const fl = (at, h, more = {}) => ({ at, h, ...more });
const sfx = (...l) => l.map(([at, name, gain = -10, more = {}]) => ({ at, name, gain, ...more }));
const K_ = { kitchen: { mood: 'interiorWarm' }, kitchenN: { mood: 'night' }, living: { mood: 'interiorWarm' }, livingN: { mood: 'interiorWarm', night: true } };
const amb = { roomtone: { name: 'roomtone', gain: -24 }, city: { name: 'city', gain: -26 }, wind: { name: 'wind', gain: -28 }, hum: { name: 'hum', gain: -26 }, murmur: { name: 'murmur', gain: -28 } };

// ---------- каст и помощники «Что если ты бессмертный» ----------
const L2 = fig('L2'), L3 = fig('L3'), L4 = fig('L4'), M2 = fig('M2'), M3 = fig('M3'), P2 = fig('P2'), D2 = fig('D2'), B2 = fig('B2');
const Z = fig('Z'), I = fig('I'), K2 = fig('K2'), K3 = fig('K3'), V = fig('V'), Y2 = fig('Y2'), KM = fig('KM'), H = fig('H'), O = fig('O'), G = fig('G'), U = fig('U'), BOYK = fig('K');
const W0 = (x = 0) => ({ z: [1, 1.05], x: [x + 20, x - 20], y: 0 });          // фигуры всегда одного размера
const th = (str, at = 0, until = 99, more = {}) => ({ str, at, until, ...more });
const say = (str, at = 0, until = 99, more = {}) => ({ str, at, until, ...more });
const amb2 = { room: { name: 'roomtone', gain: -26 }, murmur: { name: 'murmur', gain: -24 }, city: { name: 'city', gain: -26 }, hum: { name: 'hum', gain: -26 }, wind: { name: 'wind', gain: -26 }, rain: { name: 'rain', gain: -24 } };
const BED = (more = {}) => [{ o: 'blanket', x: 120, y: 0, s: 1, w: 300, front: true, color: '#8fb0d8', ...more }];   // одеяло поверх лежащего
const OLD = (x = 0, more = {}) => L4(x, { p: 'lie', lie: -1, y: 95, e: 'smile', ...more });                // старый Лёха на койке
const PICK = (x, y, s = 3, more = {}) => ({ o: 'pick', x, y, s, ...more });
const KIOSK = (more = {}) => ({ pigeons: 0, ...more });

// ================= ХОЛОДНОЕ ОТКРЫТИЕ: ПАЛАТА, 2086 =================
K(0.00, st('ward', { future: true }, W0(), [OLD(0, { e: 'neutral' }), A(-420, { p: 'sit', e: 'sad', f: 1 })], BED()), { in: { type: 'fade', dur: 0.8 }, scene: 'больничная палата, пахнет лекарствами и яблоками', amb: amb2.room });
K(3.86, face('L4', 'neutral', 'ward', { so: { future: true }, fx: 60 }), { scene: 'на кровати лежит седой старик, худой, морщинистый' });
K(5.92, ins('ward', { future: true }, [PICK(0, 260, 5, { cord: true, glow: 0.3 })], { blur: 12 }), { scene: 'потёртый гитарный медиатор на шнурке', sfx: sfx([0.2, 'shimmer', -16]) });
K(10.38, face('L4', 'smile', 'ward', { fx: 240, so: { future: true }, read: { label: 'ЛЁХА', value: '85 ЛЕТ', at: 0.6 } }), { scene: 'Лёха. Ему 85' });
K(13.02, st('ward', { future: true }, W0(), [OLD(0, { e: 'smile', talk: [2.9, 5.5] }), A(-420, { p: 'reach', e: 'sad', f: 1 })], BED()), { scene: 'он держит тебя за руку и улыбается: «Тём, а ты совсем не изменился»' });
K(18.94, ins('ward', { future: true }, [{ o: 'hands', x: 0, y: 160, s: 1.5 }], { blur: 14 }), { scene: 'ты смотришь на свою руку в его руке — ни одной морщины', sfx: sfx([0.3, 'heartbeat', -14]) });
K(23.12, face('A', 'sad', 'ward', { so: { future: true }, side: 1 }), { scene: 'и впервые в жизни тебе хочется постареть' });
K(26.26, { tpl: 'title', set: 'crossing', lines: ['ЧТО ЕСЛИ', 'ТЫ БЕССМЕРТНЫЙ?'] }, { in: { type: 'fade', dur: 0.5 }, bars: 'scope', scene: 'титр: но вернёмся в самое начало', sfx: sfx([0.05, 'stinger', -8]) });

// ================= ПРАВИЛА =================
K(30.00, bp('irules', { ats: [1.4, 2.9, 5.1, 9.2] }), { in: { type: 'zoom', dur: 0.4 }, scene: 'правила: не стареешь, раны заживают, нельзя умереть, остальные — обычные' });

// ================= ДЕКАБРЬ 2026: АВАРИЯ =================
K(42.24, st('crossing', {}, W0(), [A(-600, { p: 'stand', e: 'neutral', f: 1 })], [], { badge: { str: 'ДЕКАБРЬ 2026', at: 0.3 } }), { in: { type: 'dip', dur: 0.5 }, scene: 'декабрь 2026, тебе 25, вечер, гололёд', amb: amb2.wind });
K(48.10, st('crossing', {}, W0(), [A(-700, { walk: { to: -60, at: 0, dur: 3.4, run: true }, e: 'worried' })], [{ o: 'car', x: 1300, y: 0, s: 1.2, path: [[0, [1300, 0]], [3.6, [700, 0]]], flip: true }]), { scene: 'бежишь через дорогу к остановке — опаздываешь на автобус' });
K(51.90, st('crossing', {}, W0(), [A(-60, { p: 'stand', e: [[0, 'neutral'], [2.6, 'shocked']], f: -1, look: [1, 0] })], [{ o: 'car', x: 900, y: 0, s: 1.2, path: [[0, [900, 0]], [4.3, [180, 0]]], ease: 'linear', flip: true }], { tint: 'red' }), { scene: 'машина не успевает затормозить на скользком асфальте', sfx: sfx([0.6, 'carpass', -10], [2.0, 'riser', -12]) });
K(56.46, st('crossing', {}, W0(), [A(-60, { p: [[0, 'fall'], [1.4, 'lie']], lie: [[0, 0], [0.6, 1]], e: 'shocked', jit: [[0, 1], [1.0, 0]] })], [{ o: 'car', x: 420, y: 0, s: 1.2, flip: true }]), { scene: 'удар! подбрасывает, на капот, на дорогу', sfx: sfx([0.05, 'impact', -4], [0.1, 'flash', -8], [1.4, 'hit', -8]) });
K(62.02, face('A', 'shocked', 'crossing', { tilt: 0.35, sh: [[0, 0.4], [2, 0]] }), { scene: 'лежишь на холодном асфальте, внутри что-то хрустит', sfx: sfx([1.6, 'hit', -14], [2.3, 'hit', -16]) });
K(66.42, st('crossing', {}, W0(), [A(-140, { p: 'lie', lie: 1, e: 'sleepy' }), Y2(300, { walk: { to: 120, at: 0.8, dur: 1.4, run: true }, p: 'handsOnHead', e: 'scared', f: -1 }), W(-560, { p: 'handsOnHead', e: 'scared', talk: [0, 1] })], [{ o: 'car', x: 520, y: 0, s: 1.2, flip: true }]), { scene: 'кто-то кричит, водитель выскакивает, бледный как снег', sfx: sfx([0.1, 'stinger', -14]) });
K(71.70, face('A', 'scared', 'crossing', { tilt: 0.35, eyes: [[0, 0], [2, 0.6]] }), { scene: 'а потом хруст повторяется — в обратную сторону', sfx: sfx([0.3, 'hit', -14], [1.0, 'hit', -14]) });
K(75.74, bp('irules', { title: 'ЩЁЛК. ЩЁЛК. ЩЁЛК.', items: ['КОСТИ ВСТАЮТ НА МЕСТО', 'САМИ', '', ''], ats: [0.3, 2.0, 99, 99] }), { scene: 'будто кости встают на место. Сами. Щёлк, щёлк, щёлк', sfx: sfx([2.3, 'tick', -6], [3.5, 'tick', -6], [4.6, 'tick', -6]) });
K(81.56, st('crossing', {}, W0(), [A(-140, { p: [[0, 'sit'], [1.9, 'stand']], e: 'confused' }), Y2(140, { p: 'handsOnHead', e: 'shocked', f: -1 })], [{ o: 'car', x: 520, y: 0, s: 1.2, flip: true }]), { scene: 'через минуту садишься, встаёшь, отряхиваешь куртку', sfx: sfx([2.0, 'swish', -14]) });
K(85.88, face('Y2', 'shocked', 'crossing', { talk: [2.8, 4.2] }), { scene: 'водитель смотрит как на привидение: «Ты… ты как?»' });
K(90.54, face('A', 'confused', 'crossing', { talk: [0, 0.8] }), { scene: '«Нормально», — говоришь ты, сам не веря' });
K(94.04, ins('crossing', {}, [{ o: 'hand', x: 0, y: 260, s: 3, sleeve: '#2e3448' }, { o: 'blood', x: -40, y: 360, s: 1.4, k: 1, when: [0, 2.2] }], { blur: 14, read: { value: 'НИ ЦАРАПИНЫ', at: 4.6 } }), { scene: 'на куртке дыра, на джинсах кровь, а под ними гладкая кожа', sfx: sfx([2.3, 'shimmer', -14]) });
K(102.38, st('crossing', {}, W0(), [A(200, { walk: { to: 520, at: 0.2, dur: 1.6, run: true }, e: 'happy' })], [], { badge: { str: 'УСПЕЛ', at: 1.6 } }), { scene: 'автобус ты всё-таки успеваешь', sfx: sfx([1.7, 'pop', -12]) });

// ================= ЛЁХА НЕ ВЕРИТ =================
K(104.98, st('kitchen', {}, W0(), [A(-220, { p: 'explain', e: 'worried', talk: [0, 2] }), L(220, { p: 'holdFront', e: 'smirk', f: -1 })], [{ o: 'shawarma', x: 205, y: 150, s: 1.2 }]), { in: { type: 'dip', dur: 0.4 }, scene: 'вечером рассказываешь всё Лёхе; он жуёт шаурму и не верит', amb: amb2.room });
K(110.94, face('L', 'smirk', 'kitchen', { talk: true, objs: [{ o: 'shawarma', x: 420, y: 200, s: 2.4, rot: 0.2 }] }), { scene: '«Тём, тебя просто слегка задело, с перепугу показалось»' });
K(115.14, st('kitchen', {}, W0(), [A(-200, { p: 'holdFront', e: [[0, 'neutral'], [3.2, 'surprised']], blood: 3.3 }), L(220, { p: 'stand', e: 'neutral', f: -1 })], [{ o: 'knife', x: -140, y: 150, s: 1.4 }]), { scene: 'нарезая хлеб, случайно глубоко режешь палец', sfx: sfx([3.1, 'swish', -12]) });
K(119.20, st('kitchen', {}, W0(), [A(-200, { p: 'holdFront', e: 'surprised' }), L(220, { walk: { to: 700, at: 0.3, dur: 1.2, run: true }, e: 'scared', f: 1 })]), { scene: 'кровь! Лёха вскакивает за пластырем', sfx: sfx([0.2, 'stinger', -14]) });
K(121.80, ins('kitchen', {}, [{ o: 'hand', x: 0, y: 240, s: 3.2, sleeve: '#ee7a2b' }, { o: 'blood', x: 30, y: 420, s: 1.2, k: [[0, 1], [1.4, 0.3], [2.4, 0]] }], { blur: 14 }), { scene: 'а когда возвращается — палец целый, чистый', sfx: sfx([1.6, 'shimmer', -12]) });
K(125.24, face('L', 'shocked', 'kitchen', {}), { scene: 'целый, чистый, будто ничего не было' });
K(128.46, st('kitchen', {}, W0(), [A(-200, { p: 'stand', e: 'nervous' }), L(220, { p: 'sit', e: 'shocked', f: -1 })]), { scene: 'Лёха медленно садится и долго молчит' });
K(131.94, face('L', 'smirk', 'kitchen', { talk: [1.2, 6.0] }), { scene: '«Так, значит, теперь просроченный йогурт из твоего холодильника доедаешь ты»', sfx: sfx([5.8, 'pop', -14]) });

// ================= АКСОЛОТЛЬ И МЕДУЗА =================
K(138.86, bp('axolotl', { at: 6.0, ats: [6.5, 7.3, 8.2, 9.6] }), { in: { type: 'zoom', dur: 0.4 }, scene: 'в природе есть те, кто умеет восстанавливать себя: аксолотль' });
K(151.44, bp('jelly', { at: 3.6 }), { scene: 'крошечная медуза превращается обратно в молодую форму' });
K(159.96, bp('jelly', { at: 0, lbl: 'БЕССМЕРТНАЯ МЕДУЗА', risk: 4.0 }), { scene: 'бессмертна только в теории: её могут съесть или погубить болезни' });

// ================= ПЕРВЫЕ ГОДЫ =================
K(169.60, st('dacha', {}, W0(), [A(-300, { p: 'wave', e: 'happy' }), B(80, { p: 'wave', e: 'joy', f: -1 }), D(330, { p: 'stand', e: 'smile', f: -1 })]), { in: { type: 'dip', dur: 0.4 }, scene: 'первые годы: живёшь, работаешь, ездишь к бабушке с дедушкой на дачу' });
K(176.00, st('kiosk', KIOSK(), W0(), [A(-320, { p: 'sit', e: 'happy' }), L(-180, { p: 'sit', e: 'joy', f: -1, talk: [0, 2] })], [{ o: 'shawarma', x: -150, y: 150, s: 1.1 }, { o: 'shawarma', x: -340, y: 150, s: 1.1 }]), { scene: 'ешь Лёхину шаурму', amb: amb2.city });
K(178.62, st('yard', { mood: 'day' }, W0(), [A(0, { p: 'stand', e: 'happy' })], [], { rain: true, badge: { str: 'НИ РАЗУ НЕ ПРОСТУДИЛСЯ', at: 0.3 } }), { scene: 'никогда не болеешь; летом под дождём без зонта', sfx: sfx([0.2, 'rain', -18]) });
K(183.30, st('yard', { mood: 'night' }, W0(), [A(-120, { p: 'stand', e: 'smile' }), M(200, { p: 'explain', e: 'angry', f: -1, talk: [2.6, 4.6] })], [], { flakes: 60 }), { scene: 'зимой в тонкой куртке, мама ругается: простудишься!' });
K(188.30, face('A', 'smirk', 'yard', { so: { mood: 'night' } }), { scene: 'ты не простужаешься' });

// ================= ЭКСПЕРИМЕНТЫ =================
K(190.32, st('sky', { fall: 420 }, W0(), [A(0, { y: 380, p: 'cheer', e: 'joy', jit: 0.2 })], [], { badge: { str: 'ЭКСПЕРИМЕНТЫ', at: 0.3 } }), { in: { type: 'zoom', dur: 0.3 }, scene: 'прыгаешь с парашютом и не раскрываешь до последнего', sfx: sfx([0.2, 'wind', -10], [0.4, 'whoosh', -10]) });
K(196.18, st('sky', { ground: true, fall: 0 }, W0(), [A(0, { p: 'lie', lie: 1, e: 'shocked', jit: [[0, 1.2], [0.8, 0]] })]), { scene: 'падаешь в стог сена с неприятным хрустом', sfx: sfx([0.55, 'impact', -8], [0.9, 'hit', -12]) });
K(198.70, st('sky', { ground: true, fall: 0 }, W0(), [A(-200, { walk: { to: 600, at: 0.5, dur: 3 }, e: 'happy' })], [], { badge: { str: '+5 МИНУТ', at: 0.3 } }), { scene: 'через пять минут идёшь пешком к самолёту' });
K(201.96, face('A', [[0, 'neutral'], [0.8, 'cry']], 'kitchen', { sweat: true, objs: [{ o: 'pepper', x: 420, y: 340, s: 3, rot: 0.3 }], tint: 'red' }), { scene: 'самый острый перец в мире — плачешь, но выживаешь', sfx: sfx([0.8, 'buzz', -14]) });
K(206.36, st('lake', {}, W0(), [A(-500, { p: 'dive', e: 'determined', y: -20, bob: { amp: 8, rate: 1.2 } }), L(300, { p: 'stand', e: 'worried', f: -1 })], [{ o: 'towel', x: 360, y: 150, s: 1.4 }], { badge: { str: 'НОЯБРЬ', at: 0.3 } }), { scene: 'переплываешь холодное озеро в ноябре; Лёха на берегу с полотенцем', amb: amb2.wind });
K(211.62, face('L', 'angry', 'lake', { talk: true, objs: [{ o: 'towel', x: 420, y: 200, s: 3, rot: 0.2 }] }), { scene: '«Тём, ты бессмертный, а не морж! Вылезай, на тебя смотреть холодно!»' });

// ================= 10 ЛЕТ СПУСТЯ =================
K(216.20, line('10 ЛЕТ СПУСТЯ', 'bedroom'), { in: { type: 'dip', dur: 0.5 }, scene: 'а потом проходит 10 лет', sfx: sfx([0.2, 'whoosh', -12]) });
K(218.66, st('bedroom', {}, W0(), [A(-170, { p: 'stand', e: 'neutral', f: 1 }), A(170, { p: 'stand', e: 'neutral', f: -1, alpha: 0.55 })], [{ o: 'mirrorFrame', x: 170, y: 0, s: 1, front: true }], { read: { label: 'ПО ПАСПОРТУ', value: '35', at: 0.4 } }), { scene: 'тебе 35, а в зеркале всё тот же 25-летний парень' });
K(223.22, face('A', 'neutral', 'bedroom', { fx: 240, read: { value: 'НИ ОДНОЙ МОРЩИНЫ', at: 0.3 } }), { scene: 'ни одной морщины, ни одного седого волоса' });
K(226.74, st('wedding', {}, W0(), [L2(-120, { p: 'stand', e: 'joy' }), Z(120, { p: 'stand', e: 'happy', f: -1 })], [], { call: { p: [-120, 330], to: [-420, 560], str: 'ЛЫСИНА', at: 1.2, w: 260 } }), { scene: 'Лёха обзавёлся животом, лысиной на макушке и женой' });
K(231.90, face('A', 'smirk', 'living'), { scene: 'а ты всё такой же' });

// ================= ТЕЛОМЕРЫ =================
K(233.42, bp('telomere', { mode: 'chrom', tipAt: 9.0 }), { in: { type: 'zoom', dur: 0.4 }, scene: 'почему мы стареем: на концах хромосом защитные кончики — теломеры' });
K(247.70, bp('telomere', { mode: 'lace', divAt: [4.4, 6.0, 7.6], stop: 8.6 }), { scene: 'как наконечники на шнурках: с каждым делением короче' });
K(260.04, bp('hayflick', { at: 4.0, end: 10.1 }), { scene: 'Леонард Хейфлик: клетки делятся около 50 раз. Потом всё' });

// ================= 38: ПОДОЗРЕНИЯ =================
K(271.85, st('yard', { mood: 'day' }, W0(), [A(-100, { p: 'stand', e: 'nervous' }), N(260, { p: 'talk', e: 'smirk', f: -1, think: th('НАВЕРНОЕ, УКОЛЫ', 2.6, 99, { dy: 190, w: 280 }) }), O(470, { p: 'stand', e: 'confused', f: -1 })], [], { badge: { str: 'ТЕБЕ 38', at: 0.3 } }), { scene: 'в 38 начинаются проблемы; соседи судачат: уколы' });
K(277.54, st('office', {}, W0(), [A(-160, { p: 'stand', e: 'nervous' }), C(160, { p: 'explain', e: 'smile', f: -1, say: say('КАКОЙ СЕКРЕТ?', 0.4, 99, { w: 260 }) })]), { scene: 'на работе коллега спрашивает, какой у тебя секрет' });
K(280.34, st('cafe2', { table: false }, W0(), [A(-160, { p: 'holdFront', e: 'nervous', prop: 'paper' }), SC(180, { p: 'holdFront', e: 'confused', f: -1, prop: 'paper' })], [], { call: { p: [180, 330], to: [460, 560], str: 'ГОД РОЖДЕНИЯ: 2001', at: 1.0, w: 420 } }), { scene: 'продавщица долго сверяет год рождения с твоим лицом' });
K(286.06, face('S', 'angry', 'cafe2', {}), { scene: 'и очень подозрительно смотрит' });

// ================= КИРПИЧИ =================
K(288.30, st('site', { hook: 650 }, W0(), [A(-120, { p: 'stand', e: 'neutral' }), W(160, { p: 'stand', e: 'neutral', f: -1 })], [{ o: 'bricks', x: 100, y: 650, s: 1.3, path: [[0, [500, 650]], [3.0, [100, 650]]] }]), { in: { type: 'dip', dur: 0.4 }, scene: 'однажды кран на соседней стройке роняет поддон с кирпичами', amb: amb2.city });
K(294.42, st('site', { hook: 650 }, W0(), [A(-120, { p: [[0, 'reach'], [1.2, 'fall']], e: 'determined' }), W(160, { p: 'fall', e: 'scared', f: -1, dx: [[0, 0], [0.6, 260]] })], [{ o: 'bricks', x: 0, y: 0, s: 1.3, path: [[0.6, [0, 650]], [1.3, [-100, 60]]], ease: 'in', rot: 0.5 }]), { scene: 'ты отталкиваешь прохожую, и кирпичи падают на тебя', sfx: sfx([1.25, 'impact', -4], [1.3, 'hit', -8]) });
K(297.90, ins('hospital', {}, [{ o: 'xray', x: -260, y: 60, s: 2.1, broken: true, label: 'СНИМОК 1' }, { o: 'xray', x: 260, y: 60, s: 2.1, label: 'ЧЕРЕЗ 30 МИН', when: [3.0, 99] }], { blur: 10 }), { scene: 'скорая; рентген: сломанные кости — а через полчаса целые', sfx: sfx([3.0, 'shimmer', -12]) });
K(305.92, st('hospital', {}, W0(), [A(-300, { p: 'sit', e: 'nervous' }), H(240, { walk: { to: 60, at: 0.2, dur: 2 }, p: 'stand', e: 'smile', f: -1 })]), { scene: 'вечером приходит человек в белом халате, не похожий на врача' });
K(311.28, face('H', 'smirk', 'hospital', { talk: true, tint: 'cold' }), { scene: '«Очень интересный случай. Мы хотели бы провести исследования. Подольше. В нашем институте»', sfx: sfx([5.0, 'stinger', -12]) });
K(319.96, st('stairwell', { mood: 'night' }, W0(), [A(-200, { p: [[0, 'jump'], [0.8, 'crouch'], [1.6, 'stand']], fl: { at: 0, dur: 0.1, until: 0.4, h: 260 }, e: 'determined' })], [], { badge: { str: '2-Й ЭТАЖ', at: 0.3 } }), { in: { type: 'dip', dur: 0.4 }, scene: 'ночью уходишь из больницы через окно второго этажа', sfx: sfx([0.6, 'impact', -10]) });
K(323.56, st('road', { mood: 'night', speed: 0 }, W0(), [A(-600, { walk: { to: 500, at: 0, dur: 3.4, run: true }, e: [[0, 'cry'], [2, 'determined']] })]), { scene: 'ломаешь лодыжку — заживает, пока добегаешь до забора', sfx: sfx([0.3, 'hit', -10]) });
K(327.80, st('carIn', { mood: 'night' }, W0(), [A(-160, { p: 'sit', e: 'sad', f: 1 }), L2(160, { p: 'sit', e: 'worried', f: 1 })]), { scene: 'Лёха ждёт на машине за углом; едете молча' });
K(331.28, face('L2', 'worried', 'carIn', { so: { mood: 'night' }, talk: [0.2, 4.5] }), { scene: '«Тём, тебе надо исчезнуть. Хотя бы на время»' });
K(335.96, face('A', 'sad', 'carIn', { so: { mood: 'night' }, side: 1 }), { scene: 'ты понимаешь, что он прав' });
K(338.68, line(['НЕ СТАРЕЕШЬ И НЕ УМИРАЕШЬ —', 'СТАНОВИШЬСЯ ЭКСПЕРИМЕНТОМ'], 'lab', { colors: ['cream', 'red'], at: [0.3, 2.4] }), { scene: 'такой человек быстро становится чьим-то экспериментом' });
K(344.56, line(['САМОЕ СТРАШНОЕ —', 'НЕ УЧЁНЫЕ И НЕ ВРЕМЯ.', 'ПРОЩАНИЕ'], 'farewell', { colors: ['cream', 'cream', 'red'], at: [0.3, 3.4, 6.6] }), { scene: 'самое страшное в бессмертии — прощание', sfx: sfx([6.6, 'stinger', -10]) });

// ================= ЖИЗНЬ В БЕГАХ =================
K(352.88, st('station', {}, W0(), [A(-300, { walk: { to: 300, at: 0.2, dur: 2.6 }, e: 'neutral', prop: 'paper' })], [], { badge: { str: [[0, 'ДРУГОЙ ГОРОД'], [1.6, 'ЕЩЁ ОДИН']], at: 0.3 } }), { in: { type: 'dip', dur: 0.4 }, scene: 'переезжаешь в другой город, потом в третий' });
K(355.98, bp('irules', { title: 'КАЖДЫЕ 8–10 ЛЕТ', items: ['НОВАЯ РАБОТА', 'НОВАЯ КВАРТИРА', 'НОВЫЕ ЗНАКОМЫЕ', 'НЕ ФОТОГРАФИРОВАТЬСЯ'], ats: [0.6, 1.6, 2.6, 5.0] }), { scene: 'меняешь работу, квартиру, круг знакомых; учишься не фотографироваться' });
K(366.56, st('dacha', {}, W0(), [A(-420, { p: 'wave', e: 'happy' }), M(-150, { p: 'wave', e: 'joy', f: -1 }), P(80, { p: 'stand', e: 'smile', f: -1 }), B(300, { p: 'stand', e: 'happy', f: -1 }), D(520, { p: 'stand', e: 'smile', f: -1 })]), { scene: 'но каждые выходные возвращаешься к маме с папой, бабушке с дедушкой' });
K(372.00, st('cafe2', {}, W0(), [A(-300, { p: 'stand', e: 'nervous' }), L2(-60, { p: 'explain', e: 'smirk', f: 1, talk: [3.6, 7.4] }), G(220, { p: 'stand', e: 'smile', f: -1 }), U(440, { p: 'stand', e: 'neutral', f: -1 })]), { scene: '«А это Тёма, сын моего лучшего друга, вылитый отец»', amb: amb2.murmur });

// ================= ПРАВДА РОДИТЕЛЯМ =================
K(379.76, st('kitchen', { mood: 'night' }, W0(), [A(-260, { p: 'sit', e: 'nervous' }), M2(20, { p: 'sit', e: 'thinking', f: -1 }), P2(260, { p: 'sit', e: 'neutral', f: -1 })], [], { read: { label: 'ПО ПАСПОРТУ', value: '40', at: 2.6 } }), { in: { type: 'dip', dur: 0.4 }, scene: 'родителям рассказываешь правду в 40 — точнее, в 40 по паспорту', amb: amb2.room });
K(384.36, face('M2', 'thinking', 'kitchen', { so: { mood: 'night' } }), { scene: 'мама давно замечала: сын не меняется, когда все вокруг меняются' });
K(390.00, face('M2', 'determined', 'kitchen', { so: { mood: 'night' }, talk: [2.6, 5.2] }), { scene: 'кладёт вилку: «Тёма, хватит, рассказывай»', sfx: sfx([1.9, 'blip', -10]) });
K(396.20, st('kitchen', { mood: 'night' }, W0(), [A(-260, { p: 'explain', e: 'worried', talk: true }), M2(20, { p: 'sit', e: 'worried', f: -1 }), P2(260, { p: 'sit', e: 'shocked', f: -1 })], [], { badge: { str: [[0, 'ГОЛОЛЁД'], [1.6, 'КИРПИЧИ'], [3.0, 'БОЛЬНИЦА']], at: 0.4 } }), { scene: 'ты рассказываешь: машина на гололёде, кирпичи, больница' });
K(401.24, st('balcony', {}, W0(), [P2(0, { p: 'crossArms', e: 'sad', f: 1 })], [], { badge: { str: '30 МИНУТ', at: 2.6 } }), { scene: 'папа долго молчит, уходит на балкон и стоит там полчаса', amb: amb2.wind });
K(406.40, st('kitchen', { mood: 'night' }, W0(), [A(-120, { p: 'sit', e: 'sad' }), M2(120, { p: 'reach', e: 'cry', f: -1 })]), { scene: 'мама берёт твоё лицо в ладони, как в детстве' });
K(411.14, face('M2', 'cry', 'kitchen', { so: { mood: 'night' }, talk: [0.2, 3.6] }), { scene: '«Значит, я никогда не увижу тебя старым»' });
K(415.18, face('M2', 'smile', 'kitchen', { so: { mood: 'night' }, talk: [0, 3.8] }), { scene: '«Ну и ладно. Зато ты всегда будешь моим маленьким» — и смеётся сквозь слёзы' });

// ================= ДЕДУШКА =================
K(421.88, st('dacha', { mood: 'golden' }, W0(), [D2(0, { p: 'sit', e: 'smile', f: 1 })], [], { badge: { str: '2036', at: 0.3 } }), { in: { type: 'dip', dur: 0.6 }, scene: 'первым уходит дедушка, в 2036, ему 90', amb: amb2.wind });
K(427.00, st('dacha', { mood: 'dusk' }, W0(-200), [D2(-200, { p: 'sit', e: 'smile', f: 1 })], [], { tint: 'memory' }), { scene: 'тихо, во сне, после вечера на крыльце и заката' });
K(434.34, st('dacha', { mood: 'day' }, W0(), [A(-500, { walk: { to: -100, at: 0, dur: 2.4 }, e: 'sad' })]), { scene: 'ты приезжаешь на рассвете' });
K(437.00, face('D2', 'sleepy', 'dacha', { noBlink: true, tint: 'memory' }), { scene: 'дед лежит спокойный, с улыбкой, будто досматривает хороший сон' });
K(441.86, st('farewell', {}, W0(), [A(-300, { p: 'sad', e: 'sad' }), M2(-60, { p: 'sad', e: 'cry' }), O(220, { p: 'stand', e: 'confused', f: -1, think: th('КТО ЭТОТ ПАРЕНЬ?', 1.4, 99, { w: 280 }) }), X(460, { p: 'stand', e: 'neutral', f: -1 })], [{ o: 'flowers', x: 0, y: 0, s: 1.4 }]), { scene: 'на похоронах родственники спрашивают: кто этот молодой парень?', amb: amb2.rain });
K(446.62, face('M2', 'sad', 'farewell', { fx: 240, talk: [0, 1.4], read: { value: '«ВНУК»', at: 0.8 } }), { scene: 'мама говорит: «Внук». Никто не задаёт лишних вопросов' });
K(450.74, face('A', 'sad', 'farewell', { fx: 240, read: { label: 'НА ВИД', value: '25', at: 0.5 } }), { scene: 'по их мнению, тебе около 25 — как и должно быть внуку' });

// ================= БАБУШКА =================
K(455.82, st('izba', {}, W0(), [B2(-120, { p: 'sit', e: 'smile', f: 1 }), A(140, { p: 'sit', e: 'sad', f: -1 })], [], { badge: { str: 'ЧЕРЕЗ ГОД', at: 0.3 } }), { in: { type: 'dip', dur: 0.4 }, scene: 'бабушка уходит через год; перед этим держит тебя за руку' });
K(459.40, face('B2', 'smile', 'izba', { talk: [1.6, 10.0] }), { scene: '«Тёмочка, я ведь всё вижу. Ты не меняешься. Я не знаю, что с тобой, и знать не хочу»' });
K(467.98, face('B2', 'determined', 'izba', { talk: [0, 1.6] }), { scene: '«Только обещай мне одно»' });
K(469.68, face('A', 'sad', 'izba', { talk: [0, 0.8], side: 1 }), { scene: '«Что, бабуль?»' });
K(470.80, face('B2', 'smile', 'izba', { talk: [0, 6.4], ringsOn: '#ffd47e' }), { scene: '«Живи. Не прячься от жизни. Ты теперь за всех нас её доживать будешь»', sfx: sfx([0.2, 'shimmer', -16]) });
K(477.44, st('izba', {}, W0(), [B2(-120, { p: 'sit', e: 'sleepy', f: 1 }), A(140, { p: 'sit', e: 'cry', f: -1 })], [], { tint: 'memory' }), { scene: 'ты обещаешь, ещё не понимая, что это значит' });

// ================= ЖАННА КАЛЬМАН =================
K(482.86, st('library', {}, W0(), [O(0, { p: 'sit', e: 'smile', f: 1 })], [], { badge: { str: 'ЖАННА КАЛЬМАН', at: 0.3 } }), { in: { type: 'dip', dur: 0.4 }, scene: 'самый долгоживущий человек — француженка Жанна Кальман' });
K(490.76, bp('calment', { at: 0.3, ev: [[5.6, 'ВАН ГОГ В ЛАВКЕ ДЯДИ', 0.12], [11.0, 'ПОЧТИ XXI ВЕК', 0.97]] }), { in: { type: 'zoom', dur: 0.4 }, scene: '1875 — 122 года; видела Ван Гога; дожила почти до XXI века' });
K(504.36, line(['ПЕРЕЖИЛА МУЖА, ДОЧЬ', 'И ДАЖЕ ВНУКА'], 'library', { colors: ['cream', 'red'], at: [0.3, 2.3] }), { scene: 'пережила мужа, дочь и даже внука' });
K(508.72, line(['«У МЕНЯ ВСЕГО ОДНА МОРЩИНА,', 'И Я НА НЕЙ СИЖУ»'], 'library', { colors: ['cream', 'gold'], at: [2.0, 4.0] }), { scene: '«одна морщина, и я на ней сижу»', sfx: sfx([4.2, 'pop', -14]) });

// ================= МАМА И ПАПА СТАРЕЮТ =================
K(515.98, st('living', {}, W0(), [A(-200, { p: 'stand', e: 'smile' }), M3(60, { p: 'reach', e: 'happy', f: -1 }), P2(300, { p: 'sit', e: 'smile', f: -1 })], [], { badge: { str: 'КАЖДЫЕ ВЫХОДНЫЕ', at: 0.3 } }), { in: { type: 'dip', dur: 0.4 }, scene: 'годы идут, мама с папой стареют; мама гладит по щеке' });
K(524.76, face('M3', 'joy', 'living', { talk: [0, 2.6] }), { scene: '«Сынок, ты мне скоро во внуки годишься»' });
K(527.80, st('living', {}, W0(), [A(-160, { p: 'sit', e: 'thinking' }), P2(160, { p: 'explain', e: 'happy', f: -1, talk: [0, 1.5] })], [{ o: 'chess', x: 0, y: 110, s: 1.6 }]), { scene: 'папа учит тебя играть в шахматы' });
K(529.78, st('living', {}, W0(), [A(-160, { p: 'sit', e: 'smirk' }), P2(160, { p: 'crossArms', e: 'angry', f: -1, talk: [1.8, 4.0] })], [{ o: 'chess', x: 0, y: 110, s: 1.6 }], { badge: { str: 'ЧЕРЕЗ 15 ЛЕТ', at: 0.3 } }), { scene: 'через 15 лет он всё время проигрывает и ворчит, что ты жульничаешь' });
K(534.38, face('A', 'smirk', 'living', { fx: 240, read: { label: 'ТРЕНИРОВОК', value: '∞', at: 2.4 } }), { scene: 'ты не жульничаешь — просто было очень много времени на тренировки' });
K(539.56, st('farewell', { rain: true }, W0(), [A(0, { p: 'sad', e: 'sad' })], [{ o: 'flowers', x: 200, y: 0, s: 1.4 }], { badge: { str: [[0, '2061'], [2.6, '2064']], at: 0.3 } }), { in: { type: 'dip', dur: 0.6 }, scene: 'папа уходит в 2061, мама — через три года', amb: amb2.rain });
K(544.86, st('ward', {}, W0(), [M3(0, { p: 'lie', lie: -1, y: 95, e: 'smile' }), A(-420, { p: 'sit', e: 'sad', f: 1 })], BED({ color: '#d8b8c8' })), { in: { type: 'dip', dur: 0.4 }, scene: 'последнее, что она говорит, держа тебя за руку', amb: amb2.room });
K(548.36, face('M3', 'smile', 'ward', { talk: [0, 11.0], tint: 'memory' }), { scene: '«Я всю жизнь боялась пережить своего ребёнка. А ты подарил мне то, чего не может подарить никто. Я точно знаю, что ты будешь жить»' });
K(559.24, st('ward', { mood: 'night' }, W0(), [M3(0, { p: 'lie', lie: -1, y: 95, e: 'sleepy' }), A(-420, { p: 'sit', e: 'cry', f: 1 })], BED({ color: '#d8b8c8' })), { scene: 'сидишь у её кровати всю ночь и плачешь как никогда' });
K(563.30, face('A', 'cry', 'ward', { so: { mood: 'night' }, side: 1 }), { scene: 'впервые за многие годы плачешь так, как не плакал никогда' });

// ================= МИР МЕНЯЕТСЯ =================
K(567.72, st('future', {}, W0(), [A(0, { p: 'stand', e: 'awe' })], [], { badge: { str: '2070-Е', at: 0.3 } }), { in: { type: 'fade', dur: 0.6 }, scene: 'мир меняется: машины ездят сами', sfx: sfx([0.4, 'whoosh', -14]) });
K(571.40, face('A', 'surprised', 'future', { objs: [{ o: 'arglasses', x: 0, y: 110, s: 3.5 }] }), { scene: 'новости приходят прямо в очки', sfx: sfx([0.4, 'blip', -12]) });
K(573.54, st('mars', {}, W0(), [KM(-200, { p: 'wave', e: 'joy' })], [{ o: 'rocket', x: 400, y: 0, s: 1.6, path: [[0, [400, 0]], [4.6, [400, 900]]], ease: 'in', fire: true }], { badge: { str: 'МАРС', at: 0.3 } }), { scene: 'люди летают на Марс — исследователи, потом поселенцы', sfx: sfx([0.3, 'riser', -12]) });
K(578.54, bp('irules', { title: 'ПРОФЕССИИ', items: ['ПОЛОВИНА ИСЧЕЗЛА', 'НОВЫЕ — НЕПОНЯТНЫ', 'ПЕРЕУЧИВАЕШЬСЯ В 30-Й РАЗ', ''], ats: [0.4, 3.0, 5.3, 99] }), { scene: 'половина профессий исчезает; ты в 30-й раз переучиваешься' });
K(585.96, st('office', {}, W0(), [A(-200, { p: 'explain', e: 'happy', talk: [0, 3] }), U(80, { p: 'stand', e: 'confused', f: -1, think: th('ФЛЕШКА?', 2.8, 99, { w: 200 }) }), G(320, { p: 'stand', e: 'confused', f: -1, think: th('ЗАРЯДКА?', 4.6, 99, { w: 200 }) })]), { scene: 'молодые коллеги удивляются древним словам «флешка» и «зарядка»' });

// ================= ЛЁХА ОСТАЁТСЯ =================
K(594.16, face('L3', 'smile', 'living'), { in: { type: 'dip', dur: 0.4 }, scene: 'и только Лёха остаётся; стареет медленно и смешно' });
K(599.04, st('yard', { mood: 'day' }, W0(), [L3(0, { p: 'explain', e: 'angry', talk: [2.2, 4.0] }), U(320, { p: 'phone', prop: 'phone', e: 'neutral', f: -1 }), G(520, { p: 'stand', e: 'smirk', f: -1 })], [], { call: { p: [0, 330], to: [-300, 560], str: 'СЕДЫЕ ВИСКИ', at: 0.5, w: 330 } }), { scene: 'сначала седеют виски, потом он ворчит на молодёжь' });
K(603.42, st('living', {}, W0(), [A(-300, { p: 'stand', e: 'smile' }), L3(-60, { p: 'stand', e: 'happy', f: -1 }), K2(200, { p: 'wave', e: 'joy', f: -1, say: say('ДЯДЯ ТЁМА!', 0.5, 3.5, { w: 220 }) }), I(380, { p: 'stand', e: 'awe', f: -1 })]), { scene: 'появляются внуки, зовут тебя «дядя Тёма»' });
K(607.80, face('K2', 'confused', 'living', { objs: [{ o: 'thought', x: 470, y: 520, s: 1.6, label: 'ПОЧЕМУ ОН ТАКОЙ МОЛОДОЙ?', w: 300, h: 110 }] }), { scene: 'и удивляются, почему дядя Тёма такой молодой, а дружит с дедушкой' });
K(612.30, face('L3', 'smirk', 'living', { talk: [0, 2.4], read: { value: 'ВЕЧНЫЙ СТУДЕНТ', at: 0.5 } }), { scene: '«Он у нас вечный студент», — и подмигивает тебе', sfx: sfx([3.0, 'blip', -14]) });

// ================= СВАДЬБА =================
K(617.94, st('wedding', {}, W0(), [A(-420, { p: 'stand', e: 'happy' }), L(-120, { p: 'stand', e: 'joy' }), Z(120, { p: 'stand', e: 'happy', f: -1 })], [], { tint: 'memory', badge: { str: 'СВИДЕТЕЛЬ', at: 0.3 } }), { in: { type: 'dip', dur: 0.4 }, scene: 'на Лёхиной свадьбе ты был свидетелем. Это было сложно', amb: amb2.murmur });
K(621.84, st('wedding', {}, W0(), [A(-300, { walk: { to: 200, at: 0.6, dur: 2.0 }, e: 'nervous' }), J(500, { p: 'phone', prop: 'phone', e: 'determined', f: -1 })], [], { tint: 'memory' }), { scene: 'фотограф весь вечер пытался снять тебя крупно, а ты уворачивался', sfx: sfx([0.8, 'flash', -12], [2.6, 'flash', -12]) });
K(627.72, st('wedding', {}, W0(), [A(-380, { p: 'stand', e: 'smirk', f: -1 }), L(-60, { p: 'cheer', e: 'joy' }), Z(160, { p: 'cheer', e: 'joy', f: -1 })], [], { tint: 'memory' }), { scene: 'на всех фото ты спиной, в профиль, за колонной или с бокалом', sfx: sfx([2.0, 'flash', -10]) });
K(634.76, face('Z', 'confused', 'living', { talk: [1.6, 4.2], objs: [{ o: 'book', x: 420, y: 260, s: 3 }] }), { scene: 'жена Лёхи листает альбом: «Лёш, а твой свидетель вообще существует?»' });
K(640.40, face('L3', 'smirk', 'living', { talk: [0, 4.6] }), { scene: '«Ещё как существует, он нас всех переживёт»' });
K(645.02, st('living', {}, W0(), [A(-380, { p: 'stand', e: 'sad' }), L3(-80, { p: 'cheer', e: 'joy', f: -1 }), Z(160, { p: 'stand', e: 'happy', f: -1 }), K2(380, { p: 'stand', e: 'joy', f: -1 })], [], { badge: { str: 'ВСЕ ЗАСМЕЯЛИСЬ. КРОМЕ ТЕБЯ', at: 0.3 } }), { scene: 'все засмеялись. Кроме тебя' });

// ================= РЕКА: «ТЕБЕ НЕ СТРАШНО?» =================
K(647.66, st('river', {}, W0(), [A(-130, { p: 'sit', e: 'neutral', f: 1 }), L3(130, { p: 'sit', e: 'thinking', f: -1, talk: [3.0, 4.2] })]), { in: { type: 'dip', dur: 0.5 }, scene: 'в пятьдесят Лёха спрашивает, глядя на реку: «Тём, а тебе не страшно?»', amb: amb2.wind });
K(654.30, face('L3', 'worried', 'river', { talk: [0, 2.6] }), { scene: '«Ну, что ты останешься, а мы все нет»' });
K(656.92, face('A', 'sad', 'river', { side: 1, talk: [3.0, 5.2] }), { scene: 'долго молчишь, потом честно: «Страшно, Лёх. Каждый день»' });
K(662.18, st('river', {}, W0(), [A(-130, { p: 'sit', e: 'sad', f: 1 }), L3(130, { p: [[0, 'sit'], [1.2, 'reach']], e: 'smile', f: -1, talk: [3.2, 7.2] })]), { scene: 'Лёха кладёт руку на плечо: «Тогда давай пока не думать. Пошли за шаурмой»' });

// ================= ПЯТНИЦЫ У ЛАРЬКА =================
K(670.48, st('kiosk', KIOSK(), W0(), [A(-320, { p: 'sit', e: 'happy' }), L(-180, { p: 'sit', e: 'joy', f: -1 })], [], { badge: { str: 'КАЖДУЮ ПЯТНИЦУ', at: 0.3 } }), { in: { type: 'dip', dur: 0.4 }, scene: 'каждую пятницу вы встречаетесь у одного и того же ларька', amb: amb2.city });
K(673.10, st('kiosk', KIOSK(), W0(), [A(-320, { p: 'sit', e: 'happy' }), L2(-180, { p: 'sit', e: 'joy', f: -1 })], [], { badge: { str: '+20 ЛЕТ', at: 0.2 } }), { scene: 'сколько бы лет ни прошло' });
K(675.68, st('kiosk', KIOSK({ future: true }), W0(), [A(-320, { p: 'sit', e: 'smile' }), L3(-180, { p: 'sit', e: 'smirk', f: -1 })], [], { badge: { str: '10 ХОЗЯЕВ', at: 0.3 } }), { scene: 'ларёк сменил десять хозяев и стал автоматом; шаурму готовит робот', sfx: sfx([0.4, 'blip', -12]) });
K(681.86, face('L3', 'angry', 'kiosk', { fx: 240, so: { future: true }, talk: [0, 1.8], read: { value: 'КОЩУНСТВО', at: 0.4 } }), { scene: 'Лёха говорит, что это кощунство' });
K(683.82, st('kiosk', KIOSK({ future: true }), W0(), [A(-320, { p: 'sit', e: 'happy' }), L3(-180, { p: 'holdFront', e: 'smile', f: -1 })], [{ o: 'shawarma', x: -150, y: 150, s: 1.1 }, { o: 'shawarma', x: -340, y: 150, s: 1.1, when: [1.4, 99] }]), { scene: 'но всё равно берёт две: одну себе, одну тебе' });
K(687.10, st('kiosk', KIOSK({ future: true, mood: 'night' }), W0(), [A(-320, { p: 'sit', e: 'smile' }), L3(-180, { p: 'sit', e: 'smile', f: -1 })], [], { tint: 'memory' }), { scene: 'и вы сидите на лавке, как пятьдесят лет назад' });

// ================= 2086: ПАЛАТА =================
K(690.32, line(['И ВОТ МЫ СНОВА ТАМ,', 'ОТКУДА НАЧАЛИ'], 'ward', { so: { future: true }, at: [0.2, 1.2] }), { in: { type: 'fade', dur: 0.6 }, scene: 'и вот мы снова там, откуда начали' });
K(694.56, st('ward', { future: true }, W0(), [OLD(0, { e: 'sleepy' }), A(-420, { p: 'sit', e: 'sad', f: 1 })], BED(), { badge: { str: '2086', at: 0.3 } }), { scene: '2086 год. Больничная палата. Пахнет лекарствами и яблоками', amb: amb2.room });
K(700.06, ins('ward', { future: true }, [{ o: 'apples', x: 0, y: 140, s: 3.4 }], { blur: 12 }), { scene: 'Лёхин внук принёс целый пакет' });
K(702.40, face('L4', 'sleepy', 'ward', { so: { future: true } }), { scene: 'на кровати седой старик, худой, морщинистый' });
K(704.32, ins('ward', { future: true }, [PICK(0, 260, 5, { cord: true, glow: 0.35 })], { blur: 12, read: { label: 'С 20 ЛЕТ', value: 'МЕДИАТОР', at: 3.6 } }), { scene: 'с потёртым медиатором — тем самым, которым играл ещё в двадцать' });
K(710.86, face('L4', 'smile', 'ward', { fx: 240, so: { future: true }, read: { label: 'ЛЁХА', value: '85', at: 0.5 } }), { scene: 'Лёха. Ему восемьдесят пять' });
K(713.50, st('ward', { future: true }, W0(), [OLD(0, { e: 'sleepy' }), A(-420, { p: 'sit', e: 'sad', f: 1 }), H(-700, { p: 'stand', e: 'worried', f: 1 })], BED(), { badge: { str: 'НЕСКОЛЬКО ДНЕЙ', at: 0.4 } }), { scene: 'врачи сказали: осталось несколько дней' });
K(716.04, face('L4', 'smile', 'ward', { so: { future: true }, talk: [2.7, 4.8] }), { scene: 'он держит тебя за руку: «Тём, а ты совсем не изменился»' });
K(721.14, ins('ward', { future: true }, [{ o: 'hands', x: 0, y: 160, s: 1.5 }], { blur: 14 }), { scene: 'твоя рука — молодая, гладкая; его — тонкая, в старческих пятнах' });
K(730.70, face('A', 'cry', 'ward', { so: { future: true }, side: 1 }), { scene: 'впервые по-настоящему хочешь постареть — не жить вечно, а состариться рядом с ним' });
K(738.08, st('ward', { future: true }, W0(), [OLD(0, { e: 'smile' }), A(-420, { p: 'sit', e: 'cry', f: 1 })], BED(), { tint: 'memory' }), { scene: 'вместе. Как это сделали все, кого ты любил' });
K(742.22, ins('ward', { future: true }, [{ o: 'hand', x: -60, y: 220, s: 3, sleeve: '#ee7a2b' }, PICK(0, 300, 4, { path: [[0, [300, 520]], [2.2, [20, 300]]] })], { blur: 14 }), { scene: 'Лёха снимает медиатор и вкладывает тебе в ладонь', sfx: sfx([2.2, 'shimmer', -12]) });
K(746.60, face('L4', 'smile', 'ward', { so: { future: true }, talk: [0, 3.0] }), { scene: '«Держи, мне он уже не нужен, а тебе ещё долго»' });
K(750.26, face('A', 'cry', 'ward', { so: { future: true }, talk: [0, 1.0], side: 1 }), { scene: '«Лёх, не надо»' });
K(751.88, face('L4', 'determined', 'ward', { so: { future: true }, talk: [0, 8.6] }), { scene: '«Надо, Тём. Я всю жизнь тебе завидовал: повезло, будет жить вечно»' });
K(758.34, face('L4', 'smile', 'ward', { so: { future: true }, talk: [0, 7.4], ringsOn: '#ffd47e' }), { scene: '«А сейчас понял, что повезло-то мне. Я прожил одну жизнь. И в ней был ты. С самого начала и до самого конца»' });
K(766.04, face('L4', 'sad', 'ward', { so: { future: true }, talk: [0, 4.6] }), { scene: '«А тебе придётся прожить тысячу жизней. И в каждой меня уже не будет»' });
K(771.18, face('A', 'cry', 'ward', { so: { future: true }, side: 1 }), { scene: 'ты не можешь ничего ответить' });
K(773.48, face('L4', 'smile', 'ward', { so: { future: true }, talk: [1.9, 9.0] }), { scene: 'Лёха сжимает руку: «Ты только помни нас, ладно?»' });
K(777.36, st('dacha', {}, W0(), [M(-460, { p: 'wave', e: 'happy' }), B(-180, { p: 'holdFront', e: 'joy' }), D(120, { p: 'stand', e: 'smile', f: -1 }), L(400, { p: 'stand', e: 'joy', f: -1 })], [{ o: 'pirozhki', x: -150, y: 150, s: 1 }, { o: 'rod', x: 160, y: 120, s: 1, rot: -0.5 }, { o: 'shawarma', x: 420, y: 150, s: 1 }], { tint: 'memory' }), { scene: 'маму твою, бабушку с пирожками, деда с удочкой, меня с шаурмой' });
K(783.18, face('L4', 'sad', 'ward', { so: { future: true }, talk: [0, 6.4] }), { scene: '«Ты теперь единственный, кто будет помнить. Если забудешь — нас больше нигде не останется»' });
K(790.38, face('A', 'cry', 'ward', { so: { future: true }, talk: [0, 2.3], side: 1, objs: [PICK(380, 260, 3, { glow: 0.4 })] }), { scene: '«Не забуду, Лёх. Обещаю»' });

// ================= ЛЁХА УХОДИТ =================
K(793.64, st('ward', { future: true, mood: 'night' }, W0(), [OLD(0, { e: 'sleepy' }), A(-420, { p: 'sit', e: 'sad', f: 1 })], BED(), { badge: { str: 'ЧЕРЕЗ 3 ДНЯ', at: 0.3 } }), { in: { type: 'dip', dur: 0.6 }, scene: 'Лёха уходит через три дня. Тихо. Ты сидишь рядом' });
K(798.28, face('L4', 'sleepy', 'ward', { so: { future: true, mood: 'night' }, noBlink: true, talk: [3.5, 8.0] }), { scene: '«Тём… А шаурма у них всё-таки не та»' });
K(806.94, face('A', [[0, 'cry'], [1.2, 'smile'], [2.4, 'cry']], 'ward', { so: { future: true, mood: 'night' }, side: 1 }), { scene: 'ты смеёшься и плачешь одновременно — как он всегда умел тебя заставить' });
K(813.82, st('farewell', {}, W0(), [A(-200, { p: 'sad', e: 'sad' }), K2(40, { p: 'sad', e: 'sad', f: -1 }), I(200, { p: 'sad', e: 'cry', f: -1 }), Z(420, { p: 'sad', e: 'cry', f: -1 })], [{ o: 'flowers', x: -480, y: 0, s: 1.4 }]), { in: { type: 'dip', dur: 0.6 }, scene: 'на похоронах внуки Лёхи стоят рядом с тобой', amb: amb2.rain });
K(817.28, st('farewell', {}, W0(), [A(-140, { p: 'stand', e: 'sad' }), BOYK(80, { p: 'reach', e: 'confused', f: -1, talk: [3.6, 7.4] })]), { scene: 'самый младший дёргает за рукав: «Дядя Тёма, а ты тоже скоро станешь старенький?»' });
K(825.02, st('farewell', {}, W0(), [A(-100, { p: 'crouch', e: 'sad' }), BOYK(80, { p: 'stand', e: 'confused', f: -1 })]), { scene: 'ты присаживаешься рядом и не знаешь, что ответить' });
K(833.18, face('A', 'sad', 'farewell', { talk: [0, 8.0], side: 1 }), { scene: '«Не знаю, малыш. Но я буду помнить твоего дедушку. Очень долго. Обещаю»' });

// ================= ДЕСЯТИЛЕТИЯ ГОРЯ =================
K(841.72, st('future', { mood: 'night' }, W0(), [A(-500, { walk: { to: 500, at: 0, dur: 5.5 }, e: 'sad' })], [], { badge: { str: [[0, '1 ГОД'], [3.0, '2'], [4.2, '10']], at: 0.3 } }), { in: { type: 'dip', dur: 0.6 }, scene: 'ты долго не можешь найти себя. Год, два, десять' });
K(847.32, st('kiosk', KIOSK({ future: true, bench: true }), W0(), [A(-260, { p: 'sit', e: 'sad' }), G(400, { walk: { to: -800, at: 0, dur: 4.5 }, p: 'phone', prop: 'phone', e: 'neutral', f: -1 }), U(700, { walk: { to: -400, at: 2.0, dur: 4 }, e: 'happy', f: -1 })]), { scene: 'ходишь по улицам, сидишь на лавках, смотришь на людей' });
K(855.12, face('A', 'sad', 'future', { so: { mood: 'night' }, objs: [{ o: 'thought', x: 470, y: 520, s: 1.6, label: [[0, 'ЗАЧЕМ ВСЁ ЭТО?'], [4.0, 'ОСТАЮСЬ ТОЛЬКО Я']], w: 280, h: 110 }] }), { scene: 'зачем всё это, если все уходят? Если остаёшься только ты' });
K(862.28, st('library', {}, W0(), [H(-140, { p: 'explain', e: 'thinking', f: 1 }), W(160, { p: 'sit', e: 'sad', f: -1 })], [], { badge: { str: 'ПСИХОЛОГИ', at: 0.3 } }), { in: { type: 'dip', dur: 0.4 }, scene: 'психологи, изучающие горе: оно не проходит по расписанию' });
K(866.84, bp('grief', { ats: [4.2, 4.9, 5.4, 5.9, 6.6] }), { in: { type: 'zoom', dur: 0.4 }, scene: 'раньше считалось: пять аккуратных стадий' });
K(875.36, bp('grief', { ats: [0, 0, 0, 0, 0], wave: 0.6 }), { scene: 'исследования: у большинства всё запутаннее, чувства приходят волнами' });
K(883.74, line(['ЛЮДИ НЕ ЗАБЫВАЮТ ТЕХ, КОГО ПОТЕРЯЛИ.', 'ОНИ УЧАТСЯ ЖИТЬ С НИМИ'], 'farewell', { so: { rain: false }, colors: ['cream', 'gold'], at: [0.3, 3.6] }), { scene: 'люди учатся жить так, чтобы ушедший оставался частью жизни' });
K(892.96, face('A', 'neutral', 'river', { fx: 240, read: { label: 'ПОНАДОБИЛОСЬ', value: 'ДЕСЯТИЛЕТИЯ', at: 0.5 } }), { scene: 'тебе на это понадобились десятилетия. Но у тебя они хотя бы были' });

// ================= ФИЛОСОФИЯ =================
K(900.10, bp('hourglass', { inf: 99 }), { in: { type: 'zoom', dur: 0.4 }, scene: 'философы: смерть придаёт жизни ценность' });
K(906.44, bp('hourglass', { inf: 0.3, tags: [[1.6, 'СРОЧНОЕ?', -1], [3.0, 'ВАЖНОЕ?', 1], [4.4, 'ДРАГОЦЕННОЕ?', -1]] }), { scene: 'если бы времени было бесконечно много — ничто не было бы срочным' });
K(912.80, bp('hourglass', { inf: 99, tags: [[0.3, 'ПОЗВОНИТЬ МАМЕ… ЧЕРЕЗ 100 ЛЕТ?', -1], [3.9, 'СКАЗАТЬ «ЛЮБЛЮ»… ПОТОМ?', 1]] }), { scene: 'зачем звонить маме сегодня? зачем говорить «люблю»?' });
K(920.20, line(['БЕССМЕРТИЕ —', 'НЕ ПОДАРОК, А НАКАЗАНИЕ?'], 'void', { colors: ['cream', 'red'], at: [0.3, 2.6] }), { scene: 'некоторые считали бессмертие наказанием: человеку наскучило бы жить' });
K(928.76, face('A', 'thinking', 'izba', { tint: 'memory', objs: [{ o: 'thought', x: 470, y: 520, s: 1.6, label: 'ЖИВИ. НЕ ПРЯЧЬСЯ', w: 280, h: 110, when: [3.4, 99] }] }), { scene: 'но ты помнишь обещание бабушки: живи, не прячься от жизни' });
K(934.84, face('A', 'thinking', 'ward', { so: { future: true }, tint: 'memory', objs: [{ o: 'thought', x: 470, y: 520, s: 1.6, label: 'ПОМНИ НАС', w: 260, h: 110, when: [1.8, 99] }] }), { scene: 'и обещание Лёхи: помни нас' });
K(937.90, face('A', 'determined', 'future', { fx: 240, read: { label: 'ЧЕРЕЗ', value: '40 ЛЕТ', at: 0.6 } }), { scene: 'через сорок лет после Лёхи ты понимаешь, как сдержать оба' });

// ================= МАЛЬЧИШКА У ЛАРЬКА =================
K(943.58, st('kiosk', KIOSK({ future: true, pigeons: 4 }), W0(), [A(-260, { p: 'sit', e: 'neutral' })], [], { tint: 'memory' }), { in: { type: 'dip', dur: 0.5 }, scene: 'вернуться к жизни помогает тот самый ларёк', amb: amb2.city });
K(952.98, st('kiosk', KIOSK({ future: true, pigeons: 4 }), W0(), [A(-260, { p: 'sit', e: 'neutral' }), K3(380, { p: 'holdFront', e: 'happy', f: -1 })], [{ o: 'shawarma', x: 350, y: 110, s: 1 }]), { scene: 'мальчишка лет десяти покупает шаурму на последние деньги' });
K(958.28, st('kiosk', KIOSK({ future: true, pigeons: 4 }), W0(), [A(-260, { p: 'sit', e: 'worried' }), K3(380, { p: 'sad', e: 'cry', f: -1 })], [{ o: 'shawarma', x: 0, y: 0, s: 1, path: [[0, [350, 110]], [0.6, [320, 10]]], ease: 'in', rot: 1.4 }]), { scene: 'роняет её на асфальт и чуть не плачет', sfx: sfx([0.6, 'splat', -12]) });
K(961.52, st('kiosk', KIOSK({ future: true, pigeons: 4 }), W0(), [A(-260, { p: 'holdFront', e: 'smile', f: 1 }), K3(-60, { p: 'sit', e: 'joy', f: -1 })], [{ o: 'shawarma', x: -230, y: 150, s: 1 }]), { scene: 'ты покупаешь ему новую; он садится рядом, откусывает' });
K(966.76, st('kiosk', KIOSK({ future: true, pigeons: 5 }), W0(), [A(-260, { p: 'sit', e: 'neutral' }), K3(-60, { p: 'reach', e: 'happy', f: 1, talk: [4.0, 6.8] })], [{ o: 'shawarma', x: -40, y: 0, s: 0.4, path: [[0.8, [20, 160]], [1.8, [380, 0]]] }]), { scene: 'отрывает кусочек лаваша голубям: «Им же тоже кушать надо»', sfx: sfx([1.0, 'swish', -14]) });
K(974.20, face('A', 'awe', 'kiosk', { so: { future: true }, eyes: [[0, 0], [1.5, 0.4]] }), { scene: 'и у тебя перехватывает дыхание' });
K(976.68, st('kiosk', KIOSK({ pigeons: 4 }), W0(), [A(-320, { p: 'sit', e: 'happy' }), L(-180, { p: 'reach', e: 'joy', f: -1, talk: [1.2, 3.6] })], [], { tint: 'memory', badge: { str: '80 ЛЕТ НАЗАД', at: 0.3 } }), { scene: 'ты слышал эти слова восемьдесят лет назад от другого мальчишки' });
K(982.48, line(['ЗНАЧИТ, ЭТО НЕ ИСЧЕЗАЕТ.', 'ЧТО-ТО ОТ ЛЮДЕЙ ОСТАЁТСЯ'], 'kiosk', { so: { future: true }, colors: ['cream', 'gold'], at: [0.3, 2.3] }), { scene: 'значит, что-то от людей остаётся, даже когда их уже нет' });

// ================= ЗАПИСИ =================
K(990.12, st('living', { mood: 'night' }, W0(), [A(-60, { p: 'sit', e: 'thinking', f: 1 })], [{ o: 'journal', x: 150, y: 110, s: 0.75, k: [[0, 0], [3.6, 1]] }], { badge: { str: 'ВСЁ, ЧТО ПОМНИШЬ', at: 0.6 } }), { in: { type: 'dip', dur: 0.4 }, scene: 'ты начинаешь записывать всё, что помнишь' });
K(993.92, st('kitchen', {}, W0(), [M(-160, { p: 'talk', e: 'happy', talk: true }), A(160, { p: 'sit', e: 'smile', f: -1 })], [], { tint: 'memory', badge: { str: 'МАМИН ГОЛОС', at: 0.3 } }), { scene: 'мамин голос' });
K(995.36, st('living', {}, W0(), [P(-160, { p: 'crossArms', e: 'angry' }), A(160, { p: 'sit', e: 'smirk', f: -1 })], [{ o: 'chess', x: 0, y: 110, s: 1.6 }], { tint: 'memory', badge: { str: 'ПАПИНЫ ШАХМАТЫ', at: 0.3 } }), { scene: 'папины ворчливые шахматы' });
K(997.30, st('izba', {}, W0(), [B(-120, { p: 'holdFront', e: 'joy', talk: true })], [{ o: 'pirozhki', x: -60, y: 150, s: 1.2 }], { tint: 'memory', badge: { str: 'ПИРОЖКИ С КАПУСТОЙ', at: 0.3 } }), { scene: 'бабушкины пирожки с капустой, и как она пела, когда пекла', sfx: sfx([2.2, 'shimmer', -18]) });
K(1001.72, st('lake', {}, W0(), [D(0, { p: 'reach', e: 'smile' })], [{ o: 'rod', x: 60, y: 120, s: 1.2, rot: -0.5 }], { tint: 'memory', badge: { str: 'УМНЫЕ ГЛАЗА', at: 1.2 } }), { scene: 'деда, который отпускал рыбу, если у неё были умные глаза' });
K(1006.14, st('kiosk', KIOSK(), W0(), [A(-320, { p: 'sit', e: 'happy' }), L(-180, { p: 'sit', e: 'joy', f: -1 })], [{ o: 'guitar', x: -60, y: 60, s: 1, rot: 0.5 }], { tint: 'memory', badge: { str: 'ВСЕГО ЛЁХУ', at: 0.3 } }), { scene: 'и Лёху. Всего Лёху. С первого класса до последней шаурмы' });
K(1012.38, st('living', { mood: 'night' }, W0(), [A(-60, { p: 'sit', e: 'thinking', f: 1 })], [{ o: 'journal', x: 150, y: 110, s: 0.75 }, { o: 'holo', x: 520, y: 0, s: 1, label: 'ЗАПИСЬ ●', when: [1.8, 99] }], { badge: { str: [[0, 'ГОДАМИ'], [1.8, 'ВИДЕО'], [3.6, 'НОВЫЕ ФОРМАТЫ']], at: 0.3 } }), { scene: 'пишешь годами, потом на видео, потом в форматах, которых не было' });

// ================= ПАМЯТЬ — НЕ ВИДЕОЗАПИСЬ =================
K(1020.40, bp('memory', {}), { in: { type: 'zoom', dur: 0.4 }, scene: 'память не видеозапись: мозг собирает воспоминание из кусочков и меняет его' });
K(1031.76, bp('memory', { fadeAt: 1.0, lbl: 'ПОДРОБНОСТИ СТИРАЮТСЯ' }), { scene: 'со временем подробности стираются, остаётся только главное' });
K(1038.10, ins('kitchen', {}, [{ o: 'warmspot', x: 0, y: 300, s: 1, k: [[0, 0.2], [6, 1]] }], { blur: 30, tint: 'memory' }), { scene: 'без записей через тысячу лет помнил бы маму только как смутное тёплое пятно' });

// ================= РАССКАЗЫ ДЕТЯМ =================
K(1048.26, st('library', {}, W0(), [A(-300, { p: 'explain', e: 'happy', talk: true }), BOYK(60, { p: 'sit', e: 'awe', f: -1 }), I(260, { p: 'sit', e: 'happy', f: -1 }), K2(460, { p: 'sit', e: 'awe', f: -1 })]), { in: { type: 'dip', dur: 0.4 }, scene: 'ты начинаешь рассказывать детям в школах и библиотеках' });
K(1053.20, st('mars', { inside: true }, W0(), [A(-300, { p: 'explain', e: 'happy', talk: true }), KM(80, { p: 'sit', e: 'awe', f: -1 }), I(300, { p: 'sit', e: 'joy', f: -1 })], [], { badge: { str: 'ЛАГЕРЬ НА МАРСЕ', at: 0.3 } }), { scene: 'в лагерях на Марсе, где слушают про старые времена' });
K(1057.66, st('library', {}, W0(), [A(-300, { p: 'explain', e: 'happy', talk: true }), BOYK(60, { p: 'sit', e: 'awe', f: -1 }), I(260, { p: 'sit', e: 'joy', f: -1 })], [{ o: 'holo', x: 300, y: 330, s: 1, label: [[0, 'ДАЧА НА ЭЛЕКТРИЧКЕ'], [3.4, 'ОЧЕРЕДЬ ЗА ШАУРМОЙ'], [5.6, 'ДЕД УЧИТ ЗАБИВАТЬ ГВОЗДИ']] }]), { scene: 'про дачу на электричке, очередь за шаурмой, деда с гвоздями' });
K(1066.02, st('mars', { inside: true }, W0(), [A(-300, { p: 'holdFront', e: 'smirk', prop: 'phone' }), KM(80, { p: 'shrug', e: 'confused', f: -1, think: th('ОТ РОЗЕТКИ?!', 0.6, 99, { w: 240 }) }), I(300, { p: 'stand', e: 'shocked', f: -1 })]), { scene: 'дети не верят, что телефон заряжали от розетки, а за хлебом ездили на машине' });

// ================= ВЕКА =================
K(1073.88, line('ПРОХОДЯТ ВЕКА', 'jupiter'), { in: { type: 'fade', dur: 0.6 }, scene: 'проходят века', sfx: sfx([0.2, 'whoosh', -10]) });
K(1075.36, bp('sun', { at: 99, lbl: 'СОЛНЕЧНАЯ СИСТЕМА' }), { scene: 'человечество расселяется по Солнечной системе' });
K(1078.22, st('future', { mood: 'night' }, W0(), [A(0, { p: 'stand', e: 'confused' }), U(300, { p: 'talk', e: 'happy', f: -1, say: say('ЗЫРКО ВЛОП!', 2.6, 99, { w: 240 }) })]), { scene: 'земля и города меняются, даже язык приходится учить заново' });
K(1085.02, face('A', 'sad', 'future', { so: { mood: 'night' } }), { scene: 'ты переживаешь столько, что уже не можешь сосчитать' });
K(1088.80, ins('future', { mood: 'night' }, [{ o: 'hand', x: -60, y: 220, s: 3, sleeve: '#ee7a2b' }, PICK(20, 300, 4, { glow: 0.5 })], { blur: 14 }), { scene: 'когда совсем одиноко — достаёшь потёртый медиатор и вспоминаешь голос', sfx: sfx([0.5, 'shimmer', -12]) });
K(1095.98, face('L', 'smirk', 'kiosk', { tint: 'memory', talk: [0, 2.4] }), { scene: '«Тём, шаурма — это святое»' });
K(1098.42, st('future', {}, W0(), [A(-300, { p: 'sit', e: 'happy' })], [{ o: 'hovercar', x: -280, y: 0, s: 1.4, path: [[0, [-280, 0]], [8.0, [-280, 260]]] }], { badge: { str: [[0, 'МАШИНА'], [2.6, 'ЛЕТАЮЩЕЕ ТАКСИ'], [5.4, 'КОСМИЧЕСКИЙ КОРАБЛЬ']], at: 0.3 } }), { scene: 'учишься водить машину, летающее такси, потом космический корабль' });
K(1106.78, face('A', 'angry', 'future', { talk: [0.3, 2.6], objs: [{ o: 'thought', x: 470, y: 520, s: 1.6, label: 'КУДА ПРЁШЬ?!', w: 240, h: 110, when: [0.3, 3] }] }), { scene: 'инструктор: удивительно знакомая манера ругаться на других водителей' });
K(1112.42, st('dacha', {}, W0(), [D(-120, { p: 'explain', e: 'angry', talk: true }), A(140, { p: 'sit', e: 'happy', f: -1 })], [{ o: 'car', x: -60, y: 0, s: 1.1 }], { tint: 'memory', badge: { str: 'XXI ВЕК', at: 0.3 } }), { scene: 'этой манере тебя научил дед ещё в XXI веке' });

// ================= ИНСТИТУТ ЗАБЫЛ =================
K(1117.52, st('lab', {}, W0(), [H(-200, { p: 'phone', prop: 'tablet', e: 'determined' }), C(160, { p: 'stand', e: 'neutral', f: -1 })], [], { badge: { str: 'ИНСТИТУТ ИЩЕТ', at: 0.3 } }), { in: { type: 'dip', dur: 0.4 }, scene: 'тот институт искал тебя ещё несколько лет' });
K(1120.28, st('yard', { mood: 'night' }, W0(), [A(-300, { p: 'stand', e: 'nervous', prop: 'paper' })], [{ o: 'car', x: 360, y: 0, s: 1.1, color: '#22242c', jeep: true }]), { scene: 'странные письма, незнакомые машины у подъезда' });
K(1124.20, st('lab', { mood: 'night' }, W0(), [H(-200, { walk: { to: -800, at: 0.4, dur: 3 }, e: 'sleepy', f: -1 })], [], { badge: { str: 'ЗАКРЫТО', at: 1.2 } }), { scene: 'потом институт закрылся, сотрудники ушли на пенсию, снимок забыли' });
K(1131.54, line(['ВРЕМЯ, КОТОРОГО ТЫ БОЯЛСЯ,', 'ОКАЗАЛОСЬ НА ТВОЕЙ СТОРОНЕ'], 'future', { colors: ['cream', 'gold'], at: [0.3, 2.4] }), { scene: 'время оказалось на твоей стороне: оно стирает всё' });

// ================= МАРС: ФОТО =================
K(1140.94, st('mars', { inside: true }, W0(), [A(-300, { p: 'stand', e: 'neutral' }), V(260, { walk: { to: 80, at: 1.0, dur: 2.6 }, e: 'smile', f: -1 })], [], { badge: { str: '300 ЛЕТ ПОСЛЕ ЛЁХИ', at: 0.3 } }), { in: { type: 'fade', dur: 0.6 }, scene: 'через 300 лет после Лёхи в марсианском поселении подходит пожилая женщина', amb: amb2.hum });
K(1146.60, face('V', 'smile', 'mars', { so: { inside: true } }), { scene: 'рыжеватая, с оттопыренными ушами и очень знакомой улыбкой' });
K(1150.98, ins('mars', { inside: true }, [{ o: 'photo', x: 0, y: 140, s: 2.6, old: true }], { blur: 12 }), { scene: 'старая фотография: двое парней у ларька, один стоит спиной' });
K(1160.20, face('V', 'happy', 'mars', { so: { inside: true }, talk: [0, 10.8] }), { scene: '«Это мой очень-очень далёкий прадед. Алексей. Он пел песни под гитару»' });
K(1167.12, face('V', 'smile', 'mars', { so: { inside: true }, talk: [0, 9.0], objs: [{ o: 'photo', x: 470, y: 260, s: 1.1, old: true, rot: 0.1 }] }), { scene: '«А этого, который спиной, у нас зовут дядя Тёма. Вы случайно не знаете, кто это?»' });
K(1176.48, ins('mars', { inside: true }, [{ o: 'photo', x: 0, y: 140, s: 2.6, old: true }], { blur: 12, tint: 'memory' }), { scene: 'ты долго смотришь на свою спину, на Лёхину улыбку' });
K(1181.64, face('A', 'smile', 'mars', { so: { inside: true }, talk: [0.2, 2.8], side: 1 }), { scene: '«Знаю. Хотите, расскажу про него»' });
K(1184.54, st('mars', { inside: true, night: 1 }, W0(), [A(-140, { p: 'sit', e: 'happy', talk: true }), V(140, { p: 'sit', e: 'joy', f: -1 })]), { scene: 'и вы сидите до самой марсианской ночи' });

// ================= ДАЛЁКОЕ БУДУЩЕЕ =================
K(1188.18, bp('sun', { at: 3.0, dur2: 5, lbl: '1 МЛРД ЛЕТ' }), { in: { type: 'zoom', dur: 0.4 }, scene: 'через миллиард лет Солнце станет ярче, Земле станет слишком жарко' });
K(1196.92, bp('sun', { at: 0.4, dur2: 6, giant: true, lbl: '5 МЛРД ЛЕТ' }), { scene: 'через 5 миллиардов лет оно раздуется в гиганта', sfx: sfx([0.4, 'riser', -12]) });
K(1203.90, face('A', 'determined', 'station', { fx: 240, read: { label: 'ТЫ БУДЕШЬ', value: 'С НИМИ', at: 4.8 } }), { scene: 'если бессмертен — увидишь и это; но где бы люди ни оказались, ты будешь с ними' });
K(1212.96, st('jupiter', {}, W0(), [A(-300, { p: 'explain', e: 'smile', talk: true }), I(60, { p: 'sit', e: 'awe', f: -1 }), KM(260, { p: 'sit', e: 'happy', f: -1 })], [{ o: 'holo', x: 520, y: 300, s: 0.9, label: [[0, 'ЛАРЁК У МЕТРО'], [2.4, 'БАБУШКА И ДЕД'], [4.0, 'ПАРЕНЬ С ГИТАРОЙ']] }]), { scene: 'будешь рассказывать про ларёк у метро, бабушку, деда и рыжеватого парня с гитарой' });

// ================= ДЕВОЧКА У ЮПИТЕРА =================
K(1219.68, st('jupiter', {}, W0(), [A(-300, { p: 'stand', e: 'smile' }), I(60, { p: 'pointUp', e: 'happy', f: -1, talk: [6.0, 9.0] }), KM(260, { p: 'sit', e: 'neutral', f: -1 })], [], { badge: { str: 'СТАНЦИЯ У ЮПИТЕРА', at: 0.3 } }), { in: { type: 'fade', dur: 0.6 }, scene: 'через много веков девочка у Юпитера поднимает руку: «А вы правда знали людей из XXI века?»' });
K(1228.92, face('A', 'smile', 'jupiter', { talk: [1.3, 3.7] }), { scene: 'ты улыбаешься: «Правда. Одного очень хорошо»' });
K(1233.02, face('I', 'awe', 'jupiter', { talk: [0, 1.1] }), { scene: '«А какой он был?»' });
K(1234.80, st('jupiter', {}, W0(), [A(-200, { p: 'sit', e: 'smile' }), I(160, { p: 'sit', e: 'awe', f: -1 }), KM(360, { p: 'sit', e: 'happy', f: -1 })], [{ o: 'guitar', x: -170, y: 60, s: 1, rot: 0.9 }, PICK(-120, 130, 0.8, { glow: 0.5 })]), { scene: 'достаёшь медиатор, берёшь гитару, сделанную по старым чертежам', sfx: sfx([1.0, 'shimmer', -14]) });
K(1240.60, face('A', 'smile', 'jupiter', { eyes: [[0, 0.2]], objs: [{ o: 'guitar', x: -460, y: 40, s: 2.2, rot: 0.9 }], tint: 'memory' }), { scene: 'и играешь Лёхину песню — ту, что он сочинил в 20 лет и стеснялся петь' });

// ================= ФИНАЛ: ЧТО ТАКОЕ БЕССМЕРТИЕ =================
K(1248.88, face('A', 'thinking', 'river', {}), { in: { type: 'dip', dur: 0.5 }, scene: 'знаешь, что ты понял за всё это время?' });
K(1251.58, line(['БЕССМЕРТИЕ —', 'ЭТО ВОВСЕ НЕ ЖИТЬ ВЕЧНО'], 'river', { colors: ['cream', 'gold'], at: [0.3, 1.2] }), { scene: 'бессмертие — это вовсе не жить вечно' });
K(1254.16, face('A', 'sad', 'farewell', { so: { rain: false } }), { scene: 'долго думал, что это проклятие — смотреть, как уходят все' });
K(1258.68, st('kiosk', KIOSK(), W0(), [A(-320, { p: 'sit', e: 'happy' }), L(-180, { p: 'sit', e: 'joy', f: -1 })], [{ o: 'guitar', x: -60, y: 60, s: 1, rot: 0.5 }], { tint: 'memory' }), { scene: 'а потом понял: настоящее бессмертие есть у всех' });
K(1262.70, line(['ЭТО КОГДА ТЕБЯ ПОМНЯТ'], 'jupiter', { colors: ['gold'] }), { scene: 'это когда тебя помнят' });
K(1264.80, st('jupiter', {}, W0(), [I(-120, { p: 'holdFront', e: 'joy' }), KM(140, { p: 'sit', e: 'happy', f: -1 })], [{ o: 'pirozhki', x: -90, y: 150, s: 1 }, { o: 'holo', x: 480, y: 300, s: 0.9, label: 'РЕЦЕПТ ПИРОЖКОВ' }]), { scene: 'когда песню играют через тысячу лет, а рецепт пирожков знает девочка у Юпитера' });
K(1270.54, st('living', {}, W0(), [M(-300, { p: 'stand', e: 'smile' }), P(-80, { p: 'stand', e: 'smile' }), A(160, { p: 'stand', e: 'happy', f: -1 }), L(400, { p: 'stand', e: 'joy', f: -1 })]), { scene: 'у нас нет его силы: мы будем стареть и уходить' });
K(1275.42, line(['КАЖДЫЙ ДЕНЬ ОГРАНИЧЕН —', 'ЗНАЧИТ, КАЖДЫЙ ДРАГОЦЕНЕН'], 'dacha', { colors: ['cream', 'gold'], at: [2.9, 5.0] }), { scene: 'но каждый наш день ограничен, а значит, драгоценен' });
K(1282.70, st('dacha', {}, W0(), [A(-160, { p: 'phone', prop: 'phone', e: 'happy', talk: true })], [], { badge: { str: 'ПОЗВОНИ БАБУШКЕ', at: 0.3 } }), { scene: 'позвони сегодня бабушке' });
K(1285.00, st('kiosk', KIOSK(), W0(), [A(-320, { p: 'sit', e: 'happy' }), L(-180, { p: 'sit', e: 'joy', f: -1 })], [{ o: 'guitar', x: -300, y: 60, s: 1, rot: 0.5 }], { badge: { str: 'СЫГРАЙ ДРУГУ ЕГО ПЕСНЮ', at: 0.3 } }), { scene: 'сыграй другу его любимую песню' });
K(1287.10, st('kitchen', {}, W0(), [M(-120, { p: 'holdFront', e: 'joy' }), A(140, { p: 'sit', e: 'smile', f: -1 })], [{ o: 'pirozhki', x: -60, y: 150, s: 1.2 }], { badge: { str: 'ЗАПИШИ, КАК ПАХНУТ ПИРОГИ', at: 0.3 } }), { scene: 'запиши, как пахнут мамины пироги' });
K(1289.38, line(['НЕ МЫ, А ТО,', 'ЧТО МЫ ДРУГ ДРУГУ ДАЛИ'], 'kiosk', { colors: ['cream', 'gold'], at: [3.2, 4.6] }), { scene: 'потому что однажды останется не мы, а то, что мы друг другу дали' });

// ================= ВОПРОС И КОНЦОВКА =================
K(1295.98, { tpl: 'q', str: ['А что бы выбрал ты?'] }, { in: { type: 'fade', dur: 0.4 }, scene: 'а что бы выбрал ты?', captions: false });
K(1298.00, { tpl: 'q', str: ['Бессмертие — но все, кого любишь,', 'будут стареть и уходить'] }, { scene: 'если бы тебе предложили бессмертие…', captions: false });
K(1303.20, { tpl: 'q', str: ['Ты бы согласился?'] }, { scene: 'ты бы согласился?', captions: false });
K(1304.92, { tpl: 'q', str: ['Напиши в комментариях:', 'да или нет — и почему'], bubble: 0.3 }, { scene: 'напиши в комментариях', sfx: sfx([0.3, 'pop', -10]) });
K(1310.16, { tpl: 'sub', ring: true }, { scene: 'лайк, подписка, колокольчик', sfx: sfx([0.5, 'ding', -10]) });
K(1318.22, { tpl: 'sub', finger: true, press: 1.0 }, { scene: 'лайк помогает каналу расти', sfx: sfx([1.0, 'blip', -8]) });
K(1320.74, { tpl: 'endcard', lines: ['ВЫПУСКИ БУДУТ ВЫХОДИТЬ ЕЩЁ ОЧЕНЬ ДОЛГО', 'ЧТО ЕСЛИ…'] }, { in: { type: 'fade', dur: 0.5 }, scene: 'до встречи в новом выпуске «Что если»', sfx: sfx([0.2, 'stinger', -10]) });

const MUSIC = [
  { start: 0, end: 30.0, mood: 'sad', intensity: 0.4 },
  { start: 30.0, end: 42.2, mood: 'mystery', intensity: 0.45 },
  { start: 42.2, end: 104.9, mood: 'tension', intensity: 0.6 },
  { start: 104.9, end: 169.6, mood: 'playful', intensity: 0.5 },
  { start: 169.6, end: 233.4, mood: 'playful', intensity: 0.55 },
  { start: 233.4, end: 271.8, mood: 'wonder', intensity: 0.4 },
  { start: 271.8, end: 352.8, mood: 'tension', intensity: 0.6 },
  { start: 352.8, end: 421.8, mood: 'hopeful', intensity: 0.4 },
  { start: 421.8, end: 482.8, mood: 'sad', intensity: 0.4 },
  { start: 482.8, end: 515.9, mood: 'wonder', intensity: 0.4 },
  { start: 515.9, end: 567.7, mood: 'sad', intensity: 0.4 },
  { start: 567.7, end: 670.4, mood: 'hopeful', intensity: 0.45 },
  { start: 670.4, end: 690.3, mood: 'playful', intensity: 0.45 },
  { start: 690.3, end: 862.2, mood: 'sad', intensity: 0.38 },
  { start: 862.2, end: 943.5, mood: 'calm', intensity: 0.35 },
  { start: 943.5, end: 1073.8, mood: 'hopeful', intensity: 0.45 },
  { start: 1073.8, end: 1140.9, mood: 'wonder', intensity: 0.5 },
  { start: 1140.9, end: 1219.6, mood: 'hopeful', intensity: 0.45 },
  { start: 1219.6, end: 1295.9, mood: 'triumph', intensity: 0.55 },
  { start: 1295.9, end: DURATION, mood: 'hopeful', intensity: 0.5 },
];
// ---------- сборка: времена, строки, проверки ----------
function startOf(a) {
  if (typeof a === 'number') return Math.max(0, a - 0.12);
  const [t0, w] = a; const nw = norm(w);
  const hit = words.find((x) => x.start >= t0 - 0.05 && norm(x.word).startsWith(nw));
  if (!hit) throw new Error(`слово «${w}» после ${t0} не найдено`);
  return Math.max(0, hit.start - 0.1);
}
const items = plan.map((p) => ({ ...p, start: +startOf(p.anchor).toFixed(2) }));
items.sort((a, b) => a.start - b.start);
const shots = items.map((p, i) => {
  const start = i === 0 ? 0 : p.start, end = i + 1 < items.length ? items[i + 1].start : DURATION;
  const lineText = words.filter((w) => w.start >= start - 0.05 && w.start < end - 0.05).map((w) => w.word).join(' ');
  return { id: 's' + String(i + 1).padStart(3, '0'), start, end: +end.toFixed(2), line: lineText, scene: p.scene || '', set: p.params.set || null, bars: p.bars || null, in: p.in || { type: 'cut' }, sfx: p.sfx || [], ...(p.amb ? { amb: p.amb } : {}), ...(p.captions === false ? { captions: false } : {}), params: p.params, notes: '' };
});
// салон машины: у каждого кадра с людьми — корпус машины поверх (аварийка/запотевание из параметров локации)
for (const it of items) { const P = it.params; if (P.tpl === 'st' && P.set === 'carIn' && (P.figs || []).length) { P.objs = (P.objs || []).filter((o) => o.o !== 'carShell'); const so = P.so || {}; P.objs.push({ o: 'carShell', x: 0, y: 0, s: 1, front: true, abs: true, hazard: !!so.hazard, fog: typeof so.fog === 'number' ? so.fog : 0, headlights: !!so.lights }); } }
// длинные кадры (> 7 с) делим: вторая половина — крупное лицо главного в кадре героя (или смена ракурса лица)
const split = [];
for (const sh of shots) {
  const d = sh.end - sh.start, P = sh.params;
  const canSt = P.tpl === 'st' && (P.figs || []).length && !P.blur;
  const canFace = P.tpl === 'face';
  if (d <= 7 || !(canSt || canFace)) { split.push(sh); continue; }
  const mid = sh.start + d / 2, wds = words.filter((w) => w.start > sh.start + 2 && w.start < sh.end - 2);
  const cut = wds.length ? wds.reduce((b, w) => (Math.abs(w.start - mid) < Math.abs(b.start - mid) ? w : b)).start - 0.08 : mid;
  const a1 = { ...sh, end: +cut.toFixed(2) }, a2 = { ...sh, start: +cut.toFixed(2), sfx: [], in: { type: 'cut' }, scene: sh.scene + ' (крупно)' };
  if (canSt) { const f = P.figs.find((x) => x.talk) || P.figs[0]; const e = Array.isArray(f.e) ? f.e[f.e.length - 1][1] : f.e || 'neutral'; a2.params = { tpl: 'face', w: f.w, e, set: P.set, so: P.so, talk: f.talk ? true : undefined, fx: (f.x || 0) > 0 ? 80 : -80, tint: P.tint }; }
  else a2.params = { ...P, fx: (P.fx || 0) ? -P.fx : 90, side: -(P.side ?? -1), zoom: 0.08, objs: [] , talk: P.talk ? [Math.max(0, P.talk[0] - (cut - sh.start)), P.talk[1] - (cut - sh.start)] : undefined, read: undefined, badge: undefined, timer: undefined };
  split.push(a1, a2);
}
shots.length = 0; split.forEach((s, i) => shots.push({ ...s, id: 's' + String(i + 1).padStart(3, '0'), line: words.filter((w) => w.start >= s.start - 0.05 && w.start < s.end - 0.05).map((w) => w.word).join(' ') }));
const bad = shots.filter((s) => s.end - s.start < 0.45);
if (bad.length) console.log('КОРОТКИЕ:', bad.map((s) => `${s.id} ${s.start}-${s.end} ${s.scene}`).join('\n'));
const long = shots.filter((s) => s.end - s.start > 7.5);
if (long.length) console.log('ДЛИННЫЕ:', long.map((s) => `${s.id} ${(s.end - s.start).toFixed(1)}с ${s.scene}`).join('\n'));
const music = MUSIC;
fs.writeFileSync(path.join(PROJ, 'story/shots.json'), JSON.stringify({ title: 'Что если ты бессмертный', duration: DURATION, shots, music, sfx: [] }, null, 1));
console.log(`shots: ${shots.length}, duration ${DURATION}s, median ${(shots.map((s) => s.end - s.start).sort((a, b) => a - b)[Math.floor(shots.length / 2)]).toFixed(2)}s`);
