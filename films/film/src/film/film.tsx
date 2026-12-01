// «Ruby Bridges – The Girl Who Changed History»: документальный фильм из архивных фото на доске улик.
// Язык фильма как в «Дважды» (тёмная карта под углом, одна летящая камера, фото на бумажных карточках, ленты с подписями,
// красные обводки, крупные даты с засечками), но всё в чёрно-белом, со «старой плёнкой»: зерно, мерцание, царапины,
// пыль, дрожание кадрового окна. Каждое событие привязано к слову голоса (src/voice/words.json): смотри якоря T ниже.
import React from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {DISP, MONO, ONE, RED, SERIF, clamp, ease, lerp} from '../design';
import {END_T, FPS, SE, SS, w} from '../timing';
import MAP from './map.json';

// ---------------------------------------------------------------- шрифты
const css = `
@font-face { font-family: "FilmSerif"; font-weight: 300 700; src: url("${staticFile('fonts/Cormorant-VF.ttf')}") format("truetype"); }
@font-face { font-family: "KitUnb"; font-weight: 200 900; src: url("${staticFile('fonts/Unbounded-VF.ttf')}") format("truetype"); }
@font-face { font-family: "KitMono"; font-weight: 100 900; src: url("${staticFile('fonts/JetBrainsMono-VF.ttf')}") format("truetype"); }`;
let waited = false;
const FilmFonts: React.FC = () => {
  if (!waited && typeof document !== 'undefined') {
    waited = true;
    const h = delayRender('film fonts');
    Promise.all(['600 40px FilmSerif', '500 40px FilmSerif', '800 40px KitUnb', '700 40px KitMono', '500 40px KitMono']
      .map((f) => document.fonts.load(f, 'Aa1960.'))).then(() => continueRender(h)).catch(() => continueRender(h));
  }
  return <style>{css}</style>;
};

// ---------------------------------------------------------------- цвета доски (нейтральные, без цвета: старая плёнка)
const SEA = '#191918', LAND = '#0e0e0d', COAST = 'rgba(200,200,190,.06)', PAPER = '#E6E2D8', INKP = '#1b1a18';
const TXT = '#ECEBE6', DIMTXT = 'rgba(214,212,204,.55)';
type P = [number, number];
const C = MAP.city as unknown as Record<string, P>;
const NOLA = C.new_orleans, TYL = C.tylertown, BOS = C.boston, DC = C.washington;
const RAIL = MAP.rail as unknown as P[];
const BOSROUTE: P[] = [BOS, C.bwp1, C.bwp2, C.bwp3, C.bwp4, C.bwp5, NOLA];
const NATION = ['new_york', 'chicago', 'los_angeles', 'seattle', 'denver', 'atlanta', 'detroit', 'dallas', 'minneapolis', 'san_francisco', 'philadelphia', 'boston', 'washington']
  .map((k) => C[k]);

// ГДЕ ЛЕЖАТ ПРЕДМЕТЫ НА ДОСКЕ (единицы мира, ширина 6000). Постоянные предметы (дело, маршалы, протест) далеко друг
// от друга; остальные карточки гаснут после своего предложения.
const HERO: P = [2700, 1250];     // личное дело Руби
const MARSH: P = [3900, 1650];    // фото: маршалы ведут Руби (главное фото)
const PROT: P = [5000, 2650];     // фото: протест
const CAL: P = [2000, 3050];      // листок календаря 14 ноября 1960
const CANAL: P = [3900, 3050];    // фото: Canal Street
const FOUNT: P = [700, 520];      // фото: фонтанчик «Colored»
const SCHH: P = [1700, 560];      // фото: класс 1941
const WAIT: P = [700, 1500];      // фото: зал ожидания «Colored»
const COURT: P = [3750, 480];     // фото: Верховный суд
const JUDG: P = [4750, 520];      // документ: решение суда
const NOLAW: P = [2950, 3080];    // фото: «White only», Новый Орлеан
const TEST: P = [1050, 3000];     // лист: тест школьного совета
const TYLER: P = [2350, 2350];    // фото: вокзал Тайлертауна
const MOTHER: P = [1500, 2200];   // фото: Люсиль Бриджес
const CLASS: P = [5500, 1650];    // фото: класс
const TEACH: P = [4650, 900];     // лист: учительница Барбара Генри
const FIRST: P = [700, 2500];     // фото: первоклассники
const OBAMA: P = [1450, 1550];    // фото: картина Роквелла в Белом доме
const BOOK: P = [700, 3100];      // фото: книжный фестиваль
const HARRIS: P = [2100, 2400];   // фото: Руби, 2020
const MEDAL: P = [3000, 2200];    // фото: медаль
// Руби на главном фото: доли карточки
const MW = 1100, MAR = 0.666;
const RUBY: P = [MARSH[0] + (0.49 - 0.5) * MW, MARSH[1] + (0.6 - 0.5) * MW * MAR];

// ---------------------------------------------------------------- ЯКОРЯ (секунды фильма)
const a = (i: number, p: string, d = 0.3, k = 0) => w(i, p, k) - d;
const T = {
  changed: a(1, 'changed'),
  cal: SS(2) - 0.35,
  nola: SS(3) - 0.3, canal: a(3, 'louisiana'),
  crowd: a(4, 'crowd'),
  s5: SS(5) - 0.3, six: a(6, 'six'), girl: a(6, 'girl'), marshals1: a(6, 'marshals'),
  name: a(7, 'ruby'), history: a(8, 'history', 0.1),
  back: SS(9) - 0.2,
  c1950: SS(10) - 0.25, c1950b: a(10, 'segregation') + 0.9,
  color: a(11, 'color'), schools: a(12, 'schools'), facil: a(12, 'facilities'), unequal: a(12, 'unequal'),
  c1954: SS(13) - 0.25, court: a(13, 'supreme') + 0.3, unconst: a(13, 'unconstitutional'),
  thesis1: SS(14) - 0.2, s15: SS(15) - 0.1,
  test: a(16, 'test'), passed: a(17, 'passed'), selected: a(17, 'selected'),
  born: SS(18) - 0.25, bornb: a(18, 'mississippi') + 0.6, moved: a(19, 'moved'), s20: SS(20) - 0.3, center: a(20, 'center'),
  s21: SS(21) - 0.3, mother: a(22, 'mother'), supported: a(22, 'supported'), father: a(23, 'father'), worried: a(23, 'worried'),
  s24: SS(24) - 0.2, s25: SS(25) - 0.25, s25b: a(25, 'william') + 1.3,
  protesters: a(26, 'protesters'), opposed: a(27, 'opposed'), safe: a(28, 'safe'), marshals2: a(28, 'marshals'), walked: a(29, 'walked'),
  photos: a(30, 'photographs'), across: a(30, 'across'),
  recalled: SS(31) - 0.3, shouting: a(32, 'shouting'), young: a(32, 'young'),
  first: SS(33) - 0.3, refused: a(34, 'refused'), took: a(34, 'took'),
  thesis2: SS(35) - 0.2, henry: SS(36) - 0.1, boston: a(37, 'boston'), s38: SS(38) - 0.2, s38b: SE(38) + 0.1,
  taught: a(39, 'taught'), helped: a(39, 'helped'), supp2: a(39, 'supported'),
  everyday: SS(40) - 0.3, esc: a(41, 'marshals'), still: a(42, 'protesters'), tense: a(43, 'tense'),
  s44: SS(44) - 0.3, lost: a(45, 'lost'), relatives: a(45, 'relatives'), continued: a(46, 'continued'),
  support: a(47, 'support'), letters: a(48, 'letters'), beyond: a(49, 'beyond'),
  c1961: SS(50) - 0.25, c1961b: a(50, 'change') + 0.7, others: a(51, 'other'), thesis3: a(52, 'although'),
  symbol: SS(53) - 0.3, small: a(53, 'small'),
  strikes: SS(54) - 0.2, pol: a(54, 'politician'), mov: a(54, 'movement'), aud: a(54, 'audiences'), went: SS(55) - 0.1, s55e: SE(55) + 0.3,
  c1964: SS(56) - 0.25, c1964b: SE(56) + 0.2, depicts: a(57, 'depicts'),
  activist: a(58, 'activist'), author: a(58, 'author'), speaking: a(58, 'speaking'),
  c2001: SS(59) - 0.25, c2001b: a(59, 'medal') + 0.8,
  decades: SS(60) - 0.25, photo2: SS(61) - 0.2, sixb: a(61, 'six'),
  words: SS(62) - 0.15, injustice: a(62, 'injustice'), courage: a(62, 'courage'), supp3: a(62, 'support', 0.3), change: a(62, 'change'),
  person: a(63, 'person'), oneP: a(63, 'one'), s63: SS(63) - 0.3,
  finale: SS(64) - 0.2,
};

