// «Дважды» – документальный фильм на минуту из архивных фото на доске улик.
// Язык фильма: тёмная карта лежит под углом, одна непрерывная камера летит от предмета к предмету, каждый предмет крупный
// и занимает кадр (личное дело, листок календаря, старые фото на бумажных карточках), чёрные ленты с напечатанными
// подписями, тонкие красные обводки одним движением пера, пунктирный маршрут только пока кто-то едет, крупные даты
// с засечками на тёмной карточке, белые вспышки с ударной волной, красный штамп, счётчик жизней и финал на отдельном экране.
// Каждое событие привязано к слову голоса (src/voice/words.json): смотри якоря T ниже. Как переделать этот файл
// под другую историю, написано в docs/05-board.md.
import React from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {DISP, MONO, ONE, RED, SERIF, clamp, ease, lerp} from '../design';
import {END_T, FPS, SE, SS, w} from '../timing';
import MAP from './map.json';

// ---------------------------------------------------------------- шрифты (с засечками – для дат и финала)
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
      .map((f) => document.fonts.load(f, 'Aa1945.'))).then(() => continueRender(h)).catch(() => continueRender(h));
  }
  return <style>{css}</style>;
};

// ---------------------------------------------------------------- цвета доски
const SEA = '#162324', LAND = '#0c1415', COAST = 'rgba(150,196,196,.05)', PAPER = '#ECE6D6', INKP = '#1d1a16';
const TXT = '#E9EEF0', DIMTXT = 'rgba(200,214,216,.55)';
type P = [number, number];
const C = MAP.city as unknown as Record<string, P>;
const HIRO = C.hiroshima, NAGA = C.nagasaki;
const RAIL = MAP.rail as unknown as P[];
// ГДЕ ЛЕЖАТ ПРЕДМЕТЫ НА ДОСКЕ (единицы мира map.json, ширина 6000). Каждый предмет крупный;
// камера летит к нему и заполняет им кадр. Держи предметы подальше друг от друга, чтобы два не попали в кадр случайно,
// и не клади фото на города: город должен быть виден, когда камера к нему возвращается.
const HERO: P = [3300, 4520];          // личное дело героя
const CAL: P = [2680, 2330];           // листок отрывного календаря «6»
const SHIPY: P = [4800, 2200];         // фото: верфь
const B29: P = [3330, 2700];           // фото: бомбардировщик
const CHUTE: P = [3150, 3150];         // два парашюта медленно опускаются
const HCL: P = [1700, 2250];           // фото: облако над первым городом
const RUINS: P = [950, 4620];          // фото: первый город после взрыва
const NCL: P = [380, 3820];            // фото: облако над вторым городом
const FAM: P = [NAGA[0] - 780, NAGA[1] + 40];  // фото: семья ждёт дома (в море слева от города)
const BURN: P = [3800, 3500];          // фото: ранения
const SHEL: P = [3100, 1650];          // фото: бомбоубежище
const YARD: P = [2300, 5250];          // фото: верфь второго города

// ---------------------------------------------------------------- ЯКОРЯ: когда что происходит (секунды фильма)
// SS(i) = начало предложения i, SE(i) = его конец, a(i, 'слово') = за 0,3 с до первого слова в предложении i (или дальше),
// которое начинается с 'слово'. Картинка всегда появляется примерно на 0,3 с РАНЬШЕ слова: зритель видит её, когда диктор
// её называет. tools/film_sound.py повторяет нужные ему якоря (год, вспышки, карточка даты, штамп, конец): меняй оба файла вместе.
const T = (() => {
  const a = (i: number, p: string, d = 0.3) => w(i, p) - d;
  return {
    s1: SS(1), year: a(1, 'сорок', 0.45), yearEnd: w(1, 'инженер') + 0.1, toHiro: a(1, 'Хирос'), route1: a(1, 'команд'),
    s2: SS(2), aug6: a(2, 'Шест'), home: a(2, 'дома'), family: a(2, 'жена'),
    s3: SS(3), war: a(3, 'война'),
    s4: SS(4), yard: a(4, 'судостр'), b29: a(4, 'бомбард'),
    s5: SS(5), para: a(5, 'медлен'), paraRing: a(5, 'парашют'),
    s6: SS(6), clock1: SS(6) - 0.3, flash1: a(6, 'взрыв', 0.1), km1: a(6, 'трёх'), approx: a(6, 'пример'),
    s7: SS(7), burn: a(7, 'обжиг'), ears: a(7, 'перепон'),
    s8: SS(8), shelter: a(8, 'бомбоуб'), train: a(8, 'поезд'), trainEnd: SE(8) + 0.4,
    s9: SS(9), aug9: SS(9) - 0.25, boss: a(9, 'начальн'), band: a(9, 'забинт'), ruins: a(9, 'разруш'), city: a(9, 'город'),
    s10: SS(10), thesis: SS(10) - 0.2,
    s11: SS(11), clock2: SS(11) - 0.3, flash2: a(11, 'вспыхив', 0.1), ncl: a(11, 'взрыв'), km2: a(11, 'трёх'),
    s12: SS(12), stamp: a(12, 'живых', 0.25),
    s13: SS(13), count: a(13, 'двухсот'),
    s14: SS(14), ninety: a(14, 'девяност'), end: SE(14) + 0.35,
  };
})();

