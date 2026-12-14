// Плоский 2D-движок в стиле «А что если…». Сцена = HTML, элементы с data-at появляются по времени озвучки.
const K = '#111', SW = 7;
window.SCENES = [];

// ---------- время слов ----------
const norm = s => s.toLowerCase().replace(/ё/g, 'е').replace(/[«»"',.?!:;—\-]/g, '');
function wt(word, after = 0) {
  const w = norm(word);
  const hit = WORDS.find(x => x.s >= after - 0.05 && norm(x.w).startsWith(w));
  if (!hit) { console.warn('нет слова', word, after); return after; }
  return hit.s;
}

// ---------- персонаж ----------
function person(o) {
  const { shirt = '#8E5BE8', pants = '#2B2B3A', skin = '#FFD9B8', hair = '#3A2416', style = 'long', mouth = 'shock',
    arms = 'down', letter = '', capc = '#E5294A', brows = '', sweat = false, shades = false, specs = false, tie = false,
    label = '', clip = false, crown = false, cape = '', bow = false, bag = false, phone = false, gradcap = false,
    lids = false, skirt = '' } = o;
  let s = '';
  if (cape) s += `<path d="M58 162 L20 318 Q100 300 180 318 L142 162Z" fill="${cape}" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  if (style === 'long') s += `<path d="M30 92 Q26 190 44 222 H156 Q174 190 170 92Z" fill="${hair}" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  if (style === 'braids') s += [38, 162].map(x => `<path d="M${x} 100 Q${x < 100 ? 20 : 180} 170 ${x < 100 ? 40 : 160} 205" stroke="${K}" stroke-width="24" fill="none" stroke-linecap="round"/><path d="M${x} 100 Q${x < 100 ? 20 : 180} 170 ${x < 100 ? 40 : 160} 205" stroke="${hair}" stroke-width="12" fill="none" stroke-linecap="round"/>`).join('');
  if (style === 'bun') s += `<circle cx="100" cy="22" r="26" fill="${hair}" stroke="${K}" stroke-width="${SW}"/>`;
  // ноги
  s += `<rect x="68" y="262" width="26" height="52" rx="6" fill="${pants}" stroke="${K}" stroke-width="${SW}"/>
        <rect x="106" y="262" width="26" height="52" rx="6" fill="${pants}" stroke="${K}" stroke-width="${SW}"/>
        <path d="M58 314h40v14h-46z M102 314h40l6 14h-46z" fill="#fff" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  // руки
  const arm = d => `<path d="${d}" fill="none" stroke="${K}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${shirt}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
  const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="${skin}" stroke="${K}" stroke-width="${SW}"/>`;
  let L = [32, 260], R = [168, 260];
  if (arms === 'up') { s += arm('M52 185 L22 120') + arm('M148 185 L178 120'); L = [18, 110]; R = [182, 110]; }
  else if (arms === 'phone') { s += arm('M52 185 L34 252') + arm('M148 185 L150 140'); L = [32, 260]; R = [148, 132]; }
  else if (arms === 'point') { s += arm('M52 185 L34 252') + arm('M148 185 L205 160'); L = [32, 260]; R = [212, 157]; }
  else if (arms === 'hips') { s += arm('M52 185 L22 215 L54 245') + arm('M148 185 L178 215 L146 245'); L = [56, 246]; R = [144, 246]; }
  else if (arms === 'hold') { s += arm('M52 185 L6 200') + arm('M148 185 L166 252'); L = [0, 200]; R = [168, 260]; }
  else if (arms === 'wave') { s += arm('M52 185 L34 252') + arm('M148 185 L182 118'); R = [186, 108]; }
  else s += arm('M52 185 L34 252') + arm('M148 185 L166 252');
  // тело
  s += `<path d="M50 170 Q50 158 62 158 H138 Q150 158 150 170 V270 H50 Z" fill="${shirt}" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  if (skirt) s += `<path d="M48 236 H152 L164 284 H36Z" fill="${skirt}" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  if (tie) s += `<path d="M92 160 L108 160 L104 175 L112 225 L100 238 L88 225 L96 175Z" fill="#E5294A" stroke="${K}" stroke-width="5"/>`;
  if (label) { const w = Math.max(80, label.length * 11 + 16); s += `<rect x="${100 - w / 2}" y="190" width="${w}" height="40" rx="6" fill="#fff" stroke="${K}" stroke-width="5"/><text x="100" y="217" font-family="Unbounded" font-weight="900" font-size="15" text-anchor="middle">${label}</text>`; }
  if (bow) s += `<path d="M${L[0] + 4} 110 Q${L[0] - 60} ${L[1]} ${L[0] + 4} ${2 * L[1] - 110}" fill="none" stroke="${K}" stroke-width="16" stroke-linecap="round"/><path d="M${L[0] + 4} 110 Q${L[0] - 60} ${L[1]} ${L[0] + 4} ${2 * L[1] - 110}" fill="none" stroke="#B5651D" stroke-width="7" stroke-linecap="round"/><path d="M${L[0] + 4} 110 V${2 * L[1] - 110}" stroke="${K}" stroke-width="3"/>`;
  if (bag) s += `<path d="M${R[0] - 4} ${R[1] + 6} Q${R[0] - 40} ${R[1] + 30} ${R[0] - 28} ${R[1] + 78} Q${R[0]} ${R[1] + 92} ${R[0] + 30} ${R[1] + 78} Q${R[0] + 42} ${R[1] + 30} ${R[0] + 6} ${R[1] + 6}Z" fill="#3A3A44" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M${R[0] - 14} ${R[1] + 40} q8 6 14 0" stroke="#666" stroke-width="4" fill="none"/>`;
  if (phone) s += `<rect x="${R[0] - 16}" y="${R[1] - 50}" width="34" height="60" rx="7" fill="#222" stroke="${K}" stroke-width="5"/><rect x="${R[0] - 11}" y="${R[1] - 44}" width="24" height="44" rx="3" fill="#7CC8FF"/>`;
  s += hand(...L) + hand(...R);
  // голова
  s += `<circle cx="100" cy="92" r="70" fill="${skin}" stroke="${K}" stroke-width="${SW}"/>`;
  if (style === 'spiky') s += `<path d="M34 78 Q36 30 70 24 L76 6 L92 22 L104 2 L114 22 L132 8 L134 30 Q166 42 166 80 Q140 56 100 58 Q60 56 34 78Z" fill="${hair}" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  if (style === 'bun' || style === 'braids' || style === 'bob') s += `<path d="M32 96 Q28 26 100 22 Q172 26 168 96 Q150 60 100 56 Q50 60 32 96Z" fill="${hair}" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  if (style === 'long') s += `<path d="M30 100 Q26 22 100 20 Q174 22 170 100 Q160 70 128 58 Q112 76 70 70 Q46 76 30 100Z" fill="${hair}" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  if (style === 'cap') s += `<path d="M34 72 Q36 18 100 16 Q164 18 166 72Z" fill="${capc}" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M30 72 H200 Q196 88 170 86 H30Z" fill="${capc}" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round"/>${letter ? `<circle cx="100" cy="44" r="17" fill="#fff" stroke="${K}" stroke-width="4"/><text x="100" y="53" font-family="Unbounded" font-weight="900" font-size="22" text-anchor="middle" fill="${capc}">${letter}</text>` : ''}`;
  if (clip) s += `<g transform="translate(150 50) rotate(20) scale(1.4)"><path d="M0 -22 A22 22 0 1 0 0 22 A30 30 0 0 1 0 -22Z" fill="#FFD83D" stroke="${K}" stroke-width="5" stroke-linejoin="round"/></g>`;
  // глаза
  const ey = brows === 'angry' ? 98 : 94;
  s += `<circle cx="74" cy="${ey}" r="23" fill="#fff" stroke="${K}" stroke-width="6"/><circle cx="126" cy="${ey}" r="23" fill="#fff" stroke="${K}" stroke-width="6"/>
        <circle cx="${brows === 'angry' ? 78 : 76}" cy="${ey + 2}" r="7" fill="${K}"/><circle cx="${brows === 'angry' ? 122 : 124}" cy="${ey + 2}" r="7" fill="${K}"/>`;
  if (lids) s += [74, 126].map(x => `<path d="M${x - 23} ${ey + 2} A23 23 0 0 1 ${x + 23} ${ey + 2}Z" fill="${skin}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`).join('');
  if (brows === 'angry') s += `<path d="M48 66 L96 84 M152 66 L104 84" stroke="${K}" stroke-width="10" stroke-linecap="round"/>`;
  if (shades) s += `<rect x="44" y="80" width="54" height="34" rx="10" fill="#111"/><rect x="102" y="80" width="54" height="34" rx="10" fill="#111"/><path d="M96 92h8" stroke="#111" stroke-width="6"/><path d="M54 88h18" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
  if (specs) s += `<circle cx="74" cy="${ey}" r="30" fill="none" stroke="${K}" stroke-width="5"/><circle cx="126" cy="${ey}" r="30" fill="none" stroke="${K}" stroke-width="5"/><path d="M104 ${ey}h-8" stroke="${K}" stroke-width="5"/>`;
  s += `<ellipse cx="50" cy="126" rx="13" ry="8" fill="#FF8FA3" opacity=".85"/><ellipse cx="150" cy="126" rx="13" ry="8" fill="#FF8FA3" opacity=".85"/>`;
  if (mouth === 'shock') s += `<ellipse cx="100" cy="136" rx="17" ry="21" fill="#7A1020" stroke="${K}" stroke-width="6"/><ellipse cx="100" cy="148" rx="10" ry="6" fill="#FF6B81"/>`;
  else if (mouth === 'smile') s += `<path d="M78 126 Q100 154 122 126Z" fill="#7A1020" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`;
  else if (mouth === 'flat') s += `<path d="M84 138 H116" stroke="${K}" stroke-width="7" stroke-linecap="round"/>`;
  else if (mouth === 'smirk') s += `<path d="M84 136 Q104 146 120 128" stroke="${K}" stroke-width="7" stroke-linecap="round" fill="none"/>`;
  else if (mouth === 'yell') s += `<path d="M72 124 Q100 118 128 124 Q122 162 100 162 Q78 162 72 124Z" fill="#7A1020" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M78 126 H122" stroke="#fff" stroke-width="6"/>`;
  else if (mouth === 'laugh') s += `<path d="M70 120 H130 Q126 164 100 164 Q74 164 70 120Z" fill="#7A1020" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><ellipse cx="100" cy="152" rx="14" ry="7" fill="#FF6B81"/>`;
  if (sweat) s += `<path d="M170 60 Q182 80 176 90 Q168 96 162 88 Q160 78 170 60Z" fill="#7CC8FF" stroke="${K}" stroke-width="5"/>`;
  if (crown) s += `<path d="M58 34 L62 -8 L82 14 L100 -16 L118 14 L138 -8 L142 34Z" fill="#FFD83D" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round"/><circle cx="100" cy="18" r="7" fill="#E5294A" stroke="${K}" stroke-width="4"/>`;
  if (gradcap) s += `<path d="M30 30 L100 0 L170 30 L100 58Z" fill="#222" stroke="${K}" stroke-width="${SW}" stroke-linejoin="round"/><path d="M60 42 V62 Q100 78 140 62 V42" fill="#222" stroke="${K}" stroke-width="${SW}"/><path d="M100 30 L168 34 V80" stroke="#FFD83D" stroke-width="6" fill="none"/><circle cx="168" cy="84" r="8" fill="#FFD83D" stroke="${K}" stroke-width="4"/>`;
  return s;
}

// ---------- элементы сцены ----------
// E: элемент, появляется в at. anim: pop | drop | slideL | slideR | fade | runR | none. until — исчезает.
function E(at, x, y, html, opt = {}) {
  const { anim = 'pop', until = '', origin = 'center', w = '', h = '', z = '', bob = 0 } = opt;
  return `<div class="el" data-at="${at}" data-anim="${anim}" ${until !== '' ? `data-until="${until}"` : ''} data-bob="${bob}"
    style="left:${x}px;top:${y}px;${w ? `width:${w}px;` : ''}${h ? `height:${h}px;` : ''}transform-origin:${origin};${z ? `z-index:${z};` : ''}">${html}</div>`;
}
// персонаж: x,y — левый верх; s — масштаб (200x330 при s=1)
function P(at, o, x, y, s = 1, opt = {}) {
  const flip = opt.flip ? 'transform:scaleX(-1);' : '';
  return E(at, x, y, `<svg viewBox="-40 -30 280 370" width="${280 * s}" height="${370 * s}" style="margin:${-30 * s}px 0 0 ${-40 * s}px;overflow:visible;${flip}">${person(o)}</svg>`,
    { anim: 'pop', origin: '50% 100%', bob: 1, ...opt });
}
// плашка: cx — центр по x
function T(at, txt, cls, cx, y, size, rot = 0, opt = {}) {
  return E(at, cx, y, `<div class="tag ${cls}" style="font-size:${size}px;transform:translateX(-50%) rotate(${rot}deg)">${txt}</div>`, { origin: '0 50%', ...opt });
}
function BIG(at, txt, y, size, color = '#111', opt = {}) {
  const st = color === '#111' ? '' : `color:${color};-webkit-text-stroke:${Math.round(size / 9)}px #111;paint-order:stroke fill;text-shadow:${Math.round(size / 12)}px ${Math.round(size / 12)}px 0 #111;`;
  return E(at, 0, y, `<div class="big" style="width:1080px;font-size:${size}px;${st}">${txt}</div>`, { origin: '540px 50%', ...opt });
}
function rays(c2, cx = 540, cy = 1000, n = 28) {
  let s = `<svg class="bgsvg rays" width="1080" height="1920" style="transform-origin:${cx}px ${cy}px">`;
  for (let i = 0; i < n; i += 2) { const a1 = i / n * 2 * Math.PI, a2 = (i + 1) / n * 2 * Math.PI, R = 3000; s += `<path d="M${cx} ${cy} L${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)} L${cx + R * Math.cos(a2)} ${cy + R * Math.sin(a2)}Z" fill="${c2}"/>`; }
  return s + '</svg>';
}
const svgEl = (at, x, y, w, h, vb, inner, opt = {}) => E(at, x, y, `<svg viewBox="${vb}" width="${w}" height="${h}" style="overflow:visible">${inner}</svg>`, opt);

// карточка «ФАКТ #N»
function factCard(t0, t1, n, sub, subAt) {
  SCENES.push({ t0, t1, bg: '#F3EBDD', chapter: n, html:
    BIG(t0, 'факт', 620, 70) +
    BIG(t0 + 0.15, '#' + n, 700, 340, '#E5294A') +
    T(subAt, sub, 't-black', 540, 1130, sub.length > 12 ? 54 : 70, -3) });
}
function scene(t0, t1, bg, html, chapter) { SCENES.push({ t0, t1, bg, html, chapter }); }

// ---------- проигрыватель ----------
const easeBack = x => { const c = 1.9; x = Math.min(Math.max(x, 0), 1); return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const easeOut = x => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);
let cur = -1;
const HL = /диан|дина|дана|даян|динар|диван|богин|охот|рифм|тезк|принцесс|беги|завещ|лассо|мусор|супергеро|средам|выпускн|домашк|сети|финал|хорошо|сделать|слогам|бесполезно|комментар|зовут/;
// Субтитры: фразы режутся на куски не длиннее SUBMAX символов (≤ 2 строки), время куска — по словам Whisper.
const SUBMAX = window.SUBMAX || 40;
function buildSubs() {
  const out = [];
  SEGS.forEach(([s0, s1, text], si) => {
    text = String(text);
    const toks = text.split(' ');
    const chunks = []; let curC = [];
    if (text.includes('|')) { text.split('|').forEach(p => chunks.push(p.trim().split(' '))); text = text.replace(/\|/g, ' '); }
    else toks.forEach((w, i) => {
      const len = [...curC, w].join(' ').length;
      if (curC.length && len > SUBMAX) { chunks.push(curC); curC = []; }
      curC.push(w);
      const rest = toks.slice(i + 1).join(' ').length;
      if (/[,.?!:—»]$/.test(w) && curC.join(' ').length >= 14 && rest >= 8 && rest + curC.join(' ').length + 1 > SUBMAX) { chunks.push(curC); curC = []; }
    });
    if (curC.length) chunks.push(curC);
    const ws = WORDS.filter(x => x.s >= s0 - 0.05 && x.s < s1);
    const total = text.length; let pos = 0;
    chunks.forEach((c, k) => {
      const frac = pos / total;
      let st = s0;
      if (k > 0 && ws.length) { const wi = Math.min(ws.length - 1, Math.round(frac * ws.length)); st = ws[wi].s; }
      out.push({ s: st, txt: c.join(' ') });
      pos += c.join(' ').length + 1;
    });
    out[out.length - 1].segEnd = s1;
  });
  out.forEach((c, i) => { c.e = i + 1 < out.length ? Math.min(out[i + 1].s, (c.segEnd || 1e9) + 0.25) : c.segEnd + 0.25; if (c.segEnd === undefined) c.e = out[i + 1].s; });
  return out;
}
window.SUBS = buildSubs();
function subFor(t) {
  const c = SUBS.find(c => t >= c.s - 0.05 && t < c.e);
  if (!c) return '';
  return c.txt.split(' ').map(w => HL.test(norm(w)) ? `<b>${w}</b>` : w).join(' ');
}
window.renderAt = function (t) {
  const i = SCENES.findIndex(s => t >= s.t0 && t < s.t1);
  const idx = i < 0 ? SCENES.length - 1 : i;
  const sc = SCENES[idx];
  const stage = document.getElementById('stage');
  if (idx !== cur) {
    cur = idx;
    stage.style.background = sc.bg;
    document.getElementById('layer').innerHTML = sc.html;
    stage.classList.toggle('dark', ['#1E1B3A', '#141414', '#2A1B4A'].includes(sc.bg));
  }
  const lt = t - sc.t0, dur = sc.t1 - sc.t0;
  document.getElementById('layer').style.transform = `scale(${1 + 0.035 * lt / dur})`;
  document.querySelectorAll('#layer .rays').forEach(r => r.style.transform = `rotate(${t * 6}deg) scale(1.2)`);
  document.querySelectorAll('#layer .el').forEach(el => {
    const at = +el.dataset.at, dt = t - at, a = el.dataset.anim, until = el.dataset.until;
    if (dt < 0 || (until && t >= +until)) { el.style.opacity = 0; return; }
    el.style.opacity = 1;
    let tf = '';
    if (a === 'pop') tf = `scale(${easeBack(dt / 0.3)})`;
    else if (a === 'drop') tf = `translateY(${(1 - easeBack(dt / 0.35)) * -400}px)`;
    else if (a === 'slideL') tf = `translateX(${(1 - easeOut(dt / 0.4)) * 900}px)`;
    else if (a === 'slideR') tf = `translateX(${(1 - easeOut(dt / 0.4)) * -900}px)`;
    else if (a === 'runR') tf = `translateX(${Math.max(0, dt - 0.15) * 1400}px) rotate(8deg)`;
    else if (a === 'fade') el.style.opacity = easeOut(dt / 0.3);
    if (+el.dataset.bob) tf += ` translateY(${Math.sin(t * 5 + at * 3) * 5}px)`;
    el.style.transform = tf;
  });
  // прогресс по главам
  const ch = SCENES.slice(0, idx + 1).reduce((m, s) => Math.max(m, s.chapter || 0), 0);
  document.getElementById('prog').innerHTML = Array.from({ length: 8 }, (_, k) => `<i class="${k <= ch ? 'on' : ''}"></i>`).join('');
  document.getElementById('sub').innerHTML = subFor(t);
};