// ---------------------------------------------------------------- КАМЕРА
// Список планов: [время прибытия, x, y, приближение, поворот]. Камера прилетает к плану за LAND секунд до времени
// прибытия и до следующего плана медленно наезжает (+8 %). cut = склейка (только под полноэкранной карточкой).
type Shot = {t: number; p: P; z: number; r?: number; cut?: boolean};
const off = (p: P, dx: number, dy: number): P => [p[0] + dx, p[1] + dy];
const CENTER: P = [3050, 1750];
const SHOTS: Shot[] = ([
  {t: 0, p: off(HERO, 380, -270), z: 1.75, r: -1.2},
  {t: T.changed, p: off(HERO, 40, 0), z: 0.98, r: -0.8},
  {t: T.cal + 0.45, p: CAL, z: 1.4, r: 1, cut: true},
  {t: T.nola, p: off(NOLA, 0, 60), z: 1.6, r: 0},
  {t: T.canal, p: CANAL, z: 1.15, r: 1},
  {t: T.crowd, p: PROT, z: 1.08, r: -1},
  {t: T.s5, p: MARSH, z: 0.95, r: 0.5},
  {t: T.girl, p: RUBY, z: 1.9, r: 0.5},
  {t: T.marshals1, p: MARSH, z: 1.05, r: 0.5},
  {t: T.name, p: off(HERO, -260, -270), z: 1.5, r: -1},
  {t: T.history - 0.6, p: off(HERO, 40, 20), z: 1.0, r: -0.8},
  {t: T.back + 1.2, p: CENTER, z: 0.36, r: 0},
  {t: T.c1950b, p: FOUNT, z: 1.1, r: -1, cut: true},
  {t: T.schools, p: SCHH, z: 1.05, r: 1},
  {t: T.facil, p: WAIT, z: 1.05, r: -1},
  {t: T.court, p: COURT, z: 1.0, r: 0.5, cut: true},
  {t: T.unconst - 0.2, p: JUDG, z: 1.05, r: -0.5},
  {t: T.s15, p: NOLAW, z: 1.1, r: 1, cut: true},
  {t: T.test, p: TEST, z: 1.25, r: -1},
  {t: T.bornb, p: TYLER, z: 1.25, r: 0.5, cut: true},
  {t: T.moved - 0.2, p: [(TYL[0] + NOLA[0]) / 2, (TYL[1] + NOLA[1]) / 2], z: 2.2, r: 0},
  {t: T.s20, p: off(HERO, 390, -60), z: 1.6, r: -1},
  {t: T.s21, p: off(HERO, -80, 120), z: 1.2, r: -0.8},
  {t: T.mother, p: MOTHER, z: 1.1, r: 1},
  {t: T.father, p: off(HERO, -200, 230), z: 1.45, r: -0.8},
  {t: T.s25b, p: MARSH, z: 1.0, r: 0.5, cut: true},
  {t: T.protesters, p: PROT, z: 1.08, r: -1},
  {t: T.safe, p: MARSH, z: 1.12, r: 0.5},
  {t: T.walked, p: RUBY, z: 1.7, r: 0.5},
  {t: T.photos + 0.4, p: CENTER, z: 0.37, r: 0},
  {t: T.recalled, p: off(HERO, 390, -60), z: 1.55, r: -1},
  {t: T.young, p: PROT, z: 1.2, r: -1},
  {t: T.first, p: CLASS, z: 1.08, r: 1},
  {t: T.henry + 0.2, p: TEACH, z: 1.3, r: -1, cut: true},
  {t: T.boston, p: [4550, 1750], z: 0.52, r: 0},
  {t: T.s38b, p: TEACH, z: 1.15, r: -1, cut: true},
  {t: T.everyday, p: MARSH, z: 1.0, r: 0.5},
  {t: T.still, p: PROT, z: 1.08, r: -1},
  {t: T.tense, p: off(PROT, 60, -40), z: 1.45, r: -1.5},
  {t: T.s44, p: off(HERO, 40, 20), z: 1.0, r: -0.8},
  {t: T.lost - 0.2, p: off(HERO, -200, 230), z: 1.4, r: -0.8},
  {t: T.continued - 0.3, p: off(HERO, 100, 120), z: 1.05, r: -0.8},
  {t: T.support, p: CENTER, z: 0.37, r: 0},
  {t: T.letters, p: [3900, 1700], z: 0.5, r: 0},
  {t: T.beyond, p: CENTER, z: 0.36, r: 0},
  {t: T.c1961b, p: FIRST, z: 1.1, r: 1, cut: true},
  {t: T.symbol, p: MARSH, z: 0.95, r: 0.5, cut: true},
  {t: T.small, p: off(RUBY, 0, 60), z: 1.6, r: 0.5},
  {t: T.c1964b, p: OBAMA, z: 1.05, r: 1, cut: true},
  {t: T.activist, p: BOOK, z: 1.05, r: -1},
  {t: T.speaking, p: HARRIS, z: 1.15, r: 1},
  {t: T.c2001b, p: MEDAL, z: 1.3, r: -1, cut: true},
  {t: T.photo2 + 0.3, p: MARSH, z: 1.0, r: 0.5, cut: true},
  {t: T.sixb, p: RUBY, z: 1.6, r: 0.5},
  {t: T.s63 + 0.3, p: MARSH, z: 1.0, r: 0.5, cut: true},
  {t: T.oneP, p: RUBY, z: 2.0, r: 0.5},
] as Shot[]).sort((p, q) => p.t - q.t);
type K = [number, number, number, number, number];
const LANDT = 0.9;
const KEYS: K[] = (() => {
  const k: K[] = [];
  SHOTS.forEach((s, i) => {
    const r = s.r ?? 0;
    const arrive = i === 0 ? 0 : s.cut ? s.t - LANDT + 0.02 : s.t;
    if (i > 0 && s.cut) k.push([s.t - LANDT + 0.0, s.p[0], s.p[1], s.z, r]);
    k.push([Math.max(0, arrive), s.p[0], s.p[1], s.z, r]);
    const next = SHOTS[i + 1];
    const until = next ? (next.cut ? next.t - LANDT - 0.03 : next.t - LANDT) : END_T;
    if (until > arrive + 0.1) k.push([until, s.p[0], s.p[1], s.z * (1 + Math.min(0.12, 0.025 * (until - arrive))), r]);
  });
  return k.sort((p, q) => p[0] - q[0]);
})();
const cam = (t: number): [number, number, number, number] => {
  for (let i = 0; i < KEYS.length - 1; i++) {
    const A = KEYS[i], B = KEYS[i + 1];
    if (t <= B[0]) {
      const dur = B[0] - A[0];
      if (dur < 0.05) return [B[1], B[2], B[3], B[4]];
      const x = clamp((t - A[0]) / dur);
      const d = Math.hypot(B[1] - A[1], B[2] - A[2]);
      const move = d > 60;
      const whip = move && d > 1500;
      const u = !move ? x : whip ? (x < 0.5 ? 0.12 * ONE(x / 0.5) : 0.88 + 0.12 * ONE((x - 0.5) / 0.5))
        : d > 700 ? x * x * x * (x * (6 * x - 15) + 10) : 1 - Math.pow(1 - x, 3);
      const lift = move && d > 700 && !whip ? 1 - Math.min(0.32, (d - 500) / 4200) * Math.sin(Math.PI * u) : 1;
      const z = Math.exp(lerp(Math.log(A[3]), Math.log(B[3]), u)) * lift;
      return [lerp(A[1], B[1], u), lerp(A[2], B[2], u), z, lerp(A[4], B[4], u)];
    }
  }
  const l = KEYS[KEYS.length - 1];
  return [l[1], l[2], l[3], l[4]];
};
const STAMPS = [T.history, T.passed, T.continued];
const shake = (t: number): [number, number] => {
  let x = 0, y = 0;
  const ev: [number, number, number][] = [...STAMPS.map((s) => [s + 0.04, 8, 0.3] as [number, number, number]), [T.tense, 4, 0.6]];
  for (const [s, amp, d] of ev) {
    if (t > s && t < s + d) {
      const k = 1 - (t - s) / d;
      x += amp * k * Math.sin((t - s) * 90); y += amp * k * Math.cos((t - s) * 77);
    }
  }
  return [x, y];
};
type Cam = {cx: number; cy: number; z: number; r: number; sx: number; sy: number};
const camAt = (t: number): Cam => {
  const [cx, cy, z, r] = cam(t);
  const [sx, sy] = shake(t);
  return {cx, cy, z, r, sx, sy};
};
const toS = (p: P, c: Cam): P => {
  const ang = (c.r * Math.PI) / 180;
  const x = (p[0] - c.cx) * c.z, y = (p[1] - c.cy) * c.z;
  return [x * Math.cos(ang) - y * Math.sin(ang) + 960 + c.sx, x * Math.sin(ang) + y * Math.cos(ang) + 540 + c.sy];
};

// ---------------------------------------------------------------- помощники
const backout = (x: number, s = 1.4) => {const q = clamp(x) - 1; return 1 + (s + 1) * q ** 3 + s * q ** 2;};
const typed = (s: string, t: number, at: number, cps = 22) => s.slice(0, Math.max(0, Math.floor((t - at) * cps)));
const ringPath = (c: P, rx: number, ry: number, seed: number) => {
  const pts: string[] = [];
  for (let i = 0; i <= 96; i++) {
    const u = i / 96;
    const th = 2.75 + 2 * Math.PI * 1.06 * u;
    const j = 0.988 + 0.024 * u;
    const tl = (-4 + (seed % 3) * 2) * Math.PI / 180;
    const ex = rx * j * Math.cos(th), ey = ry * j * Math.sin(th);
    pts.push(`${(c[0] + ex * Math.cos(tl) - ey * Math.sin(tl)).toFixed(1)},${(c[1] + ex * Math.sin(tl) + ey * Math.cos(tl)).toFixed(1)}`);
  }
  return 'M' + pts.join('L');
};
const ringK = (t: number, at: number) => {const x = clamp((t - at) / 0.6); return x * x * (3 - 2 * x);};
const rnd = (n: number) => {const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x);};