// ---------------------------------------------------------------- КАМЕРА: ключи [время, x, y, приближение, поворот в градусах]
// Между двумя ключами камера движется сама: ключ почти в то же время (ближе 0,05 с) – это СКЛЕЙКА; короткий переход –
// быстрый наезд с мягкой посадкой; длинный перелёт (> 700 единиц) – S-образная кривая, в середине камера чуть поднимается;
// очень длинный (> 1500) – резкий рывок со смазом по направлению. После посадки камера медленно наезжает дальше:
// неподвижных кадров нет. Склейка – только в жёсткий момент (под карточкой даты, во вспышке), в остальных местах перелёт.
type K = [number, number, number, number, number];
const mid = (a: P, b: P, k = 0.5): P => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const OVER = mid(HIRO, NAGA);
// переход длится ~0,9 с, потом камера медленно наезжает на предмет (кадр никогда не стоит)
const KEYS: K[] = [
  [0, HERO[0] + 390, HERO[1] - 30, 1.75, -1.2], [w(0, 'дважды') - 0.9, HERO[0] + 330, HERO[1] - 30, 1.55, -1], [w(0, 'дважды') + 0.1, HERO[0] + 40, HERO[1] - 10, 0.98, -0.8], [T.route1 - 0.7, HERO[0] + 40, HERO[1] - 10, 1.12, -0.8],
  // склейка под «1945»
  [T.route1 - 0.1, OVER[0] + 20, OVER[1] + 40, 0.72, 0], [T.s2 - 0.6, OVER[0] + 10, OVER[1] + 30, 0.82, 0],
  [T.s2 + 0.25, CAL[0], CAL[1] + 10, 1.45, 1], [T.home - 0.45, CAL[0], CAL[1] + 10, 1.6, 1.2],
  [T.home + 0.35, NAGA[0] - 380, NAGA[1] + 40, 0.92, -0.5], [T.s3 - 0.4, NAGA[0] - 380, NAGA[1] + 40, 1.0, -0.5],
  [T.s3 + 0.3, NAGA[0] + 40, NAGA[1] + 10, 0.95, 0], [T.s4 - 0.3, NAGA[0] + 40, NAGA[1] + 10, 1.05, 0],
  [T.s4 + 0.35, SHIPY[0], SHIPY[1] + 20, 1.12, 1], [T.b29 - 0.55, SHIPY[0], SHIPY[1] + 20, 1.22, 1], [T.b29 - 0.05, B29[0], B29[1] + 20, 1.3, 1], [T.s5 - 0.4, B29[0], B29[1] + 20, 1.42, 1.2],
  [T.s5 + 0.4, CHUTE[0], CHUTE[1] + 80, 1.35, 0.5], [T.s6 + 0.15, CHUTE[0], CHUTE[1] + 120, 1.46, 0.5],
  // склейка под «8:15»
  [T.s6 + 0.17, HIRO[0] + 20, HIRO[1] + 20, 0.95, 0], [T.km1 - 0.3, HIRO[0] + 20, HIRO[1] + 20, 1.05, 0],
  [T.km1 + 0.25, HIRO[0] + 20, HIRO[1] + 20, 1.2, -1], [T.flash1 + 0.7, HIRO[0] + 20, HIRO[1] + 20, 1.3, -1],
  // склейка во вспышке
  [T.flash1 + 0.72, HCL[0], HCL[1] + 30, 1.08, 1], [T.s7 - 0.4, HCL[0], HCL[1] + 30, 1.16, 1],
  [T.s7 + 0.35, BURN[0], BURN[1] + 20, 1.2, -1], [T.s8 - 0.4, BURN[0], BURN[1] + 20, 1.3, -1],
  [T.s8 + 0.35, SHEL[0], SHEL[1] + 20, 1.2, 1], [T.train - 0.5, SHEL[0], SHEL[1] + 20, 1.3, 1], [T.train + 0.25, HIRO[0] - 60, HIRO[1] + 60, 1.1, 0],
  [T.trainEnd - 0.3, NAGA[0] + 60, NAGA[1] + 20, 1.1, -0.5], [T.aug9 + 0.5, NAGA[0] + 60, NAGA[1] + 20, 1.14, -0.5],
  // склейка под карточкой даты «9»
  [T.aug9 + 0.52, YARD[0], YARD[1] + 20, 1.12, -0.5], [T.band - 0.55, YARD[0], YARD[1] + 20, 1.2, -0.5], [T.band - 0.05, BURN[0], BURN[1] + 20, 1.2, -1], [T.ruins - 0.6, BURN[0], BURN[1] + 20, 1.28, -1],
  [T.ruins - 0.05, RUINS[0], RUINS[1] + 20, 1.3, 1], [T.s10 + 0.6, RUINS[0], RUINS[1] + 20, 1.44, 1],
  // склейка под карточкой с тезисом
  [T.s10 + 0.62, NAGA[0] - 220, NAGA[1] + 20, 1.2, 0], [T.flash2 + 0.7, NAGA[0] - 220, NAGA[1] + 20, 1.36, 0],
  // склейка во вспышке
  [T.flash2 + 0.72, NCL[0] + 20, NCL[1] + 30, 0.98, 1], [T.km2 - 0.9, NCL[0] + 20, NCL[1] + 30, 1.06, 1],
  [T.km2 - 0.1, NAGA[0], NAGA[1] + 20, 1.2, -1], [T.s12 - 0.4, NAGA[0], NAGA[1] + 20, 1.28, -1],
  [T.s12 + 0.35, HERO[0] + 60, HERO[1] + 40, 1.0, -1], [T.s13 - 0.3, HERO[0] + 60, HERO[1] + 50, 1.06, -1],
  [T.s13 + 1.5, 2250, 3650, 0.4, 0], [T.s14, 2250, 3650, 0.42, 0],
  [T.s14 + 1.2, HERO[0] + 40, HERO[1] + 30, 0.98, -0.5], [END_T, HERO[0] + 40, HERO[1] + 40, 1.08, -0.5],
].sort((p, q) => p[0] - q[0]) as K[];
const cam = (t: number): [number, number, number, number] => {
  for (let i = 0; i < KEYS.length - 1; i++) {
    const a = KEYS[i], b = KEYS[i + 1];
    if (t <= b[0]) {
      const dur = b[0] - a[0];
      if (dur < 0.05) return [b[1], b[2], b[3], b[4]];                       // склейка
      const x = clamp((t - a[0]) / dur);
      const d = Math.hypot(b[1] - a[1], b[2] - a[2]);
      const move = d > 60;
      // длинные перелёты: плавная S-кривая, камера чуть поднимается в середине; короткие наезды: быстрый старт, мягкая посадка
      const whip = move && d > 1500;                                       // очень длинный: рывок, середина пропускается
      const u = !move ? x : whip ? (x < 0.5 ? 0.12 * ONE(x / 0.5) : 0.88 + 0.12 * ONE((x - 0.5) / 0.5))
        : d > 700 ? x * x * x * (x * (6 * x - 15) + 10) : 1 - Math.pow(1 - x, 3);
      const lift = move && d > 700 && !whip ? 1 - Math.min(0.32, (d - 500) / 4200) * Math.sin(Math.PI * u) : 1;
      const z = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u)) * lift;
      return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), z, lerp(a[4], b[4], u)];
    }
  }
  const l = KEYS[KEYS.length - 1];
  return [l[1], l[2], l[3], l[4]];
};
// тряска на вспышках и на штампе
const shake = (t: number): [number, number] => {
  let x = 0, y = 0;
  for (const [a, amp, d] of [[T.flash1, 5, 0.35], [T.flash2, 5, 0.35], [T.stamp + 0.04, 9, 0.3]] as [number, number, number][]) {
    if (t > a && t < a + d) {
      const k = 1 - (t - a) / d;
      x += amp * k * Math.sin((t - a) * 90); y += amp * k * Math.cos((t - a) * 77);
    }
  }
  return [x, y];
};
type Cam = {cx: number; cy: number; z: number; r: number; sx: number; sy: number};
const camAt = (t: number): Cam => {
  const [cx, cy, z0, r] = cam(t);
  const [sx, sy] = shake(t);
  // взрыв один раз отбрасывает камеру назад, потом она успокаивается
  let kick = 1;
  for (const fl of [T.flash1, T.flash2]) if (t > fl && t < fl + 0.72) kick *= 1 - 0.11 * Math.exp(-(t - fl) * 4.5);
  return {cx, cy, z: z0 * kick, r, sx, sy};
};
const toS = (p: P, c: Cam): P => {
  const a = (c.r * Math.PI) / 180;
  const x = (p[0] - c.cx) * c.z, y = (p[1] - c.cy) * c.z;
  return [x * Math.cos(a) - y * Math.sin(a) + 960 + c.sx, x * Math.sin(a) + y * Math.cos(a) + 540 + c.sy];
};

// ---------------------------------------------------------------- мелкие помощники
const backout = (x: number, s = 1.4) => {const q = clamp(x) - 1; return 1 + (s + 1) * q ** 3 + s * q ** 2;};
const life = (t: number, a: number, hold = 99, d = 0.22) => clamp((t - a) / d) * (1 - clamp((t - a - hold) / 0.5));
const typed = (s: string, t: number, a: number, cps = 22) => s.slice(0, Math.max(0, Math.floor((t - a) * cps)));
const wob = (i: number, seed: number) => Math.sin(i * 0.7 + seed) * 0.035 + Math.sin(i * 0.23 + seed * 2.1) * 0.02;

// эллипс от руки (в координатах экрана): 76 % нарисовано за 0,45 с, целиком за 1 с
const ringPath = (c: P, rx: number, ry: number, seed: number) => {
  const pts: string[] = [];
  for (let i = 0; i <= 96; i++) {
    const u = i / 96;
    const th = 2.75 + 2 * Math.PI * 1.06 * u;
    const j = 0.988 + 0.024 * u;                       // конец заходит чуть дальше начала, как у пера
    const tl = (-4 + (seed % 3) * 2) * Math.PI / 180; // небольшой наклон
    const ex = rx * j * Math.cos(th), ey = ry * j * Math.sin(th);
    pts.push(`${(c[0] + ex * Math.cos(tl) - ey * Math.sin(tl)).toFixed(1)},${(c[1] + ex * Math.sin(tl) + ey * Math.cos(tl)).toFixed(1)}`);
  }
  return 'M' + pts.join('L');
};
const ringK = (t: number, a: number) => {const x = clamp((t - a) / 0.6); return x * x * (3 - 2 * x);};

// ---------------------------------------------------------------- мир: карта
const MapLayer: React.FC<{c: Cam; dim: number}> = ({c, dim}) => {
  const tr = `translate(${960 + c.sx} ${540 + c.sy}) rotate(${c.r}) scale(${c.z}) translate(${-c.cx} ${-c.cy})`;
  const grid: React.ReactNode[] = [];
  for (let g = 0; g <= MAP.W; g += 300) grid.push(<line key={'x' + g} x1={g} y1={0} x2={g} y2={MAP.H} />);
  for (let g = 0; g <= MAP.H; g += 300) grid.push(<line key={'y' + g} x1={0} y1={g} x2={MAP.W} y2={g} />);
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: 1 - dim}}>
      <defs>
        <radialGradient id="sea" cx="45%" cy="55%" r="70%"><stop offset="0" stopColor="#2a3c3d" /><stop offset="1" stopColor={SEA} /></radialGradient>
        <linearGradient id="land" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#111b1c" /><stop offset="1" stopColor={LAND} /></linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#sea)" />
      <g transform={tr}>
        <g stroke="rgba(170,200,200,.035)" strokeWidth={2 / c.z}>{grid}</g>
        <path d={MAP.d} fill="url(#land)" stroke={COAST} strokeWidth={2 / c.z} strokeLinejoin="round" style={{filter: 'blur(1.2px)'}} />
      </g>
    </svg>
  );
};