// ---------------------------------------------------------------- карта
const MapLayer: React.FC<{c: Cam}> = ({c}) => {
  const tr = `translate(${960 + c.sx} ${540 + c.sy}) rotate(${c.r}) scale(${c.z}) translate(${-c.cx} ${-c.cy})`;
  const grid: React.ReactNode[] = [];
  for (let g = 0; g <= MAP.W; g += 300) grid.push(<line key={'x' + g} x1={g} y1={0} x2={g} y2={MAP.H} />);
  for (let g = 0; g <= MAP.H; g += 300) grid.push(<line key={'y' + g} x1={0} y1={g} x2={MAP.W} y2={g} />);
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <defs>
        <radialGradient id="sea" cx="45%" cy="55%" r="70%"><stop offset="0" stopColor="#2e2e2b" /><stop offset="1" stopColor={SEA} /></radialGradient>
        <linearGradient id="land" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#151514" /><stop offset="1" stopColor={LAND} /></linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#sea)" />
      <g transform={tr}>
        <g stroke="rgba(210,210,200,.035)" strokeWidth={2 / c.z}>{grid}</g>
        <path d={MAP.d} fill="url(#land)" stroke={COAST} strokeWidth={2 / c.z} strokeLinejoin="round" style={{filter: 'blur(1.2px)'}} />
      </g>
    </svg>
  );
};
const Dust: React.FC<{t: number; c: Cam}> = ({t, c}) => {
  const dots: React.ReactNode[] = [];
  for (let i = 0; i < 90; i++) {
    const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, r2 = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1, r3 = Math.abs(Math.sin(i * 3.71) * 9123.7) % 1;
    const par = 0.15 + 0.5 * r3;
    const x = ((r1 * 2200 - c.cx * c.z * par * 0.05 + t * (6 + 10 * r3)) % 2200 + 2200) % 2200 - 140;
    const y = ((r2 * 1300 - c.cy * c.z * par * 0.05 - t * (4 + 6 * r2)) % 1300 + 1300) % 1300 - 110;
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.8 + r1) + i));
    dots.push(<circle key={i} cx={x} cy={y} r={0.8 + 1.8 * r3} fill="rgba(225,225,215,.85)" opacity={0.16 + 0.32 * tw * r3} />);
  }
  return <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, filter: 'blur(.6px)'}}>{dots}</svg>;
};

// ---------------------------------------------------------------- вид старого отпечатка: чисто чёрно-белый, зерно, царапины, пыль
const OLD_TONE = 'grayscale(1) contrast(1.14) brightness(.93)';
const OldPhoto: React.FC<{t: number; W: number; H: number; seed?: number; k?: number}> = ({t, W, H, seed = 1, k = 1}) => {
  const step = Math.floor(Math.floor(t * FPS) / 2);
  const flick = 0.05 * (rnd(step * 3.1 + seed) - 0.5);
  const lines: React.ReactNode[] = [];
  for (let i = 0; i < 3; i++) {
    const r = rnd(step * 7.3 + i * 13 + seed * 5);
    if (r > 0.5) continue;
    const x = rnd(step * 2.7 + i * 31 + seed) * W;
    lines.push(<line key={'s' + i} x1={x} y1={0} x2={x + (rnd(step + i) - 0.5) * 8} y2={H} stroke={i ? 'rgba(250,250,245,.4)' : 'rgba(10,10,10,.45)'} strokeWidth={1 + rnd(step * 1.7 + i)} />);
  }
  const dust: React.ReactNode[] = [];
  for (let i = 0; i < 9; i++) {
    const r = rnd(step * 5.9 + i * 17 + seed * 3);
    if (r > 0.45) continue;
    dust.push(<circle key={'d' + i} cx={rnd(step * 3.3 + i * 11 + seed) * W} cy={rnd(step * 4.1 + i * 23 + seed) * H} r={0.8 + 2.6 * rnd(step + i * 3)}
      fill={r < 0.22 ? 'rgba(8,8,8,.6)' : 'rgba(250,250,245,.6)'} />);
  }
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: k}}>
      <div style={{position: 'absolute', inset: 0, background: `rgba(255,255,250,${(0.04 + flick).toFixed(3)})`}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.3, mixBlendMode: 'overlay'}}><rect width={W} height={H} filter="url(#grain)" /></svg>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>{lines}{dust}</svg>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 50%, rgba(0,0,0,.5) 100%)'}} />
    </div>
  );
};

// ---------------------------------------------------------------- предметы доски
type Ring = {x: number; y: number; rx: number; ry: number; a: number; b?: number; seed?: number};
type TapeT = {text: string; a: number; b?: number; left?: number; top?: number};
const Tape: React.FC<{t: number; a: number; text: string; style: React.CSSProperties; size?: number}> = ({t, a: at, text, style, size = 30}) => {
  if (t < at) return null;
  const s = typed(text, t, at, 20);
  const cur = s.length < text.length || (Math.floor(t * 2.5) % 2 === 0 && t - at < 2.0);
  return (
    <div style={{position: 'absolute', ...style, background: 'rgba(10,10,10,.93)', padding: '8px 16px 9px', fontFamily: MONO, fontWeight: 700, fontSize: size,
      letterSpacing: 3, color: '#F0F0EC', whiteSpace: 'pre', boxShadow: '0 4px 10px rgba(0,0,0,.4)', opacity: clamp((t - at) / 0.12)}}>
      {s}<span style={{opacity: cur ? 1 : 0}}>_</span>
    </div>
  );
};
const Rings: React.FC<{t: number; W: number; H: number; rings: Ring[]; sw?: number}> = ({t, W, H, rings, sw = 4}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    {rings.filter((r) => t > r.a && t < (r.b ?? 1e9) + 0.45).map((r, i) => (
      <path key={i} d={ringPath([r.x * W, r.y * H], r.rx * W, r.ry * H, r.seed ?? i + 2)} fill="none" stroke={RED} strokeWidth={sw}
        pathLength={1} strokeDasharray={`${ringK(t, r.a)} 1`} strokeLinecap="round" opacity={1 - clamp((t - (r.b ?? 1e9)) / 0.45)} />
    ))}
  </svg>
);
const Card: React.FC<{c: Cam; t: number; a: number; p: P; ww: number; rot: number; src?: string; label?: string; ar?: number;
  tapes?: TapeT[]; rings?: Ring[]; out?: number; pos?: string}> = (
  {c, t, a: at, p, ww, rot, src, label, ar = 0.78, tapes, rings, out: gone = 1e9, pos}) => {
  if (t < at || t > gone + 0.45) return null;
  const u = clamp((t - at) / 0.55);
  const land = ONE(u);
  const s = (1.08 - 0.08 * backout(u, 0.9)) * c.z;
  const k = clamp((t - at) / 0.14) * (1 - clamp((t - gone) / 0.45));
  const spin = (rot >= 0 ? 5 : -5) * (1 - land);
  const [x, y] = toS(p, c);
  const W = ww, H = Math.round(ww * ar), B = 16, cap = label ? 64 : 16;
  if (x < -W * s || x > 1920 + W * s || y < -H * s * 1.5 || y > 1080 + H * s * 1.5) return null;
  const tape = (tapes ?? []).filter((q) => t >= q.a && t < (q.b ?? 1e9)).slice(-1)[0];
  return (
    <div style={{position: 'absolute', left: x - (W + 2 * B) / 2, top: y - (H + B + cap) / 2 - 26 * (1 - land) * c.z, width: W + 2 * B,
      transform: `scale(${s}) rotate(${rot + spin + c.r}deg)`, transformOrigin: '50% 50%', opacity: k,
      background: PAPER, padding: `${B}px ${B}px ${cap}px`, borderRadius: 3,
      boxShadow: `0 ${(30 + 50 * (1 - land)).toFixed(1)}px ${(60 + 90 * (1 - land)).toFixed(1)}px rgba(0,0,0,${(0.6 - 0.3 * (1 - land)).toFixed(3)}), 0 4px 10px rgba(0,0,0,${(0.4 * land).toFixed(3)})`}}>
      <div style={{width: W, height: H, overflow: 'hidden', background: '#222', position: 'relative'}}>
        {src ? <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos ?? '50% 50%', filter: OLD_TONE}} /> : null}
        {src ? <OldPhoto t={t} W={W} H={H} seed={ww} /> : null}
        <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 60px rgba(0,0,0,.4)'}} />
        {rings ? <Rings t={t} W={W} H={H} rings={rings} /> : null}
        {tape ? <Tape key={tape.text} t={t} a={tape.a} text={tape.text} style={{left: tape.left ?? 22, top: tape.top ?? 22}} /> : null}
      </div>
      {label ? <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 2, color: INKP, textAlign: 'center', marginTop: 16}}>{label}</div> : null}
      <svg width={40} height={90} style={{position: 'absolute', left: 26, top: -26}}>
        <path d="M14 70 V18 a9 9 0 0 1 18 0 V62 a14 14 0 0 1 -28 0 V26" fill="none" stroke="#b8bcc2" strokeWidth={4} strokeLinecap="round" />
      </svg>
    </div>
  );
};
const Sheet: React.FC<{c: Cam; t: number; a: number; p: P; W: number; H: number; rot: number; out?: number; children: React.ReactNode}> = ({c, t, a: at, p, W, H, rot, out: gone = 1e9, children}) => {
  if (t < at || t > gone + 0.45) return null;
  const u = clamp((t - at) / 0.55);
  const land = ONE(u);
  const s = (1.08 - 0.08 * backout(u, 0.9)) * c.z;
  const k = clamp((t - at) / 0.14) * (1 - clamp((t - gone) / 0.45));
  const spin = (rot >= 0 ? 4 : -4) * (1 - land);
  const [x, y] = toS(p, c);
  if (x < -W * s || x > 1920 + W * s || y < -H * s || y > 1080 + H * s) return null;
  return (
    <div style={{position: 'absolute', left: x - W / 2, top: y - H / 2 - 26 * (1 - land) * c.z, width: W, height: H,
      transform: `scale(${s}) rotate(${rot + spin + c.r}deg)`, transformOrigin: '50% 50%', opacity: k,
      background: 'linear-gradient(160deg, #EDEAE2 0%, #E0DCD2 60%, #D2CDC1 100%)',
      boxShadow: `0 ${(34 + 50 * (1 - land)).toFixed(1)}px ${(70 + 90 * (1 - land)).toFixed(1)}px rgba(0,0,0,${(0.65 - 0.3 * (1 - land)).toFixed(3)}), 0 4px 12px rgba(0,0,0,${(0.4 * land).toFixed(3)})`,
      borderRadius: 2, color: INKP, overflow: 'visible'}}>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 55%, rgba(60,55,45,.22) 100%)'}} />
      {children}
    </div>
  );
};
const Row: React.FC<{t: number; y: number; k: string; v: string; a?: number; red?: boolean; under?: number; x?: number; kw?: number}> = ({t, y, k, v, a: at, red, under, x = 70, kw = 330}) => {
  const shown = at === undefined ? v : typed(v, t, at, 18);
  const uw = under !== undefined ? ONE(clamp((t - under) / 0.5)) : 0;
  return (
    <div style={{position: 'absolute', left: x, right: 70, top: y, display: 'flex', alignItems: 'baseline', fontFamily: MONO, fontSize: 30, letterSpacing: 2}}>
      <div style={{width: kw, fontWeight: 500, color: 'rgba(27,26,24,.55)'}}>{k}</div>
      <div style={{position: 'relative', fontWeight: 700, color: red ? '#b3120c' : INKP}}>
        {shown}
        {uw > 0 ? <div style={{position: 'absolute', left: -4, bottom: -7, height: 3, width: `calc(${uw * 100}% + 8px)`, background: RED, borderRadius: 3, opacity: 0.9}} /> : null}
      </div>
    </div>
  );
};
const Clip: React.FC<{x: number; y: number}> = ({x, y}) => (
  <svg width={40} height={90} style={{position: 'absolute', left: x, top: y}}>
    <path d="M14 70 V18 a9 9 0 0 1 18 0 V62 a14 14 0 0 1 -28 0 V26" fill="none" stroke="#b8bcc2" strokeWidth={4} strokeLinecap="round" />
  </svg>
);
// личное дело Руби
const DW = 1300, DH = 780;
const Dossier: React.FC<{t: number}> = ({t}) => (
  <>
    <div style={{position: 'absolute', left: 70, right: 70, top: 46, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontWeight: 700,
      fontSize: 22, letterSpacing: 5, color: 'rgba(27,26,24,.6)'}}><span>{'CASE FILE  No. 1114'}</span><span>{'NEW ORLEANS · 1960'}</span></div>
    <div style={{position: 'absolute', left: 820, top: 128, width: 440, padding: '14px 14px 52px', background: '#F1EFE9', transform: 'rotate(3deg)',
      boxShadow: '0 16px 30px rgba(0,0,0,.35), 0 2px 6px rgba(0,0,0,.3)'}}>
      <div style={{width: 412, height: 359, overflow: 'hidden', position: 'relative', background: '#222'}}>
        <Img src={staticFile('film/hero.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%', filter: OLD_TONE}} />
        <OldPhoto t={t} W={412} H={359} seed={7} />
        <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 50px rgba(0,0,0,.45)'}} />
        <Rings t={t} W={412} H={359} rings={[{x: 0.5, y: 0.5, rx: 0.42, ry: 0.44, a: T.center, b: T.s21, seed: 3}]} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 12, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: 4, color: INKP}}>{'RUBY BRIDGES · 1960'}</div>
      <Clip x={30} y={-30} />
    </div>
    <div style={{position: 'absolute', left: 70, right: 70, top: 86, height: 2, background: 'rgba(27,26,24,.35)'}} />
    <div style={{position: 'absolute', left: 66, top: 108, fontFamily: SERIF, fontWeight: 600, fontSize: 118, lineHeight: 1, color: INKP}}>{'Ruby Bridges'}</div>
    <Rings t={t} W={DW} H={DH} rings={[{x: 0.3, y: 0.215, rx: 0.29, ry: 0.1, a: T.changed, b: T.cal, seed: 4}, {x: 0.3, y: 0.215, rx: 0.29, ry: 0.1, a: T.name + 0.2, b: T.history + 1.2, seed: 5}]} />
    <Row t={t} y={262} k={'AGE'} v="6" />
    <Row t={t} y={316} k={'BORN'} v={'SEPT 8, 1954'} />
    <Row t={t} y={370} k={'BIRTHPLACE'} v={'TYLERTOWN, MISS.'} />
    <Row t={t} y={424} k={'SCHOOL'} v={'WILLIAM FRANTZ'} />
    <Row t={t} y={478} k={'MOTHER'} v={'LUCILLE · SUPPORTS'} a={T.supported} />
    {t < T.lost ? <Row t={t} y={532} k={'FATHER'} v={'ABON · WORRIED'} a={T.worried} red under={T.s24 + 0.3} />
      : <Row t={t} y={532} k={'FATHER'} v={'LOST HIS JOB'} a={T.lost} red under={T.lost + 1.0} />}
    <Row t={t} y={590} k={'RELATIVES'} v={'ALSO AFFECTED'} a={T.relatives} red />
  </>
);
// листок отрывного календаря (14 ноября 1960 года – понедельник)
const Calendar: React.FC<{t: number}> = ({t}) => (
  <>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 120, background: '#8f1410', color: '#F2EFE8', textAlign: 'center',
      fontFamily: MONO, fontWeight: 700, fontSize: 46, letterSpacing: 10, lineHeight: '120px'}}>{'NOVEMBER'}</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 136, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 10, color: 'rgba(27,26,24,.55)'}}>1960</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontSize: 320, lineHeight: 1, color: INKP}}>14</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: 'rgba(27,26,24,.7)'}}>{'MONDAY'}</div>
    <Rings t={t} W={480} H={620} rings={[{x: 0.5, y: 0.47, rx: 0.36, ry: 0.27, a: T.cal + 1.0, seed: 9}]} sw={5} />
    <div style={{position: 'absolute', left: 0, right: 0, top: -14, height: 14, backgroundImage: 'radial-gradient(circle at 12px 14px, #0e0e0d 6px, transparent 7px)', backgroundSize: '40px 14px'}} />
  </>
);
// тест школьного совета
const TestPaper: React.FC<{t: number}> = ({t}) => (
  <>
    <div style={{position: 'absolute', left: 50, right: 50, top: 40, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: 5, color: 'rgba(27,26,24,.6)'}}>{'ORLEANS PARISH SCHOOL BOARD'}</div>
    <div style={{position: 'absolute', left: 50, right: 50, top: 76, height: 2, background: 'rgba(27,26,24,.35)'}} />
    <div style={{position: 'absolute', left: 50, top: 100, fontFamily: SERIF, fontWeight: 600, fontSize: 84, lineHeight: 1, color: INKP}}>{'Transfer Test'}</div>
    <Row t={t} x={50} kw={260} y={230} k={'YEAR'} v="1960" />
    <Row t={t} x={50} kw={260} y={290} k={'APPLICANT'} v={'RUBY BRIDGES'} a={T.test + 1.2} />
    <Row t={t} x={50} kw={260} y={350} k={'RESULT'} v={'PASSED'} a={T.passed} red under={T.passed + 0.5} />
    <Row t={t} x={50} kw={260} y={410} k={'SCHOOL'} v={'WILLIAM FRANTZ'} a={T.selected} />
    <Clip x={40} y={-30} />
  </>
);
// учительница
const Teacher: React.FC<{t: number}> = ({t}) => (
  <>
    <div style={{position: 'absolute', left: 50, right: 50, top: 40, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: 5, color: 'rgba(27,26,24,.6)'}}>
      <span>{'TEACHER'}</span><span>{'1960 – 1961'}</span></div>
    <div style={{position: 'absolute', left: 50, right: 50, top: 76, height: 2, background: 'rgba(27,26,24,.35)'}} />
    <div style={{position: 'absolute', left: 46, top: 100, fontFamily: SERIF, fontWeight: 600, fontSize: 104, lineHeight: 1, color: INKP}}>{'Barbara Henry'}</div>
    <Rings t={t} W={900} H={600} rings={[{x: 0.4, y: 0.25, rx: 0.4, ry: 0.11, a: T.henry + 0.6, b: T.boston - 0.5, seed: 6}]} />
    <Row t={t} x={50} kw={260} y={240} k={'FROM'} v={'BOSTON, MASS.'} a={T.boston} />
    <Row t={t} x={50} kw={260} y={300} k={'CLASS'} v={'1 STUDENT'} a={T.s38b} red under={T.s38b + 0.6} />
    <Row t={t} x={50} kw={260} y={360} k={''} v={'TAUGHT'} a={T.taught} />
    <Row t={t} x={50} kw={260} y={410} k={''} v={'HELPED'} a={T.helped} />
    <Row t={t} x={50} kw={260} y={460} k={''} v={'SUPPORTED'} a={T.supp2} />
    <Clip x={40} y={-30} />
  </>
);