// пыль парит в свете, как на доске в образце (координаты экрана, лёгкий параллакс)
const Dust: React.FC<{t: number; c: Cam}> = ({t, c}) => {
  const dots: React.ReactNode[] = [];
  for (let i = 0; i < 90; i++) {
    const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, r2 = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1, r3 = Math.abs(Math.sin(i * 3.71) * 9123.7) % 1;
    const par = 0.15 + 0.5 * r3;
    const x = ((r1 * 2200 - c.cx * c.z * par * 0.05 + t * (6 + 10 * r3)) % 2200 + 2200) % 2200 - 140;
    const y = ((r2 * 1300 - c.cy * c.z * par * 0.05 - t * (4 + 6 * r2)) % 1300 + 1300) % 1300 - 110;
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.8 + r1) + i));
    dots.push(<circle key={i} cx={x} cy={y} r={0.8 + 1.8 * r3} fill={r1 > 0.85 ? 'rgba(255,140,100,.9)' : 'rgba(220,230,225,.85)'} opacity={0.18 + 0.35 * tw * r3} />);
  }
  return <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, filter: 'blur(.6px)'}}>{dots}</svg>;
};

// лёгкий вид «старого отпечатка» только для фото: тёплый выцветший тон, живое зерно, редкие царапины и пыль, затемнённые края, мягкое мерцание
const rnd = (n: number) => {const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x);};
const OLD_TONE = 'grayscale(1) sepia(.42) contrast(1.06) brightness(.96) saturate(.85)';
const OldPhoto: React.FC<{t: number; W: number; H: number; seed?: number; k?: number}> = ({t, W, H, seed = 1, k = 1}) => {
  const fr = Math.floor(t * FPS);
  const step = Math.floor(fr / 2);                       // пылинки меняются раз в 2 кадра, как в проекторе
  const flick = 0.035 * (rnd(step * 3.1 + seed) - 0.5);
  const lines: React.ReactNode[] = [];
  for (let i = 0; i < 2; i++) {
    const r = rnd(step * 7.3 + i * 13 + seed * 5);
    if (r > 0.55) continue;                               // царапина появляется только изредка
    const x = rnd(step * 2.7 + i * 31 + seed) * W;
    lines.push(<line key={'s' + i} x1={x} y1={0} x2={x + (rnd(step + i) - 0.5) * 8} y2={H} stroke={i ? 'rgba(255,248,230,.35)' : 'rgba(20,16,10,.35)'} strokeWidth={1 + rnd(step * 1.7 + i)} />);
  }
  const dust: React.ReactNode[] = [];
  for (let i = 0; i < 6; i++) {
    const r = rnd(step * 5.9 + i * 17 + seed * 3);
    if (r > 0.45) continue;
    dust.push(<circle key={'d' + i} cx={rnd(step * 3.3 + i * 11 + seed) * W} cy={rnd(step * 4.1 + i * 23 + seed) * H} r={0.8 + 2.2 * rnd(step + i * 3)}
      fill={r < 0.2 ? 'rgba(15,12,8,.55)' : 'rgba(255,250,235,.55)'} />);
  }
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: k}}>
      <div style={{position: 'absolute', inset: 0, background: 'rgba(120,90,50,.10)', mixBlendMode: 'multiply'}} />
      <div style={{position: 'absolute', inset: 0, background: `rgba(255,240,210,${(0.05 + flick).toFixed(3)})`}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.22, mixBlendMode: 'overlay'}}><rect width={W} height={H} filter="url(#grain)" /></svg>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>{lines}{dust}</svg>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 55%, rgba(40,28,14,.45) 100%)'}} />
    </div>
  );
};

// ---------------------------------------------------------------- предметы мира, нарисованные в координатах экрана
type Ring = {x: number; y: number; rx: number; ry: number; a: number; seed?: number};
// чёрная лента с напечатанной подписью на фото (как бирки на фото в образце)
const Tape: React.FC<{t: number; a: number; text: string; style: React.CSSProperties; size?: number}> = ({t, a, text, style, size = 30}) => {
  if (t < a) return null;
  const s = typed(text, t, a, 20);
  const cur = s.length < text.length || (Math.floor(t * 2.5) % 2 === 0 && t - a < 2.0);
  return (
    <div style={{position: 'absolute', ...style, background: 'rgba(10,10,10,.93)', padding: '8px 16px 9px', fontFamily: MONO, fontWeight: 700, fontSize: size,
      letterSpacing: 3, color: '#F0F2F2', whiteSpace: 'pre', boxShadow: '0 4px 10px rgba(0,0,0,.4)', opacity: clamp((t - a) / 0.12)}}>
      {s}<span style={{opacity: cur ? 1 : 0}}>_</span>
    </div>
  );
};
const Rings: React.FC<{t: number; W: number; H: number; rings: Ring[]; sw?: number}> = ({t, W, H, rings, sw = 4}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    {rings.filter((r) => t > r.a).map((r, i) => (
      <path key={i} d={ringPath([r.x * W, r.y * H], r.rx * W, r.ry * H, r.seed ?? i + 2)} fill="none" stroke={RED} strokeWidth={sw}
        pathLength={1} strokeDasharray={`${ringK(t, r.a)} 1`} strokeLinecap="round" />
    ))}
  </svg>
);
const Card: React.FC<{c: Cam; t: number; a: number; p: P; ww: number; rot: number; src?: string; label?: string; children?: React.ReactNode; ar?: number;
  tape?: {text: string; a: number; left?: number; top?: number}; rings?: Ring[]; out?: number}> = (
  {c, t, a, p, ww, rot, src, label, children, ar = 0.78, tape, rings, out: gone = 1e9}) => {
  if (t < a || t > gone + 0.45) return null;
  const u = clamp((t - a) / 0.55);
  const land = ONE(u);
  const s = (1.08 - 0.08 * backout(u, 0.9)) * c.z;
  const k = clamp((t - a) / 0.14) * (1 - clamp((t - gone) / 0.45));
  const spin = (rot >= 0 ? 5 : -5) * (1 - land);
  const [x, y] = toS(p, c);
  const W = ww, H = Math.round(ww * ar), B = 16, cap = label ? 64 : 16;
  if (x < -W * s || x > 1920 + W * s || y < -H * s * 1.5 || y > 1080 + H * s * 1.5) return null;
  return (
    <div style={{position: 'absolute', left: x - (W + 2 * B) / 2, top: y - (H + B + cap) / 2 - 26 * (1 - land) * c.z, width: W + 2 * B,
      transform: `scale(${s}) rotate(${rot + spin + c.r}deg)`, transformOrigin: '50% 50%', opacity: k,
      background: PAPER, padding: `${B}px ${B}px ${cap}px`, borderRadius: 3,
      boxShadow: `0 ${(30 + 50 * (1 - land)).toFixed(1)}px ${(60 + 90 * (1 - land)).toFixed(1)}px rgba(0,0,0,${(0.6 - 0.3 * (1 - land)).toFixed(3)}), 0 4px 10px rgba(0,0,0,${(0.4 * land).toFixed(3)})`}}>
      <div style={{width: W, height: H, overflow: 'hidden', background: '#222', position: 'relative'}}>
        {src ? <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: OLD_TONE}} /> : null}
        {src ? <OldPhoto t={t} W={W} H={H} seed={ww} /> : null}
        {children}
        <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 60px rgba(0,0,0,.35)'}} />
        {rings ? <Rings t={t} W={W} H={H} rings={rings} /> : null}
        {tape ? <Tape t={t} a={tape.a} text={tape.text} style={{left: tape.left ?? 22, top: tape.top ?? 22}} /> : null}
      </div>
      {label ? <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 2, color: INKP, textAlign: 'center', marginTop: 16}}>{label}</div> : null}
      {/* скрепка */}
      <svg width={40} height={90} style={{position: 'absolute', left: 26, top: -26}}>
        <path d="M14 70 V18 a9 9 0 0 1 18 0 V62 a14 14 0 0 1 -28 0 V26" fill="none" stroke="#b8bcc2" strokeWidth={4} strokeLinecap="round" />
      </svg>
    </div>
  );
};

// лист бумаги на доске (личное дело, листок календаря): падает на стол и движется с камерой, как фото
const Sheet: React.FC<{c: Cam; t: number; a: number; p: P; W: number; H: number; rot: number; children: React.ReactNode}> = ({c, t, a, p, W, H, rot, children}) => {
  if (t < a) return null;
  const u = clamp((t - a) / 0.55);
  const land = ONE(u);
  const s = (1.08 - 0.08 * backout(u, 0.9)) * c.z;
  const k = clamp((t - a) / 0.14);
  const spin = (rot >= 0 ? 4 : -4) * (1 - land);
  const [x, y] = toS(p, c);
  if (x < -W * s || x > 1920 + W * s || y < -H * s || y > 1080 + H * s) return null;
  return (
    <div style={{position: 'absolute', left: x - W / 2, top: y - H / 2 - 26 * (1 - land) * c.z, width: W, height: H,
      transform: `scale(${s}) rotate(${rot + spin + c.r}deg)`, transformOrigin: '50% 50%', opacity: k,
      background: 'linear-gradient(160deg, #F1EBDC 0%, #E6DEC9 60%, #D9CFB7 100%)',
      boxShadow: `0 ${(34 + 50 * (1 - land)).toFixed(1)}px ${(70 + 90 * (1 - land)).toFixed(1)}px rgba(0,0,0,${(0.65 - 0.3 * (1 - land)).toFixed(3)}), 0 4px 12px rgba(0,0,0,${(0.4 * land).toFixed(3)})`,
      borderRadius: 2, color: INKP, overflow: 'visible'}}>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 55%, rgba(90,70,40,.22) 100%)'}} />
      {children}
    </div>
  );
};
// личное дело героя: напечатанные строки; новые строки печатаются, когда их называет голос, с красными пометками
const DW = 1300, DH = 780;
const Row: React.FC<{t: number; y: number; k: string; v: string; a?: number; red?: boolean; under?: number}> = ({t, y, k, v, a, red, under}) => {
  const shown = a === undefined ? v : typed(v, t, a, 18);
  const uw = under !== undefined ? ONE(clamp((t - under) / 0.5)) : 0;
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: y, display: 'flex', alignItems: 'baseline', fontFamily: MONO, fontSize: 30, letterSpacing: 2}}>
      <div style={{width: 330, fontWeight: 500, color: 'rgba(29,26,22,.55)'}}>{k}</div>
      <div style={{position: 'relative', fontWeight: 700, color: red ? '#b3120c' : INKP}}>
        {shown}
        {uw > 0 ? <div style={{position: 'absolute', left: -4, bottom: -7, height: 3, width: `calc(${uw * 100}% + 8px)`, background: RED, borderRadius: 3, opacity: 0.9}} /> : null}
      </div>
    </div>
  );
};
const Dossier: React.FC<{t: number}> = ({t}) => (
  <>
    <div style={{position: 'absolute', left: 70, right: 70, top: 46, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontWeight: 700,
      fontSize: 22, letterSpacing: 5, color: 'rgba(29,26,22,.6)'}}><span>{'ЛИЧНОЕ ДЕЛО  № 0316'}</span><span>{'НАГАСАКИ · 1945'}</span></div>
    <div style={{position: 'absolute', left: 820, top: 128, width: 440, padding: '14px 14px 52px', background: '#F4F0E6', transform: 'rotate(3deg)',
      boxShadow: '0 16px 30px rgba(0,0,0,.35), 0 2px 6px rgba(0,0,0,.3)'}}>
      <div style={{width: 412, height: 359, overflow: 'hidden', position: 'relative', background: '#222'}}>
        <Img src={staticFile('film/hero.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: OLD_TONE + ' contrast(1.06)'}} />
        <OldPhoto t={t} W={412} H={359} seed={7} />
        <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 50px rgba(0,0,0,.45)'}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 12, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: 4, color: INKP}}>{'ЦУТОМУ ЯМАГУТИ'}</div>
      <svg width={40} height={90} style={{position: 'absolute', left: 30, top: -30}}>
        <path d="M14 70 V18 a9 9 0 0 1 18 0 V62 a14 14 0 0 1 -28 0 V26" fill="none" stroke="#b8bcc2" strokeWidth={4} strokeLinecap="round" />
      </svg>
    </div>
    <div style={{position: 'absolute', left: 70, right: 70, top: 86, height: 2, background: 'rgba(29,26,22,.35)'}} />
    <div style={{position: 'absolute', left: 66, top: 108, fontFamily: SERIF, fontWeight: 600, fontSize: 110, lineHeight: 1, color: INKP}}>{'Цутому Ямагути'}</div>
    <Rings t={t} W={DW} H={DH} rings={[{x: 0.328, y: 0.211, rx: 0.31, ry: 0.1, a: w(0, 'дважды') - 0.4, seed: 4}]} />
    <Row t={t} y={262} k={'ГОД РОЖДЕНИЯ'} v="1916" />
    <Row t={t} y={316} k={'ПРОФЕССИЯ'} v={'ИНЖЕНЕР'} />
    <Row t={t} y={370} k={'РАБОТА'} v={'ВЕРФЬ МИЦУБИСИ'} />
    <Row t={t} y={424} k={'ДОМ'} v={'НАГАСАКИ'} />
    <Row t={t} y={478} k={'ТРАВМЫ'} v={'ОЖОГИ ЛИЦА И РУК'} a={T.burn} red under={T.burn + 0.9} />
    <Row t={t} y={532} k="" v={'ПЕРЕПОНКИ'} a={T.ears} red under={T.ears + 0.6} />
    <Row t={t} y={590} k={'ПРОЖИЛ'} v={'93 ГОДА'} a={T.ninety} />
  </>
);
// листок отрывного календаря «6» (6 августа 1945 года – понедельник)
const Calendar: React.FC<{t: number}> = ({t}) => (
  <>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 120, background: '#a3140f', color: '#F4EEE2', textAlign: 'center',
      fontFamily: MONO, fontWeight: 700, fontSize: 46, letterSpacing: 12, lineHeight: '120px'}}>{'АВГУСТ'}</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 136, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 10,
      color: 'rgba(29,26,22,.55)'}}>1945</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontSize: 330, lineHeight: 1, color: INKP}}>6</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 8,
      color: 'rgba(29,26,22,.7)'}}>{'ПОНЕДЕЛЬНИК'}</div>
    <Rings t={t} W={480} H={620} rings={[{x: 0.5, y: 0.47, rx: 0.3, ry: 0.27, a: T.aug6 + 0.8, seed: 9}]} sw={5} />
    <div style={{position: 'absolute', left: 0, right: 0, top: -14, height: 14, backgroundImage: 'radial-gradient(circle at 12px 14px, #071013 6px, transparent 7px)',
      backgroundSize: '40px 14px'}} />
  </>
);

// ЗАПАСНАЯ ДЕТАЛЬ (в «Дважды» не используется): чёрная лента с подписью на карте и красная линия к точке. Для места,
// у которого нет фото. Правило: фото лучше текстовой подписи.
export const Tag: React.FC<{c: Cam; t: number; a: number; p: P; text: string; off: P; hold?: number; size?: number}> = ({c, t, a, p, text, off, hold = 6.5, size = 26}) => {
  const L = life(t, a, hold);
  if (L <= 0) return null;
  const [x, y] = toS(p, c);
  const q: P = [x + off[0], y + off[1]];
  const s = typed(text, t, a + 0.1);
  const cur = s.length < text.length || (Math.floor(t * 2.5) % 2 === 0 && t - a < 2.4);
  return (
    <>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: L}}>
        <line x1={x} y1={y} x2={q[0]} y2={q[1] + size} stroke={RED} strokeWidth={2} />
        <circle cx={x} cy={y} r={6} fill={RED} />
      </svg>
      <div style={{position: 'absolute', left: q[0] - 12, top: q[1], opacity: L, background: 'rgba(12,12,12,.92)', padding: '7px 14px 8px',
        fontFamily: MONO, fontWeight: 700, fontSize: size, letterSpacing: 2, color: TXT, whiteSpace: 'pre'}}>
        {s}<span style={{opacity: cur ? 1 : 0}}>_</span>
        <span style={{visibility: 'hidden', position: 'absolute'}}>{text}</span>
      </div>
    </>
  );
};

// точка города: светящаяся красная точка и маленькое название
const Pin: React.FC<{c: Cam; t: number; a: number; p: P; name: string; hot?: number}> = ({c, t, a, p, name, hot = 0}) => {
  if (t < a) return null;
  const k = ONE(clamp((t - a) / 0.4));
  const [x, y] = toS(p, c);
  const pulse = 0.5 + 0.5 * Math.sin((t - a) * 3.2);
  const g = 18 + 14 * pulse + 40 * hot;
  return (
    <>
      <div style={{position: 'absolute', left: x - 160, top: y - 160, width: 320, height: 320, borderRadius: '50%', opacity: k * (0.55 + 0.45 * hot),
        background: `radial-gradient(circle, rgba(255,110,60,.55) 0, rgba(255,70,40,.22) ${g + 10}px, rgba(255,60,40,0) ${g + 110}px)`}} />
      <div style={{position: 'absolute', left: x - 6, top: y - 6, width: 12, height: 12, borderRadius: '50%', background: '#ffe2d6',
        boxShadow: `0 0 8px 3px rgba(255,120,70,.95), 0 0 ${g}px 6px rgba(255,70,40,.7)`, transform: `scale(${0.4 + 0.6 * k})`}} />
      <div style={{position: 'absolute', left: x + 20, top: y - 13, opacity: k, fontFamily: MONO, fontWeight: 700, fontSize: 22,
        letterSpacing: 4, color: '#f1d9d2', textShadow: '0 0 10px rgba(255,90,60,.6)'}}>{name}</div>
    </>
  );
};