// точка города
const Pin: React.FC<{c: Cam; t: number; a: number; p: P; name?: string; out?: number; small?: boolean}> = ({c, t, a: at, p, name, out: gone = 1e9, small}) => {
  if (t < at || t > gone + 0.5) return null;
  const k = ONE(clamp((t - at) / 0.4)) * (1 - clamp((t - gone) / 0.5));
  const [x, y] = toS(p, c);
  const pulse = 0.5 + 0.5 * Math.sin((t - at) * 3.2);
  const g = (small ? 10 : 18) + 14 * pulse;
  return (
    <>
      <div style={{position: 'absolute', left: x - 160, top: y - 160, width: 320, height: 320, borderRadius: '50%', opacity: k * 0.6,
        background: `radial-gradient(circle, rgba(255,90,70,.5) 0, rgba(255,60,50,.2) ${g + 10}px, rgba(255,60,50,0) ${g + 100}px)`}} />
      <div style={{position: 'absolute', left: x - 6, top: y - 6, width: 12, height: 12, borderRadius: '50%', background: '#ffe6e0',
        boxShadow: `0 0 8px 3px rgba(255,100,80,.95), 0 0 ${g}px 6px rgba(255,60,50,.7)`, transform: `scale(${(small ? 0.3 : 0.4) + (small ? 0.4 : 0.6) * k})`}} />
      {name ? <div style={{position: 'absolute', left: x + 20, top: y - 13, opacity: k, fontFamily: MONO, fontWeight: 700, fontSize: 22,
        letterSpacing: 4, color: '#efe2de', textShadow: '0 0 10px rgba(255,80,60,.6)', whiteSpace: 'nowrap'}}>{name}</div> : null}
    </>
  );
};
// пунктирный маршрут со светящейся головой
const Route: React.FC<{c: Cam; t: number; a: number; b: number; pts: P[]; head?: boolean; out?: number}> = ({c, t, a: at, b, pts, head, out: gone = 1e9}) => {
  if (t < at || t > gone + 0.5) return null;
  const vis = 1 - clamp((t - gone) / 0.5);
  const u = ONE(clamp((t - at) / (b - at)));
  const S = pts.map((p) => toS(p, c));
  const segs = S.slice(1).map((q, i) => Math.hypot(q[0] - S[i][0], q[1] - S[i][1]));
  const tot = segs.reduce((x, y) => x + y, 0);
  let L = u * tot; const o: P[] = [S[0]];
  for (let i = 0; i < segs.length; i++) {
    if (L <= segs[i]) {const f = L / segs[i]; o.push([lerp(S[i][0], S[i + 1][0], f), lerp(S[i][1], S[i + 1][1], f)]); break;}
    L -= segs[i]; o.push(S[i + 1]);
  }
  const hd = o[o.length - 1];
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: vis}}>
      <polyline points={o.map((p) => p.join(',')).join(' ')} fill="none" stroke="rgba(255,60,50,.85)" strokeWidth={3} strokeDasharray="10 9" strokeLinecap="round" />
      {head && u < 1 ? <><circle cx={hd[0]} cy={hd[1]} r={22} fill="rgba(255,70,60,.25)" /><circle cx={hd[0]} cy={hd[1]} r={9} fill="#ffe0da" /></> : null}
    </svg>
  );
};
// огоньки по всей стране: фото того дня облетели страну / люди начали поддерживать семью
const Nation: React.FC<{c: Cam; t: number; a: number; out: number}> = ({c, t, a: at, out: gone}) => (
  <>{NATION.map((p, i) => <Pin key={i} c={c} t={t} a={at + 0.18 * ((i * 7) % NATION.length)} p={p} out={gone} small />)}</>
);
// письма: конверты летят из городов в Новый Орлеан
const Letters: React.FC<{c: Cam; t: number; a: number; out: number}> = ({c, t, a: at, out: gone}) => {
  if (t < at || t > gone + 0.5) return null;
  const vis = 1 - clamp((t - gone) / 0.5);
  const items: React.ReactNode[] = [];
  NATION.forEach((src, i) => {
    for (let j = 0; j < 2; j++) {
      const st = at + 0.25 * ((i * 5 + j * 3) % NATION.length) / 2 + j * 1.2;
      const u = clamp((t - st) / 2.4);
      if (u <= 0 || u >= 1) continue;
      const e = u * u * (3 - 2 * u);
      const mid: P = [(src[0] + NOLA[0]) / 2, Math.min(src[1], NOLA[1]) - 500];
      const q: P = [(1 - e) ** 2 * src[0] + 2 * (1 - e) * e * mid[0] + e * e * NOLA[0], (1 - e) ** 2 * src[1] + 2 * (1 - e) * e * mid[1] + e * e * NOLA[1]];
      const [x, y] = toS(q, c);
      const s = Math.max(0.6, c.z * 1.6);
      items.push(
        <g key={i + '-' + j} transform={`translate(${x} ${y}) scale(${s}) rotate(${(rnd(i + j) - 0.5) * 30})`} opacity={Math.min(1, u * 6, (1 - u) * 6)}>
          <rect x={-22} y={-14} width={44} height={28} fill="#ECE9E0" stroke="#2a2a28" strokeWidth={1.5} />
          <path d="M-22 -14 L0 4 L22 -14" fill="none" stroke="#2a2a28" strokeWidth={1.5} />
        </g>);
    }
  });
  return <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: vis}}>{items}</svg>;
};
// штамп
const Stamp: React.FC<{c: Cam; t: number; a: number; p: P; text: string; out?: number}> = ({c, t, a: at, p, text, out: gone = 1e9}) => {
  if (t < at || t > gone + 0.45) return null;
  const u = clamp((t - at) / 0.22);
  const s = c.z * (1.7 - 0.7 * backout(u, 2.0));
  const [x, y] = toS(p, c);
  return (
    <div style={{position: 'absolute', left: x - 400, top: y - 60, width: 800, display: 'flex', justifyContent: 'center',
      transform: `scale(${s}) rotate(${-10 + c.r}deg)`, opacity: clamp(u * 3) * (1 - clamp((t - gone) / 0.45))}}>
      <div style={{fontFamily: DISP, fontWeight: 800, fontSize: 52, letterSpacing: 2, color: RED, border: `9px solid ${RED}`, padding: '8px 26px 10px',
        filter: 'url(#grunge)', whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};

// ---------------------------------------------------------------- карточки поверх экрана
const RollWord: React.FC<{t: number; a: number; final: string}> = ({t, a: at, final}) => (
  <span>{final.split('').map((ch, i) => {
    const st = at + 0.12 * i;
    const k = ONE(clamp((t - st) / 0.45));
    const isD = /\d/.test(ch);
    const show = isD && k < 1 ? String((Number(ch) + Math.floor((1 - k) * 9)) % 10) : ch;
    return <span key={i} style={{display: 'inline-block', opacity: clamp((t - st) / 0.15), transform: `translateY(${(1 - k) * 30}px)`,
      filter: k < 0.95 ? `blur(${(1 - k) * 6}px)` : undefined}}>{show}</span>;
  })}</span>
);
const Dark: React.FC<{o?: number}> = ({o = 0.9}) => <AbsoluteFill style={{background: `rgba(8,8,7,${o})`}} />;
const YearCard: React.FC<{t: number; a: number; b: number; big: string; top: string; sub?: string; size?: number; dot?: boolean}> = ({t, a: at, b, big, top, sub, size = 230, dot = true}) => {
  const L = clamp((t - at) / 0.35) * (1 - clamp((t - b) / 0.5));
  if (L <= 0) return null;
  const lw = 300 * ONE(clamp((t - at - 0.2) / 0.6));
  return (
    <AbsoluteFill style={{opacity: L}}>
      <Dark />
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(255,250,235,${0.14 * Math.exp(-(t - at) * 3)}) 0, rgba(0,0,0,0) 60%)`}} />
      <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 8, color: DIMTXT}}>
        {typed(top, t, at + 0.2, 30)}
      </div>
      <div style={{position: 'absolute', top: 340, width: '100%', textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontSize: size, lineHeight: 1, letterSpacing: 14, color: '#F2F0EA'}}>
        <RollWord t={t} a={at + 0.15} final={big} />{dot ? <span style={{color: RED, opacity: clamp((t - at - 0.8) / 0.2)}}>.</span> : null}
      </div>
      <div style={{position: 'absolute', top: 590, left: 960 - 160 - lw, width: lw, height: 2, background: 'rgba(230,228,220,.5)'}} />
      <div style={{position: 'absolute', top: 590, left: 960 + 160, width: lw, height: 2, background: 'rgba(230,228,220,.5)'}} />
      {sub ? <div style={{position: 'absolute', top: 340 + size + 80, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 36, letterSpacing: 7,
        color: '#ff5b50'}}>{typed(sub, t, at + 0.7, 30)}</div> : null}
    </AbsoluteFill>
  );
};
// годы бегут от 1960 к сегодняшнему дню
const Decades: React.FC<{t: number; a: number; b: number}> = ({t, a: at, b}) => {
  const L = clamp((t - at) / 0.3) * (1 - clamp((t - b) / 0.45));
  if (L <= 0) return null;
  const y = Math.round(1960 + (2026 - 1960) * ONE(clamp((t - at - 0.1) / 1.6)));
  return (
    <AbsoluteFill style={{opacity: L}}>
      <Dark />
      <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 8, color: DIMTXT}}>{typed('1960  →', t, at, 30)}</div>
      <div style={{position: 'absolute', top: 340, width: '100%', textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontSize: 230, lineHeight: 1, letterSpacing: 14, color: '#F2F0EA', fontVariantNumeric: 'tabular-nums'}}>{y}</div>
      <div style={{position: 'absolute', top: 650, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 36, letterSpacing: 7, color: '#ff5b50'}}>{typed('DECADES LATER', t, at + 1.0, 30)}</div>
    </AbsoluteFill>
  );
};
// тезис: строка, красное зачёркивание, ответ с засечками
const Thesis: React.FC<{t: number; a: number; b: number; l1: string; ans: string}> = ({t, a: at, b, l1, ans}) => {
  const L = clamp((t - at) / 0.3) * (1 - clamp((t - b) / 0.45));
  if (L <= 0) return null;
  const strike = ONE(clamp((t - at - 0.55) / 0.25));
  const sh = typed(l1, t, at + 0.05, 30);
  return (
    <AbsoluteFill style={{opacity: L}}>
      <Dark o={0.93} />
      <div style={{position: 'absolute', top: 360, left: 0, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative', fontFamily: MONO, fontWeight: 700, fontSize: 56, letterSpacing: 8, color: TXT}}>
          {sh}<span style={{visibility: 'hidden'}}>{l1.slice(sh.length)}</span>
          {strike > 0 ? <div style={{position: 'absolute', left: -10, top: 34, height: 6, width: `calc((100% + 20px) * ${strike.toFixed(4)})`, background: RED}} /> : null}
        </div>
      </div>
      <div style={{position: 'absolute', top: 470, width: '100%', textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontSize: 140, letterSpacing: 8, color: '#F2F0EA'}}>
        {typed(ans, t, at + 0.85, 24)}<span style={{color: RED, opacity: t > at + 0.85 + ans.length / 24 ? 1 : 0}}>.</span>
      </div>
    </AbsoluteFill>
  );
};
// список: строки печатаются на своих словах; зачёркнутые – красной линией; внизу ответ
const ListCard: React.FC<{t: number; a: number; b: number; items: {text: string; a: number; strike?: boolean; red?: boolean}[]; ans?: {text: string; a: number}}> = ({t, a: at, b, items, ans}) => {
  const L = clamp((t - at) / 0.3) * (1 - clamp((t - b) / 0.45));
  if (L <= 0) return null;
  const top0 = ans ? 250 : 300;
  return (
    <AbsoluteFill style={{opacity: L}}>
      <Dark o={0.93} />
      {items.map((it, i) => {
        if (t < it.a) return null;
        const sh = typed(it.text, t, it.a, 28);
        const st = it.strike ? ONE(clamp((t - it.a - 0.45) / 0.25)) : 0;
        return (
          <div key={i} style={{position: 'absolute', top: top0 + i * 120, width: '100%', display: 'flex', justifyContent: 'center'}}>
            <div style={{position: 'relative', fontFamily: it.red ? SERIF : MONO, fontWeight: it.red ? 600 : 700, fontSize: it.red ? 96 : 54, letterSpacing: it.red ? 6 : 8,
              color: it.red ? '#F2F0EA' : TXT, opacity: it.strike && st >= 1 ? 0.55 : 1}}>
              {sh}<span style={{visibility: 'hidden'}}>{it.text.slice(sh.length)}</span>{it.red && sh.length === it.text.length ? <span style={{color: RED}}>.</span> : null}
              {st > 0 ? <div style={{position: 'absolute', left: -10, top: 33, height: 6, width: `calc((100% + 20px) * ${st.toFixed(4)})`, background: RED}} /> : null}
            </div>
          </div>);
      })}
      {ans && t > ans.a ? <div style={{position: 'absolute', top: top0 + items.length * 120 + 40, width: '100%', textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontSize: 120, letterSpacing: 6, color: '#F2F0EA'}}>
        {typed(ans.text, t, ans.a, 22)}<span style={{color: RED, opacity: t > ans.a + ans.text.length / 22 ? 1 : 0}}>.</span></div> : null}
    </AbsoluteFill>
  );
};
// титр в начале: имя и подзаголовок поверх луча
const Title: React.FC<{t: number}> = ({t}) => {
  const L = clamp((t - 0.3) / 0.6) * (1 - clamp((t - T.changed - 0.9) / 0.5));
  if (L <= 0) return null;
  return (
    <AbsoluteFill style={{opacity: L, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', bottom: 110, width: '100%', display: 'flex', justifyContent: 'center'}}>
        {t > SS(1) - 0.1 ? <div style={{background: 'rgba(10,10,10,.93)', padding: '10px 22px 11px', fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 8,
          color: '#F2F0EA', boxShadow: '0 6px 16px rgba(0,0,0,.5)'}}>{typed('THE GIRL WHO CHANGED HISTORY', t, SS(1) - 0.1, 30)}</div> : null}
      </div>
    </AbsoluteFill>
  );
};
// финал
const Finale: React.FC<{t: number; a: number}> = ({t, a: at}) => {
  if (t < at) return null;
  const k = (d: number) => ONE(clamp((t - at - d) / 0.6));
  const rise = (d: number) => ({opacity: k(d), transform: `translateY(${(1 - k(d)) * 24}px)`});
  const kb = 1.0 + 0.05 * clamp((t - at) / 9);
  const photoIn = ONE(clamp((t - at - 0.1) / 0.9));
  const walk = w(65, 'walk') - 0.3 - at;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: '#0b0b0a'}} />
      <div style={{position: 'absolute', left: 60, top: 0, width: 560, height: 1080, overflow: 'hidden',
        WebkitMaskImage: 'linear-gradient(90deg, #000 70%, rgba(0,0,0,0) 100%)', maskImage: 'linear-gradient(90deg, #000 70%, rgba(0,0,0,0) 100%)'}}>
        <Img src={staticFile('film/finale.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 40%', opacity: photoIn,
          transform: `scale(${kb})`, transformOrigin: '50% 45%', filter: OLD_TONE}} />
        <OldPhoto t={t} W={560} H={1080} seed={11} k={0.8 * photoIn} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(11,11,10,0) 72%, #0b0b0a 100%)'}} />
      </div>
      <div style={{position: 'absolute', left: 700, top: 330, width: 600}}>
        <div style={{...rise(0.3), fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: DIMTXT}}>{'RUBY BRIDGES'}</div>
        <div style={{...rise(0.5), fontFamily: SERIF, fontWeight: 600, fontSize: 104, color: '#F2F0EA', marginTop: 18, whiteSpace: 'nowrap'}}>{'14.11.1960'}</div>
        <div style={{...rise(0.9), fontFamily: MONO, fontWeight: 700, fontSize: 38, letterSpacing: 6, color: TXT, marginTop: 34}}>{'AGE 6'}</div>
      </div>
      <div style={{position: 'absolute', left: 1330, top: 300, width: 2, height: 420 * k(walk - 0.3), background: 'rgba(230,228,220,.3)'}} />
      <div style={{position: 'absolute', left: 1380, top: 330, width: 500}}>
        <div style={{...rise(walk), fontFamily: SERIF, fontWeight: 600, fontSize: 92, lineHeight: 1.02, color: RED}}>{'SHE WENT'}<br />{'TO SCHOOL'}<span style={{color: RED}}>.</span></div>
        <div style={{...rise(walk + 1.6), fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 5, color: TXT, marginTop: 30, lineHeight: 1.5}}>{'AND CHANGED'}<br />{'HISTORY'}</div>
      </div>
    </AbsoluteFill>
  );
};
// старая плёнка поверх всего кадра: мерцание, царапины во весь кадр, пыль, волоски, прожиг по краям
const FilmLook: React.FC<{t: number; f: number}> = ({t, f}) => {
  const step = Math.floor(f / 2);
  const flick = 0.06 * (rnd(f * 1.7) - 0.5) + 0.03 * Math.sin(t * 9.1);
  const lines: React.ReactNode[] = [];
  for (let i = 0; i < 3; i++) {
    const life = Math.floor(f / (6 + i * 3));
    if (rnd(life * 4.7 + i * 19) > 0.42) continue;
    const x = rnd(life * 2.3 + i * 7) * 1920 + Math.sin(f * 0.6 + i) * 4;
    lines.push(<line key={'l' + i} x1={x} y1={-10} x2={x + (rnd(life + i) - 0.5) * 30} y2={1090} stroke={i % 2 ? 'rgba(245,245,240,.22)' : 'rgba(0,0,0,.3)'} strokeWidth={1 + 1.5 * rnd(life * 3 + i)} />);
  }
  const specks: React.ReactNode[] = [];
  for (let i = 0; i < 14; i++) {
    const r = rnd(step * 5.1 + i * 13);
    if (r > 0.35) continue;
    specks.push(<circle key={'d' + i} cx={rnd(step * 3.7 + i * 11) * 1920} cy={rnd(step * 2.9 + i * 29) * 1080} r={1 + 3.5 * rnd(step + i * 7)}
      fill={r < 0.15 ? 'rgba(0,0,0,.6)' : 'rgba(245,245,240,.45)'} />);
  }
  const hair = rnd(Math.floor(f / 12) * 9.3) < 0.18;
  const hx = rnd(Math.floor(f / 12) * 3.1) * 1700 + 100, hy = rnd(Math.floor(f / 12) * 5.3) * 900 + 90;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: flick > 0 ? `rgba(255,255,250,${(flick * 0.7).toFixed(3)})` : `rgba(0,0,0,${(-flick).toFixed(3)})`}} />
      <AbsoluteFill style={{opacity: 0.16, mixBlendMode: 'overlay'}}><svg width={1920} height={1080}><rect width={1920} height={1080} filter="url(#grain)" /></svg></AbsoluteFill>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {lines}{specks}
        {hair ? <path d={`M${hx},${hy} q 30,-40 60,-10 t 50,30 t 40,-20`} fill="none" stroke="rgba(0,0,0,.45)" strokeWidth={1.6} /> : null}
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 42%, rgba(0,0,0,.72) 100%)'}} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- фильм
export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const c = camAt(t);
  const pb = camAt(t - 1 / FPS);
  const vx = (c.cx - pb.cx) * c.z, vy = (c.cy - pb.cy) * c.z, vz = Math.abs(Math.log(c.z / pb.z)) * 900;
  const isCut = Math.hypot(vx, vy) > 420 || vz > 120;
  let bx = isCut ? 0 : Math.min(10, Math.max(0, Math.abs(vx) - 14) * 0.11) + Math.min(3, vz * 0.02);
  let by = isCut ? 0 : Math.min(10, Math.max(0, Math.abs(vy) - 14) * 0.11) + Math.min(3, vz * 0.02);
  for (let i = 1; i < KEYS.length; i++) {
    const A = KEYS[i - 1], Bk = KEYS[i];
    const dd = Math.hypot(Bk[1] - A[1], Bk[2] - A[2]);
    if (dd <= 1500 || Bk[0] - A[0] < 0.05) continue;
    const wv = Math.max(0, 1 - Math.abs(t - (A[0] + Bk[0]) / 2) / 0.16);
    bx += 18 * wv * Math.abs(Bk[1] - A[1]) / dd; by += 18 * wv * Math.abs(Bk[2] - A[2]) / dd;
  }
  let focus = 0;
  for (let i = 1; i < KEYS.length; i++) {
    const A = KEYS[i - 1], Bk = KEYS[i];
    if (Math.hypot(Bk[1] - A[1], Bk[2] - A[2]) < 60) continue;
    const x = t - Bk[0];
    if (x >= -0.05 && x < 0.5) focus = Math.max(focus, 2.6 * (1 - clamp(x / 0.5)) ** 2);
  }
  const env = (s: number, e: number) => clamp((t - s) / 0.35) * (1 - clamp((t - e) / 0.5));
  const CARDS: [number, number][] = [[T.c1950, T.c1950b], [T.c1954, T.court], [T.thesis1, T.s15], [T.born, T.bornb], [T.s25, T.s25b], [T.thesis2, T.henry],
    [T.s38, T.s38b], [T.c1961, T.c1961b], [T.thesis3, T.symbol], [T.strikes, T.s55e], [T.c1964, T.c1964b], [T.c2001, T.c2001b], [T.decades, T.photo2], [T.words, T.s63]];
  const cardK = Math.max(...CARDS.map(([s, e]) => env(s, e)));
  const push = 1 + 0.07 * ONE(cardK);
  const bAll = focus + 3 * cardK;
  const blurX = bx + bAll, blurY = by + bAll;
  // напряжение: свет на доске проседает
  const dim = 0.35 * (env(T.s24, T.s25 - 0.3) + env(T.tense - 0.2, T.s44 - 0.3));
  const finDip = clamp((t - T.finale) / 0.45);
  const spotOpen = ONE(clamp((t - 0.1) / 1.4));
  const spotA = t < T.cal ? 1 - clamp((t - T.changed - 0.2) / 0.8) : 0;
  const hero = toS(HERO, c);
  const fadeOut = clamp((t - (END_T - 1.2)) / 1.2);
  const tiltX = 16 + 3 * Math.sin(t / 7.3) - 6 * Math.max(env(T.back, T.c1950), env(T.photos, T.recalled - 0.5), env(T.support, T.c1961));
  const tiltY = 3.5 * Math.sin(t / 9.1 + 1.2);
  const fadeIn = clamp(t / 0.6);
  // дрожание кадрового окна, как у старого проектора
  const weave = [Math.sin(f * 0.9) * 0.8 + (rnd(f) - 0.5) * 1.2, Math.sin(f * 0.37) * 1.0 + (rnd(f * 3.3) - 0.5) * 1.4];
  return (
    <AbsoluteFill style={{background: SEA, overflow: 'hidden'}}>
      <FilmFonts />
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <filter id="grunge"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} />
            <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.6" /><feComposite in="SourceGraphic" operator="in" /></filter>
          <filter id="mb" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={`${blurX.toFixed(2)} ${blurY.toFixed(2)}`} /></filter>
          <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={1} seed={f % 11} /><feColorMatrix type="saturate" values="0" /></filter>
        </defs>
      </svg>
      <AbsoluteFill style={{transform: `translate(${weave[0].toFixed(2)}px, ${weave[1].toFixed(2)}px)`}}>
      <AbsoluteFill style={{perspective: 1900, perspectiveOrigin: '50% 30%'}}>
      <AbsoluteFill style={{transform: `rotateX(${tiltX.toFixed(3)}deg) rotateY(${tiltY.toFixed(3)}deg) scale(${(1.16 * push).toFixed(4)})`, transformOrigin: '50% 55%',
        opacity: fadeIn * (1 - fadeOut), filter: blurX > 0.3 || blurY > 0.3 ? 'url(#mb)' : undefined}}>
        <MapLayer c={c} />
        <Dust t={t} c={c} />
        {/* города */}
        <Pin c={c} t={t} a={T.nola - 0.3} p={NOLA} name={'NEW ORLEANS'} />
        <Pin c={c} t={t} a={T.court - 0.6} p={DC} name={'WASHINGTON'} out={T.s15} />
        <Pin c={c} t={t} a={T.bornb - 0.6} p={TYL} name={'TYLERTOWN'} out={T.s20} />
        <Pin c={c} t={t} a={T.boston - 0.4} p={BOS} name={'BOSTON'} out={T.s38b} />
        <Route c={c} t={t} a={T.moved} b={T.moved + 1.4} pts={RAIL} head out={T.s20 - 0.2} />
        <Route c={c} t={t} a={T.boston + 0.2} b={T.boston + 2.2} pts={BOSROUTE} head out={T.s38 + 0.2} />
        <Nation c={c} t={t} a={T.across - 0.4} out={T.recalled - 0.5} />
        <Nation c={c} t={t} a={T.support - 0.2} out={T.c1961 + 0.2} />
        <Letters c={c} t={t} a={T.letters} out={T.c1961} />
        {/* листы */}
        <Sheet c={c} t={t} a={0.2} p={HERO} W={DW} H={DH} rot={-1.5}><Dossier t={t} /></Sheet>
        <Sheet c={c} t={t} a={T.cal + 0.1} p={CAL} W={480} H={620} rot={2.5} out={T.canal + 1}><Calendar t={t} /></Sheet>
        <Sheet c={c} t={t} a={T.test - 0.5} p={TEST} W={900} H={520} rot={-2} out={T.bornb}><TestPaper t={t} /></Sheet>
        <Sheet c={c} t={t} a={T.henry - 0.2} p={TEACH} W={900} H={560} rot={1.5} out={T.everyday + 1}><Teacher t={t} /></Sheet>
        {/* фото */}
        <Card c={c} t={t} a={T.s5 - 0.6} p={MARSH} ww={MW} ar={MAR} rot={-1} src="film/marshals.jpg" label={'NEW ORLEANS · NOVEMBER 1960'}
          tapes={[{text: 'AGE 6', a: T.six, b: T.marshals1 - 0.2, left: 380, top: 40}, {text: 'U.S. MARSHALS', a: T.marshals1, b: T.name},
            {text: 'U.S. MARSHALS', a: T.marshals2, b: T.walked + 1.5}, {text: 'EVERY DAY', a: T.everyday + 0.2, b: T.still},
            {text: 'ONE SMALL STEP', a: T.small, b: T.strikes}, {text: 'AGE 6', a: T.sixb, b: T.words, left: 380, top: 40}, {text: 'ONE PERSON', a: T.oneP, left: 380, top: 40}]}
          rings={[{x: 0.49, y: 0.6, rx: 0.08, ry: 0.36, a: T.girl, b: T.marshals1 + 0.4, seed: 2}, {x: 0.16, y: 0.55, rx: 0.13, ry: 0.46, a: T.marshals2 + 0.2, b: T.walked, seed: 3},
            {x: 0.49, y: 0.6, rx: 0.08, ry: 0.36, a: T.sixb + 0.2, b: T.words, seed: 4}, {x: 0.49, y: 0.6, rx: 0.08, ry: 0.36, a: T.oneP + 0.2, seed: 5}]} />
        <Card c={c} t={t} a={T.crowd - 0.5} p={PROT} ww={1050} ar={0.658} rot={1.5} src="film/protest.jpg" label={'PROTEST · LITTLE ROCK, ARK. · 1959'}
          tapes={[{text: 'A CROWD', a: T.crowd + 0.3, b: T.s5}, {text: 'PROTESTERS', a: T.protesters + 0.2, b: T.safe}, {text: 'SHOUTING', a: T.shouting, b: T.first},
            {text: 'STILL THERE', a: T.still + 0.2, b: T.tense}, {text: 'TENSE', a: T.tense + 0.1, b: T.s44}]}
          rings={[{x: 0.55, y: 0.33, rx: 0.17, ry: 0.2, a: T.opposed, b: T.safe - 0.3, seed: 6}]} />
        <Card c={c} t={t} a={T.canal - 0.5} p={CANAL} ww={1000} ar={0.63} rot={1.5} src="film/canal_st.jpg" label={'CANAL STREET · ABOUT 1960'} out={T.s5}
          tapes={[{text: 'NEW ORLEANS', a: T.canal + 0.4}]} />
        <Card c={c} t={t} a={T.c1950b - 0.6} p={FOUNT} ww={900} ar={0.795} rot={-1.5} src="film/fountain.jpg" label={'OKLAHOMA CITY · 1939'} out={T.court}
          tapes={[{text: '"COLORED"', a: T.color}]} />
        <Card c={c} t={t} a={T.schools - 0.5} p={SCHH} ww={760} ar={1.05} rot={2} src="film/school_house.jpg" label={'CLASSROOM · 1941'} out={T.court}
          tapes={[{text: 'SEPARATE SCHOOLS', a: T.schools + 0.3}]} />
        <Card c={c} t={t} a={T.facil - 0.5} p={WAIT} ww={760} ar={1.05} rot={-2} src="film/waiting_room.jpg" label={'BUS STATION · 1943'} out={T.court}
          tapes={[{text: 'UNEQUAL', a: T.unequal}]} />
        <Card c={c} t={t} a={T.court - 0.7} p={COURT} ww={760} ar={1.0} rot={1.5} src="film/court.jpg" label={'U.S. SUPREME COURT'} out={T.s15} pos="50% 60%"
          tapes={[{text: 'MAY 17, 1954', a: T.court + 0.2}]} />
        <Card c={c} t={t} a={T.unconst - 0.6} p={JUDG} ww={620} ar={1.2} rot={-2} src="film/judgment.jpg" label={'BROWN V. BOARD OF EDUCATION'} out={T.s15} pos="50% 30%"
          tapes={[{text: 'UNCONSTITUTIONAL', a: T.unconst + 0.1, left: 20, top: 300}]} />
        <Card c={c} t={t} a={T.s15 - 0.5} p={NOLAW} ww={900} ar={0.823} rot={1.5} src="film/nola_whites.jpg" label={'NEW ORLEANS · LATE 1960S'} out={T.bornb}
          tapes={[{text: 'WHITE ONLY', a: T.s15 + 0.8}]} />
        <Card c={c} t={t} a={T.bornb - 0.7} p={TYLER} ww={760} ar={0.606} rot={-1.5} src="film/tylertown.jpg" label={'TYLERTOWN, MISSISSIPPI'} out={T.s21}
          tapes={[{text: 'BORN 1954', a: T.bornb + 0.1}]} />
        <Card c={c} t={t} a={T.mother - 0.5} p={MOTHER} ww={900} ar={0.714} rot={2} src="film/mother.jpg" label={'LUCILLE BRIDGES · 2011'} out={T.s25}
          tapes={[{text: 'MOTHER', a: T.mother + 0.3}]} />
        <Card c={c} t={t} a={T.first - 0.5} p={CLASS} ww={960} ar={0.751} rot={1.5} src="film/classroom.jpg" label={'CLASSROOM · 1941'} out={T.everyday + 1}
          tapes={[{text: 'DAY ONE', a: T.first + 0.4, b: T.took}, {text: 'CHILDREN TAKEN', a: T.took + 0.2, b: T.refused}, {text: 'TEACHERS REFUSED', a: T.refused}]} />
        <Card c={c} t={t} a={T.c1961b - 0.6} p={FIRST} ww={1000} ar={0.58} rot={-1.5} src="film/first_grade.jpg" label={'FIRST GRADE CLASS · 1936'} out={T.symbol}
          tapes={[{text: 'MORE STUDENTS', a: T.others}]} />
        <Card c={c} t={t} a={T.c1964b - 0.6} p={OBAMA} ww={1000} ar={0.666} rot={1.5} src="film/obama.jpg" label={'WHITE HOUSE · 2011'} out={T.c2001}
          tapes={[{text: 'ROCKWELL, 1964', a: T.c1964b + 0.3}]}
          rings={[{x: 0.73, y: 0.33, rx: 0.2, ry: 0.27, a: T.depicts, seed: 7}]} />
        <Card c={c} t={t} a={T.activist - 0.5} p={BOOK} ww={1000} ar={0.665} rot={-1.5} src="film/book_fest.jpg" label={'NATIONAL BOOK FESTIVAL · 2022'} out={T.c2001}
          tapes={[{text: 'ACTIVIST', a: T.activist + 0.2, b: T.author}, {text: 'AUTHOR', a: T.author}]} />
        <Card c={c} t={t} a={T.speaking - 0.5} p={HARRIS} ww={600} ar={1.25} rot={2} src="film/harris.jpg" label={'ALABAMA · 2020'} out={T.c2001}
          tapes={[{text: 'EQUALITY', a: T.speaking + 0.4}]} />
        <Card c={c} t={t} a={T.c2001b - 0.6} p={MEDAL} ww={520} ar={1.4} rot={-2} src="film/medals.jpg" label={'CITIZENS MEDAL'} out={T.photo2 + 0.5}
          tapes={[{text: '2001', a: T.c2001b + 0.2}]} />
        <Stamp c={c} t={t} a={T.history} p={[HERO[0] + 300, HERO[1] + 300]} text={'NOV 14, 1960'} out={T.back + 1} />
        <Stamp c={c} t={t} a={T.passed} p={[TEST[0] + 250, TEST[1] + 150]} text={'PASSED'} out={T.bornb} />
        <Stamp c={c} t={t} a={T.continued} p={[HERO[0] + 280, HERO[1] + 310]} text={'STILL IN SCHOOL'} out={T.support} />
      </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{backdropFilter: 'blur(5px)', WebkitMaskImage: 'linear-gradient(180deg, #000 0%, rgba(0,0,0,.6) 14%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 86%, rgba(0,0,0,.5) 100%)', maskImage: 'linear-gradient(180deg, #000 0%, rgba(0,0,0,.6) 14%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 86%, rgba(0,0,0,.5) 100%)'}} />
      {spotA > 0 ? <AbsoluteFill style={{background: `radial-gradient(circle at ${hero[0]}px ${hero[1]}px, rgba(0,0,0,0) ${260 + 520 * spotOpen}px, rgba(2,2,2,${0.94 * spotA}) ${520 + 700 * spotOpen}px)`}} /> : null}
      {dim > 0 ? <AbsoluteFill style={{background: `rgba(0,0,0,${dim.toFixed(3)})`}} /> : null}
      <Title t={t} />
      {/* карточки экрана */}
      <YearCard t={t} a={T.c1950} b={T.c1950b} big="1950s" top={'THE UNITED STATES'} sub={'SEGREGATION'} dot={false} />
      <YearCard t={t} a={T.c1954} b={T.court} big="1954" top={'MAY 17'} sub={'SUPREME COURT'} />
      <Thesis t={t} a={T.thesis1} b={T.s15} l1={'SCHOOLS CHANGED?'} ans={'SLOWLY'} />
      <YearCard t={t} a={T.born} b={T.bornb} big="1954" top={'SEPTEMBER 8'} sub={'MISSISSIPPI'} />
      <YearCard t={t} a={T.s25} b={T.s25b} big="14" top={'NOVEMBER 1960'} sub={'WILLIAM FRANTZ SCHOOL'} size={260} />
      <Thesis t={t} a={T.thesis2} b={T.henry} l1={'NO TEACHER?'} ans={'ONE AGREED'} />
      <YearCard t={t} a={T.s38} b={T.s38b} big="1" top={'STUDENT IN HER CLASS'} sub={'A WHOLE SCHOOL YEAR'} size={260} />
      <YearCard t={t} a={T.c1961} b={T.c1961b} big="1961" top={'THE NEXT SCHOOL YEAR'} sub={'WILLIAM FRANTZ'} />
      <Thesis t={t} a={T.thesis3} b={T.symbol} l1={'STRUGGLE OVER?'} ans={'FAR FROM IT'} />
      <ListCard t={t} a={T.strikes} b={T.s55e} items={[{text: 'POLITICIAN', a: T.pol, strike: true}, {text: 'MOVEMENT LEADER', a: T.mov, strike: true}, {text: 'SPEAKER', a: T.aud, strike: true}]}
        ans={{text: 'SHE WENT TO SCHOOL', a: T.went}} />
      <YearCard t={t} a={T.c1964} b={T.c1964b} big="1964" top={'NORMAN ROCKWELL'} sub={'"THE PROBLEM WE ALL LIVE WITH"'} />
      <YearCard t={t} a={T.c2001} b={T.c2001b} big="2001" top={'PRESIDENTIAL'} sub={'CITIZENS MEDAL'} />
      <Decades t={t} a={T.decades} b={T.photo2} />
      <ListCard t={t} a={T.words} b={T.s63} items={[{text: 'INJUSTICE', a: T.injustice, strike: false}, {text: 'COURAGE', a: T.courage, red: true},
        {text: 'SUPPORT', a: T.supp3, red: true}, {text: 'CHANGE', a: T.change, red: true}]} />
      {finDip > 0 ? <AbsoluteFill style={{background: '#0b0b0a', opacity: finDip}} /> : null}
      <Finale t={t} a={T.finale + 0.4} />
      </AbsoluteFill>
      <FilmLook t={t} f={f} />
      <AbsoluteFill style={{background: '#000', opacity: Math.max(1 - fadeIn, fadeOut)}} />
    </AbsoluteFill>
  );
};