// красный круг радиуса «3 КМ» вокруг города (одним движением пера)
const KmRing: React.FC<{c: Cam; t: number; a: number; p: P; seed: number; out?: number}> = ({c, t, a, p, seed, out = 1e9}) => {
  if (t < a || t > out + 0.5) return null;
  const vis = 1 - clamp((t - out) / 0.5);
  const [x, y] = toS(p, c);
  const r = 120 * c.z;
  const k = ringK(t, a);
  const d = ringPath([x, y], r, r * 0.96, seed);
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: vis}}>
      <path d={d} fill="none" stroke={RED} strokeWidth={3} pathLength={1} strokeDasharray={`${k} 1`} strokeLinecap="round" />
      <circle cx={x} cy={y} r={r} fill="rgba(255,60,40,.05)" opacity={k} />
      <text x={x - 40} y={y + r + 38} fill={RED} opacity={clamp((t - a - 0.4) / 0.3)} fontFamily="KitMono" fontWeight={700} fontSize={26} letterSpacing={2}>{'3 КМ'}</text>
    </svg>
  );
};

// ЗАПАСНАЯ ДЕТАЛЬ (в «Дважды» не используется): красная нить A -> B с небольшим провисом, рисуется за 0,7 с. Не больше
// одного раза на фильм: нити повсюду захламляют доску.
export const Str: React.FC<{c: Cam; t: number; a: number; A: P; B: P; d?: number; off?: number; back?: number}> = ({c, t, a, A, B, d = 0.7, off = 1e9, back = 1e9}) => {
  if (t < a) return null;
  const vis = t < back ? 1 - clamp((t - off) / 0.5) : clamp((t - back) / 0.6);
  if (vis <= 0) return null;
  const u = ease(t, a, d);
  const p = toS(A, c), q0 = toS(B, c);
  const q: P = [lerp(p[0], q0[0], u), lerp(p[1], q0[1], u)];
  const m: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 30 * c.z * u];
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: vis}}>
      <path d={`M${p[0]},${p[1]} Q${m[0]},${m[1]} ${q[0]},${q[1]}`} fill="none" stroke={RED} strokeWidth={3} opacity={0.9} />
      <circle cx={p[0]} cy={p[1]} r={6} fill={RED} /><circle cx={q[0]} cy={q[1]} r={6} fill={RED} />
    </svg>
  );
};

// ударная волна: яркое кольцо секунду расходится от города после взрыва
const Shock: React.FC<{c: Cam; t: number; a: number; p: P}> = ({c, t, a, p}) => {
  const x = t - a;
  if (x < 0 || x > 0.7) return null;
  const e = 1 - Math.pow(1 - clamp(x / 1.1), 3);
  const [cx, cy] = toS(p, c);
  const r = (30 + 760 * e) * c.z;
  const al = 1 - clamp(x / 1.1);
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <circle cx={cx} cy={cy} r={r} fill={`rgba(255,200,150,${(0.10 * al).toFixed(3)})`} stroke={`rgba(255,235,210,${(0.85 * al).toFixed(3)})`} strokeWidth={(10 * al + 2) * c.z} />
      <circle cx={cx} cy={cy} r={r * 0.82} fill="none" stroke={`rgba(255,120,70,${(0.45 * al).toFixed(3)})`} strokeWidth={4 * c.z} />
    </svg>
  );
};

// короткая красная стрелка A -> B, рисуется за 0,45 с, гаснет в момент «out»
const Arrow: React.FC<{c: Cam; t: number; a: number; A: P; B: P; out?: number}> = ({c, t, a, A, B, out: gone = 1e9}) => {
  if (t < a || t > gone + 0.4) return null;
  const vis = 1 - clamp((t - gone) / 0.4);
  const u = ONE(clamp((t - a) / 0.45));
  const p = toS(A, c), q0 = toS(B, c);
  const q: P = [lerp(p[0], q0[0], u), lerp(p[1], q0[1], u)];
  const ang = Math.atan2(q[1] - p[1], q[0] - p[0]), h = 22;
  const l: P = [q[0] - h * Math.cos(ang - 0.45), q[1] - h * Math.sin(ang - 0.45)];
  const r: P = [q[0] - h * Math.cos(ang + 0.45), q[1] - h * Math.sin(ang + 0.45)];
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: vis}}>
      <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={RED} strokeWidth={3} strokeLinecap="round" />
      <path d={`M${l[0]},${l[1]} L${q[0]},${q[1]} L${r[0]},${r[1]}`} fill="none" stroke={RED} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// пунктирный маршрут со светящейся головой (поезд), рисуется от a до b
const Route: React.FC<{c: Cam; t: number; a: number; b: number; pts: P[]; head?: boolean; out?: number}> = ({c, t, a, b, pts, head, out: gone = 1e9}) => {
  if (t < a || t > gone + 0.5) return null;
  const vis = 1 - clamp((t - gone) / 0.5);
  const u = ONE(clamp((t - a) / (b - a)));
  const S = pts.map((p) => toS(p, c));
  const segs = S.slice(1).map((q, i) => Math.hypot(q[0] - S[i][0], q[1] - S[i][1]));
  const tot = segs.reduce((x, y) => x + y, 0);
  let L = u * tot; const out: P[] = [S[0]];
  for (let i = 0; i < segs.length; i++) {
    if (L <= segs[i]) {const f = L / segs[i]; out.push([lerp(S[i][0], S[i + 1][0], f), lerp(S[i][1], S[i + 1][1], f)]); break;}
    L -= segs[i]; out.push(S[i + 1]);
  }
  const hd = out[out.length - 1];
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: vis}}>
      <polyline points={out.map((p) => p.join(',')).join(' ')} fill="none" stroke="rgba(255,70,50,.85)" strokeWidth={3} strokeDasharray="10 9" strokeLinecap="round" />
      {head && u < 1 ? <><circle cx={hd[0]} cy={hd[1]} r={22} fill="rgba(255,80,60,.25)" /><circle cx={hd[0]} cy={hd[1]} r={9} fill="#ffd9cf" /></> : null}
    </svg>
  );
};

// ЗАПАСНАЯ ДЕТАЛЬ (в «Дважды» не используется): старинные часы, стрелки бегут к нужному времени и встают. В «Дважды» время
// показано крупными цифрами на карточке даты (YearCard big="8:15"): так читается быстрее.
export const Clock: React.FC<{c: Cam; t: number; a: number; p: P; h: number; m: number; label: string; run0?: number; sz?: number}> = ({c, t, a, p, h, m, label, run0, sz = 2.2}) => {
  if (t < a) return null;
  const k = ONE(clamp((t - a) / 0.3));
  const run = ONE(clamp((t - (run0 ?? a) - 0.1) / 1.1));
  const mins = h * 60 + m - 20 * (1 - run);
  const [x, y] = toS(p, c);
  const R = 92, s = sz * c.z * (1.1 - 0.1 * backout(clamp((t - a) / 0.5)));
  const ang = (v: number) => (v * Math.PI) / 180;
  const mA = ang((mins % 60) * 6 - 90), hA = ang(((mins / 60) % 12) * 30 - 90);
  const sec0 = ang(m * 6 - 90), sec1 = ang((m) * 6 - 90 - 120);
  return (
    <div style={{position: 'absolute', left: x - 130, top: y - 150, width: 260, height: 300, opacity: k, transform: `scale(${s}) rotate(${c.r}deg)`,
      filter: k < 0.98 ? `blur(${(1 - k) * 8}px)` : undefined}}>
      <svg width={260} height={240}>
        <circle cx={130} cy={120} r={R + 10} fill="#cfc8b8" />
        <circle cx={130} cy={120} r={R} fill="#efeadf" stroke="#2a2a2a" strokeWidth={3} />
        <path d={`M130,120 L${130 + R * Math.cos(sec1)},${120 + R * Math.sin(sec1)} A${R},${R} 0 0 1 ${130 + R * Math.cos(sec0)},${120 + R * Math.sin(sec0)} Z`}
          fill="rgba(230,40,30,.28)" opacity={run} />
        {Array.from({length: 12}).map((_, i) => {const q = ang(i * 30 - 90); return <line key={i} x1={130 + (R - 14) * Math.cos(q)} y1={120 + (R - 14) * Math.sin(q)}
          x2={130 + (R - 4) * Math.cos(q)} y2={120 + (R - 4) * Math.sin(q)} stroke="#222" strokeWidth={i % 3 ? 2 : 4} />;})}
        <line x1={130} y1={120} x2={130 + 50 * Math.cos(hA)} y2={120 + 50 * Math.sin(hA)} stroke="#111" strokeWidth={7} strokeLinecap="round" />
        <line x1={130} y1={120} x2={130 + 74 * Math.cos(mA)} y2={120 + 74 * Math.sin(mA)} stroke="#111" strokeWidth={4} strokeLinecap="round" />
        <circle cx={130} cy={120} r={6} fill={RED} />
      </svg>
      <div style={{textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontSize: 52, color: TXT, marginTop: -6, letterSpacing: 2}}>{label}</div>
    </div>
  );
};

// два маленьких парашюта медленно опускаются
const Chutes: React.FC<{c: Cam; t: number; a: number; p: P; b: number}> = ({c, t, a, p, b}) => {
  if (t < a || t > b + 0.15) return null;
  const k = ONE(clamp((t - a) / 0.5));
  return (
    <>{[[-120, 0, 0], [110, 70, 1.3]].map(([dx, dy, ph], i) => {
      const fall = (t - a) * 26;
      const [x, y] = toS([p[0] + dx, p[1] + dy + fall], c);
      const sw = Math.sin((t - a) * 1.6 + ph) * 6;
      return (
        <svg key={i} width={120} height={140} style={{position: 'absolute', left: x - 60, top: y - 70, opacity: k, transform: `scale(${2.3 * c.z}) rotate(${sw}deg)`}}>
          <path d="M14 46 Q60 -6 106 46 Q83 38 60 46 Q37 38 14 46Z" fill="#e9ecee" stroke="#9aa3a8" strokeWidth={1.5} />
          <path d="M16 46 L58 112 M60 46 L60 112 M104 46 L62 112" stroke="#cdd3d6" strokeWidth={1.5} />
          <rect x={52} y={110} width={16} height={18} rx={2} fill="#3a3f43" />
        </svg>
      );
    })}</>
  );
};

// красный штамп с размаху ставится с отскоком
const Stamp: React.FC<{c: Cam; t: number; a: number; p: P; text: string}> = ({c, t, a, p, text}) => {
  if (t < a) return null;
  const u = clamp((t - a) / 0.22);
  const s = c.z * (1.7 - 0.7 * backout(u, 2.0));
  const [x, y] = toS(p, c);
  return (
    <div style={{position: 'absolute', left: x - 300, top: y - 60, width: 600, display: 'flex', justifyContent: 'center',
      transform: `scale(${s}) rotate(${-12 + c.r}deg)`, opacity: clamp(u * 3)}}>
      <div style={{fontFamily: DISP, fontWeight: 800, fontSize: 56, letterSpacing: 2, color: RED, border: `9px solid ${RED}`, padding: '8px 26px 10px',
        filter: 'url(#grunge)', textShadow: '0 0 1px rgba(255,0,0,.4)', whiteSpace: 'nowrap', mixBlendMode: 'normal'}}>{text}</div>
    </div>
  );
};

// ---------------------------------------------------------------- карточки поверх экрана
// крупный год или дата с засечками въезжает между тонкими линиями
const RollWord: React.FC<{t: number; a: number; text: string; final: string}> = ({t, a, text, final}) => (
  <span>{final.split('').map((ch, i) => {
    const st = a + 0.12 * i;
    const k = ONE(clamp((t - st) / 0.45));
    const isD = /\d/.test(ch);
    const show = isD && k < 1 ? String((Number(ch) + Math.floor((1 - k) * 9)) % 10) : ch;
    return <span key={i} style={{display: 'inline-block', opacity: clamp((t - st) / 0.15), transform: `translateY(${(1 - k) * 30}px)`,
      filter: k < 0.95 ? `blur(${(1 - k) * 6}px)` : undefined}}>{show}</span>;
  })}<span style={{display: 'none'}}>{text}</span></span>
);
const YearCard: React.FC<{t: number; a: number; b: number; big: string; dot?: boolean; top: string; sub?: string; size?: number}> = ({t, a, b, big, dot, top, sub, size = 230}) => {
  const L = clamp((t - a) / 0.35) * (1 - clamp((t - b) / 0.5));
  if (L <= 0) return null;
  const lw = 300 * ONE(clamp((t - a - 0.2) / 0.6));
  return (
    <AbsoluteFill style={{opacity: L}}>
      <AbsoluteFill style={{background: 'rgba(3,8,9,.9)'}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(255,170,90,${0.18 * Math.exp(-(t - a) * 3)}) 0, rgba(0,0,0,0) 60%)`}} />
      <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 8, color: DIMTXT}}>
        {typed(top, t, a + 0.2, 30)}
      </div>
      <div style={{position: 'absolute', top: 340, width: '100%', textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontSize: size, lineHeight: 1,
        letterSpacing: 14, color: '#F2EFE8'}}>
        <RollWord t={t} a={a + 0.15} text={big} final={big} />{dot ? <span style={{color: RED, opacity: clamp((t - a - 0.8) / 0.2)}}>.</span> : null}
      </div>
      <div style={{position: 'absolute', top: 560, left: 960 - 160 - lw, width: lw, height: 2, background: 'rgba(230,225,215,.5)'}} />
      <div style={{position: 'absolute', top: 560, left: 960 + 160, width: lw, height: 2, background: 'rgba(230,225,215,.5)'}} />
      {sub ? <div style={{position: 'absolute', top: 340 + size + 70, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 36, letterSpacing: 8,
        color: '#ff6b5f'}}>{typed(sub, t, a + 0.7, 30)}</div> : null}
    </AbsoluteFill>
  );
};
// тезис: строка моноширинным шрифтом, красное зачёркивание, ответ с засечками и красной точкой
const Thesis: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) => {
  const L = clamp((t - a) / 0.3) * (1 - clamp((t - b) / 0.45));
  if (L <= 0) return null;
  const l1 = 'ОДНА БОМБА?';
  const strike = ONE(clamp((t - a - 0.3) / 0.25));
  const ans = 'НЕ ВЕРИТ';
  return (
    <AbsoluteFill style={{opacity: L}}>
      <AbsoluteFill style={{background: 'rgba(3,8,9,.93)'}} />
      <div style={{position: 'absolute', top: 360, left: 0, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative', fontFamily: MONO, fontWeight: 700, fontSize: 56, letterSpacing: 8, color: TXT}}>
          {typed(l1, t, a + 0.05, 45)}<span style={{visibility: 'hidden'}}>{l1.slice(typed(l1, t, a + 0.05, 45).length)}</span>
          {strike > 0 ? <div style={{position: 'absolute', left: -10, top: 34, height: 6, width: `calc((100% + 20px) * ${strike.toFixed(4)})`, background: RED}} /> : null}
        </div>
      </div>
      <div style={{position: 'absolute', top: 470, width: '100%', textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontSize: 150, letterSpacing: 10, color: '#F2EFE8'}}>
        {typed(ans, t, a + 0.55, 26)}<span style={{color: RED, opacity: t > a + 0.55 + ans.length / 26 ? 1 : 0}}>.</span>
      </div>
    </AbsoluteFill>
  );
};
// вспышка: белое сияние, гаснет за 0,7 с
const Flash: React.FC<{t: number; a: number}> = ({t, a}) => {
  const x = t - a;
  if (x < 0 || x > 0.9) return null;
  const k = x < 0.09 ? 1 : Math.exp(-(x - 0.09) * 6.5);
  return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, rgba(255,250,235,${k}) 0, rgba(255,220,180,${0.9 * k}) 45%, rgba(255,200,150,${0.6 * k}) 100%)`}} />;
};
// счётчик жизней и поле мелких точек (одна точка = 100 человек)
const Count: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) => {
  const L = clamp((t - a + 0.2) / 0.35) * (1 - clamp((t - b) / 0.5));
  if (L <= 0) return null;
  const u = ONE(clamp((t - a) / 1.6));
  const n = Math.round(200000 * u);
  const s = n.toLocaleString('ru-RU').replace(/ /g, ' ');
  const dots: React.ReactNode[] = [];
  const cols = 80, rows = 25;
  for (let i = 0; i < cols * rows; i++) {
    const cx = 240 + (i % cols) * 18, cy = 640 + Math.floor(i / cols) * 16;
    const at = a + ((i * 7919) % (cols * rows)) / (cols * rows) * 1.6;
    const v = clamp((t - at) / 0.25);
    if (v > 0) dots.push(<circle key={i} cx={cx} cy={cy} r={3.2} fill="#d9dfe2" opacity={0.55 * v} />);
  }
  return (
    <AbsoluteFill style={{opacity: L}}>
      <AbsoluteFill style={{background: 'rgba(3,8,9,.8)'}} />
      <div style={{position: 'absolute', top: 260, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 132, letterSpacing: 4,
        color: '#ff5a4e', fontVariantNumeric: 'tabular-nums', textShadow: '0 0 30px rgba(255,60,40,.35)'}}>{s}<span style={{opacity: u >= 1 ? 1 : 0}}>+</span></div>
      <div style={{position: 'absolute', top: 430, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 10, color: DIMTXT}}>{'ЖИЗНЕЙ'}</div>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>{dots}</svg>
    </AbsoluteFill>
  );
};

// финал: фото героя слева, годы в середине, «ВЫЖИЛ ДВАЖДЫ» справа
const Finale: React.FC<{t: number; a: number}> = ({t, a}) => {
  const L = t >= a ? 1 : 0;
  if (L <= 0) return null;
  const k = (d: number) => ONE(clamp((t - a - d) / 0.6));
  const rise = (d: number) => ({opacity: k(d), transform: `translateY(${(1 - k(d)) * 24}px)`});
  const kb = 1.0 + 0.05 * clamp((t - a) / 7);
  const photoIn = ONE(clamp((t - a - 0.1) / 0.9));
  const n93 = T.ninety - a, nTwice = T.ninety - a + 1.0;
  return (
    <AbsoluteFill style={{opacity: L}}>
      <AbsoluteFill style={{background: '#070b0c'}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 720, height: 1080, overflow: 'hidden',
        WebkitMaskImage: 'linear-gradient(90deg, #000 68%, rgba(0,0,0,0) 100%)', maskImage: 'linear-gradient(90deg, #000 68%, rgba(0,0,0,0) 100%)'}}>
        <Img src={staticFile('film/hero.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '62% 30%', opacity: photoIn,
          transform: `scale(${kb})`, transformOrigin: '50% 35%', filter: OLD_TONE + ' contrast(1.05)'}} />
        <OldPhoto t={t} W={720} H={1080} seed={11} k={0.7 * photoIn} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(7,11,12,0) 70%, #070b0c 100%)'}} />
      </div>
      <div style={{position: 'absolute', left: 760, top: 330, width: 540}}>
        <div style={{...rise(0.3), fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: DIMTXT}}>{'ЦУТОМУ ЯМАГУТИ'}</div>
        <div style={{...rise(0.5), fontFamily: SERIF, fontWeight: 600, fontSize: 104, color: '#F2EFE8', marginTop: 18, whiteSpace: 'nowrap'}}>1916 – 2010</div>
        <div style={{...rise(n93), fontFamily: MONO, fontWeight: 700, fontSize: 40, letterSpacing: 6, color: TXT, marginTop: 34}}>{'ПРОЖИЛ 93 ГОДА'}</div>
      </div>
      <div style={{position: 'absolute', left: 1320, top: 300, width: 2, height: 420 * k(nTwice - 0.3), background: 'rgba(230,225,215,.3)'}} />
      <div style={{position: 'absolute', left: 1370, top: 330, width: 470}}>
        <div style={{...rise(nTwice), fontFamily: SERIF, fontWeight: 600, fontSize: 92, lineHeight: 1.02, color: RED}}>{'ВЫЖИЛ'}<br />{'ДВАЖДЫ'}<span style={{color: RED}}>.</span></div>
        <div style={{...rise(nTwice + 0.4), fontFamily: MONO, fontWeight: 700, fontSize: 32, letterSpacing: 5, color: TXT, marginTop: 30, lineHeight: 1.5}}>{'ПОСЛЕ ДВУХ'}<br />{'АТОМНЫХ БОМБ'}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- фильм
export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const c = camAt(t);
  // смаз всей доски, пока камера летит
  const pb = camAt(t - 1 / FPS);
  const vx = ((c.cx - pb.cx) * c.z), vy = ((c.cy - pb.cy) * c.z), vz = Math.abs(Math.log(c.z / pb.z)) * 900;
  const isCut = Math.hypot(vx, vy) > 420 || vz > 120;                    // склейка: на этом кадре смаза нет
  let bx = isCut ? 0 : Math.min(10, Math.max(0, Math.abs(vx) - 14) * 0.11) + Math.min(3, vz * 0.02);
  let by = isCut ? 0 : Math.min(10, Math.max(0, Math.abs(vy) - 14) * 0.11) + Math.min(3, vz * 0.02);
  // рывки: сильный смаз по направлению движения вокруг прыжка
  for (let i = 1; i < KEYS.length; i++) {
    const A = KEYS[i - 1], Bk = KEYS[i];
    const dd = Math.hypot(Bk[1] - A[1], Bk[2] - A[2]);
    if (dd <= 1500 || Bk[0] - A[0] < 0.05) continue;
    const wv = Math.max(0, 1 - Math.abs(t - (A[0] + Bk[0]) / 2) / 0.16);
    bx += 18 * wv * Math.abs(Bk[1] - A[1]) / dd; by += 18 * wv * Math.abs(Bk[2] - A[2]) / dd;
  }
  // наводка резкости: после посадки камеры картинка на миг мягкая, потом резкая
  let focus = 0;
  for (let i = 1; i < KEYS.length; i++) {
    const A = KEYS[i - 1], Bk = KEYS[i];
    if (Math.hypot(Bk[1] - A[1], Bk[2] - A[2]) < 60) continue;
    const x = t - Bk[0];
    if (x >= -0.05 && x < 0.5) focus = Math.max(focus, 2.6 * (1 - clamp(x / 0.5)) ** 2);
  }
  // карточки дат: камера въезжает в доску, пока та темнеет
  const env = (a: number, b: number) => clamp((t - a) / 0.35) * (1 - clamp((t - b) / 0.5));
  const cardK = Math.max(env(T.year, T.yearEnd), env(T.aug9, T.aug9 + 1.8), env(T.s6 - 0.25, T.km1 - 0.45), env(T.s11 - 0.05, T.flash2 - 0.15), env(T.thesis, T.s11 - 0.05));
  const push = 1 + 0.07 * ONE(cardK);
  const bAll = focus + 3 * cardK;
  const blurX = bx + bAll, blurY = by + bAll;
  // перед каждым взрывом свет на доске на миг гаснет
  let preDim = 0;
  for (const fl of [T.flash1, T.flash2]) if (t > fl - 0.4 && t < fl) preDim = Math.max(preDim, 0.5 * ((t - fl + 0.4) / 0.4) ** 2);
  const finDip = clamp((t - T.s14 + 0.05) / 0.35);
  // свет: луч в начале и луч в финале
  const spotOpen = ONE(clamp((t - 0.1) / 1.4));
  const spotA = t < T.year ? 1 - clamp((t - T.year + 0.6) / 0.6) : 0;
  const spotB = clamp((t - T.s14 - 0.6) / 1.0);
  const hero = toS(HERO, c);
  const rgb = (t > T.flash1 && t < T.flash1 + 0.25) || (t > T.flash2 && t < T.flash2 + 0.25) || (t > T.stamp && t < T.stamp + 0.18);
  const fadeOut = clamp((t - (END_T - 0.8)) / 0.8);
  // доска лежит под углом, как в образце; наклон медленно дышит и чуть выпрямляется на карточках года
  const tiltX = 16 + 3 * Math.sin(t / 7.3) - 6 * clamp(1 - Math.abs(t - T.s13 - 1.5) / 2.5);
  const tiltY = 3.5 * Math.sin(t / 9.1 + 1.2);
  const fadeIn = clamp(t / 0.5);
  const hot1 = Math.exp(-Math.max(0, t - T.flash1) * 1.5) * (t > T.flash1 ? 1 : 0);
  const hot2 = Math.exp(-Math.max(0, t - T.flash2) * 1.5) * (t > T.flash2 ? 1 : 0);
  return (
    <AbsoluteFill style={{background: SEA, overflow: 'hidden'}}>
      <FilmFonts />
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <filter id="grunge"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} />
            <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.6" /><feComposite in="SourceGraphic" operator="in" /></filter>
          <filter id="rgb"><feColorMatrix in="SourceGraphic" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r" /><feOffset in="r" dx={10} result="ro" />
            <feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0" result="gb" /><feOffset in="gb" dx={-6} result="gbo" />
            <feBlend in="ro" in2="gbo" mode="screen" /></filter>
          <filter id="mb" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={`${blurX.toFixed(2)} ${blurY.toFixed(2)}`} /></filter>
          <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={1} seed={f % 9} /><feColorMatrix type="saturate" values="0" /></filter>
        </defs>
      </svg>
      <AbsoluteFill style={{perspective: 1900, perspectiveOrigin: '50% 30%'}}>
      <AbsoluteFill style={{transform: `rotateX(${tiltX.toFixed(3)}deg) rotateY(${tiltY.toFixed(3)}deg) scale(${(1.16 * push).toFixed(4)})`, transformOrigin: '50% 55%',
        opacity: fadeIn * (1 - fadeOut), filter: [blurX > 0.3 || blurY > 0.3 ? 'url(#mb)' : '', rgb ? 'url(#rgb)' : ''].join(' ').trim() || undefined}}>
        <MapLayer c={c} dim={0} />
        <Dust t={t} c={c} />
        {/* ДОСКА (координаты мира, движется с камерой). Каждая строка: что появляется и на каком слове. */}
        <Pin c={c} t={t} a={T.yearEnd - 0.2} p={NAGA} name={'НАГАСАКИ'} hot={hot2} />
        <Pin c={c} t={t} a={T.toHiro} p={HIRO} name={'ХИРОСИМА'} hot={hot1} />
        <Route c={c} t={t} a={T.route1} b={T.route1 + 1.0} pts={RAIL.slice().reverse()} out={T.s2 - 0.2} />
        <Route c={c} t={t} a={T.train + 0.4} b={T.trainEnd} pts={RAIL} head out={T.trainEnd + 0.5} />
        {/* предложение 0: личное дело героя; предложение 2: листок календаря */}
        <Sheet c={c} t={t} a={0.2} p={HERO} W={DW} H={DH} rot={-1.5}><Dossier t={t} /></Sheet>
        <Sheet c={c} t={t} a={T.s2 - 0.4} p={CAL} W={480} H={620} rot={2.5}><Calendar t={t} /></Sheet>
        {/* предложения 4-5: фото верфи, потом фото бомбардировщика с лентой-подписью */}
        <Card c={c} t={t} a={T.s4 - 0.2} p={SHIPY} ww={1000} ar={0.45} rot={-1.5} src="film/yard.jpg" label={'ВЕРФЬ МИЦУБИСИ'} />
        <Card c={c} t={t} a={T.b29 - 0.5} p={B29} ww={860} ar={0.66} rot={2} src="film/b29.jpg" label={'ТИНИАН · АВГУСТ 1945'}
          tape={{text: 'Б-29', a: T.b29 + 0.1, left: 560, top: 30}} />
        <Card c={c} t={t} a={T.flash1 + 0.12} p={HCL} ww={720} ar={1.0} rot={-3} src="film/hiro_cloud.jpg" label="6.08.1945"
          tape={{text: 'ХИРОСИМА', a: T.flash1 + 0.6, left: 26, top: 26}} />
        <Card c={c} t={t} a={T.ruins - 0.9} p={RUINS} ww={940} ar={0.46} rot={-2} src="film/hiro_ruins.jpg" label={'ХИРОСИМА · ПОСЛЕ ВЗРЫВА'}
          tape={{text: 'ОДНА БОМБА', a: T.city - 0.1, left: 26, top: 26}} />
        <Card c={c} t={t} a={T.flash2 + 0.12} p={NCL} ww={640} ar={1.28} rot={3} src="film/naga_cloud.jpg" label="9.08.1945"
          tape={{text: 'НАГАСАКИ', a: T.flash2 + 0.6, left: 26, top: 26}} />
        <Chutes c={c} t={t} a={T.para - 0.2} p={CHUTE} b={T.s6 + 0.6} />
        <Shock c={c} t={t} a={T.flash1} p={HIRO} />
        <Shock c={c} t={t} a={T.flash2} p={NAGA} />
        <KmRing c={c} t={t} a={T.km1} p={HIRO} seed={1} out={T.flash1 + 0.9} />
        <KmRing c={c} t={t} a={T.km2} p={NAGA} seed={2} out={T.s12 + 0.5} />
        {t > T.war ? <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          {(() => {const q = toS(NAGA, c); return <path d={ringPath(q, 300 * c.z, 240 * c.z, 5)} fill="none" stroke={RED} strokeWidth={3.5}
            pathLength={1} strokeDasharray={`${ringK(t, T.war)} 1`} strokeLinecap="round" opacity={1 - clamp((t - T.s4 - 0.3) / 0.5)} />;})()}
        </svg> : null}
        {/* предложение 2: стрелка от родного города к фото семьи, обе гаснут, когда начинается фраза про войну */}
        <Arrow c={c} t={t} a={T.family - 0.45} A={[NAGA[0] - 40, NAGA[1] + 10]} B={[FAM[0] + 330, FAM[1] + 10]} out={T.s3 - 0.35} />
        <Card c={c} t={t} a={T.family + 0.05} p={FAM} ww={520} ar={1.3} rot={-2.5} src="film/family.jpg" label={'ДОМА ЖДУТ'} out={T.s3 + 0.1}
          tape={{text: 'ЖЕНА И СЫН', a: T.family + 0.5, left: 22, top: 26}} />
        <Card c={c} t={t} a={T.s7 - 0.1} p={BURN} ww={880} ar={0.705} rot={2} src="film/burns.jpg" label={'ХИРОСИМА · ГОСПИТАЛЬ КРАСНОГО КРЕСТА'}
          tape={t < T.ears - 0.1 ? {text: 'ЛИЦО И РУКИ', a: T.burn + 0.6, left: 26, top: 26} : t < T.band - 0.3 ? {text: 'И ПЕРЕПОНКИ', a: T.ears, left: 26, top: 26} : {text: 'ЛИЦО В БИНТАХ', a: T.band, left: 26, top: 26}} />
        <Card c={c} t={t} a={T.s8 - 0.1} p={SHEL} ww={640} ar={1.05} rot={-2} src="film/shelter.jpg" label={'БОМБОУБЕЖИЩЕ'}
          tape={{text: 'НОЧЬ', a: T.shelter + 0.3, left: 26, top: 26}} />
        <Card c={c} t={t} a={T.aug9 + 1.6} p={YARD} ww={760} ar={0.86} rot={1.5} src="film/crane.jpg" label={'ВЕРФЬ МИЦУБИСИ · НАГАСАКИ'}
          tape={{text: 'К НАЧАЛЬНИКУ', a: T.boss - 0.6, left: 26, top: 22}} />
        <Stamp c={c} t={t} a={T.stamp} p={[HERO[0] + 330, HERO[1] + 300]} text={'ЖИВ'} />
      </AbsoluteFill>
      </AbsoluteFill>
      {/* глубина резкости: дальний (верхний) край наклонной доски размыт */}
      <AbsoluteFill style={{backdropFilter: 'blur(5px)', WebkitMaskImage: 'linear-gradient(180deg, #000 0%, rgba(0,0,0,.6) 14%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 86%, rgba(0,0,0,.5) 100%)', maskImage: 'linear-gradient(180deg, #000 0%, rgba(0,0,0,.6) 14%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 86%, rgba(0,0,0,.5) 100%)'}} />

      {/* луч в начале и луч в финале */}
      {spotA > 0 ? <AbsoluteFill style={{background: `radial-gradient(circle at ${hero[0]}px ${hero[1]}px, rgba(0,0,0,0) ${260 + 520 * spotOpen}px, rgba(2,4,5,${0.94 * spotA}) ${520 + 700 * spotOpen}px)`}} /> : null}
      {spotB > 0 ? <AbsoluteFill style={{background: `radial-gradient(circle at ${hero[0]}px ${hero[1]}px, rgba(0,0,0,0) ${700 - 80 * spotB}px, rgba(2,4,5,${0.85 * spotB}) ${1100 - 120 * spotB}px)`}} /> : null}

      {preDim > 0 ? <AbsoluteFill style={{background: `rgba(0,0,0,${preDim.toFixed(3)})`}} /> : null}
      {/* КАРТОЧКИ ЭКРАНА (поверх всего, не движутся с камерой): даты, тезис, счётчик, вспышки, финал */}
      <YearCard t={t} a={T.year} b={T.yearEnd} big="1945" dot top={'ЯПОНИЯ'} sub={'ЛЕТО'} />
      <YearCard t={t} a={T.aug9} b={T.aug9 + 1.8} big="9" top={'АВГУСТ'} sub={'НАГАСАКИ'} size={260} dot />
      <YearCard t={t} a={T.s6 - 0.25} b={T.km1 - 0.45} big="8:15" top={'6 АВГУСТА'} sub={'ХИРОСИМА'} dot />
      <YearCard t={t} a={T.s11 - 0.05} b={T.flash2 - 0.15} big="11:02" top={'9 АВГУСТА'} sub={'НАГАСАКИ'} dot />
      <Thesis t={t} a={T.thesis} b={T.s11 - 0.05} />
      <Count t={t} a={T.count} b={T.s14 + 0.2} />
      <Flash t={t} a={T.flash1} />
      <Flash t={t} a={T.flash2} />
      {finDip > 0 ? <AbsoluteFill style={{background: '#070b0c', opacity: finDip}} /> : null}
      <Finale t={t} a={T.s14 + 0.45} />

      {/* фактура: зерно, виньетка и мягкий тёплый свет */}
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,.62) 100%)'}} />
      <AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'overlay'}}><svg width={1920} height={1080}><rect width={1920} height={1080} filter="url(#grain)" /></svg></AbsoluteFill>
      <AbsoluteFill style={{background: '#000', opacity: Math.max(1 - fadeIn, fadeOut)}} />
    </AbsoluteFill>
  );
};
