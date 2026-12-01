// sets/imm_sets.js — локации «Что если ты бессмертный». (x, y) мира: CX = центр, GY = линия земли.
import { E, V, mood, layer, backdrop, rr, seg, circle, ring, poly, linGrad, radGrad, glow, alpha, shade, mix, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { SETS, GROUND } from './sets.js';
import { OBJ, fitText } from '../lib/objs.js';
import '../lib/imm.js';

const floorG = (g, GY, c1, c2) => { g.fillStyle = linGrad(g, 0, GY, 0, GY + 500, [c1, c2]); g.fillRect(-E.W, GY, E.W * 3, E.H * 2); };

// ---------- перекрёсток зимним вечером: остановка, гололёд ----------
function crossing(g, t, cam, o = {}) {
  const M = mood('night'), GY = GROUND(), CX = E.W / 2;
  layer(g, cam, 0.12, (g) => { backdrop(g, M.sky); FX.stars(g, t, { count: 50, area: [-E.W, -E.H, E.W * 3, E.H * 0.8] }); });
  layer(g, cam, 0.35, (g) => FX.skyline(g, { x: -E.W, y: GY - 230, w: E.W * 4, minH: 200, maxH: 560, minW: 100, maxW: 240, color: '#161a38', windowColor: alpha(M.practical, 0.85), lit: 0.35, seed: 31 }));
  layer(g, cam, 0.8, (g) => { for (let x = -E.W; x < E.W * 3; x += 760) FX.lampPost(g, x + 200, GY - 200, 400, { color: '#14162a', light: '#ffb86a', on: true, a: 0.16 });
    // остановка справа
    const bx = CX + 520; g.fillStyle = '#1e2236'; g.fillRect(bx - 200, GY - 520, 400, 24); seg(g, [[bx - 190, GY - 500], [bx - 190, GY - 200]], 10, '#1e2236'); seg(g, [[bx + 190, GY - 500], [bx + 190, GY - 200]], 10, '#1e2236');
    g.fillStyle = alpha('#9fd0ff', 0.12); g.fillRect(bx - 180, GY - 496, 360, 290); rr(g, bx - 80, GY - 600, 160, 70, 8); g.fillStyle = '#2a6ab0'; g.fill(); fitText(g, 'ОСТАНОВКА', bx, GY - 565, 140, 40, { color: '#ffffff' }); });
  layer(g, cam, 1, (g) => { g.fillStyle = linGrad(g, 0, GY - 200, 0, GY + 300, ['#2a2e44', '#0e1020']); g.fillRect(-E.W, GY - 200, E.W * 3, E.H * 2);
    g.fillStyle = alpha('#cfe6ff', 0.16); for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(CX - 900 + i * 380, GY - 60 + (i % 2) * 40, 160, 14, 0, 0, 7); g.fill(); }   // наледь
    g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 9; i++) g.fillRect(CX - 560 + i * 60, GY - 190, 34, 180);   // зебра (перспективно короткая)
  });
  FX.snow(g, t, { count: 60, a: 0.5 });
  return { GY, CX, M };
}

// ---------- ларёк с шаурмой: o.future — автомат с роботом, o.era 0..1 ----------
function kiosk(g, t, cam, o = {}) {
  const M = base(o, o.future ? 'night' : 'dusk'), GY = GROUND(), CX = E.W / 2, fut = !!o.future;
  layer(g, cam, 0.12, (g) => { backdrop(g, M.sky); if (o.mood === 'night' || fut) FX.stars(g, t, { count: 60, area: [-E.W, -E.H, E.W * 3, E.H * 0.8] }); });
  layer(g, cam, 0.35, (g) => { FX.skyline(g, { x: -E.W, y: GY - 120, w: E.W * 4, minH: fut ? 400 : 200, maxH: fut ? 1000 : 520, minW: 90, maxW: 220, color: mix(M.sky[0], M.dark, 0.55), windowColor: alpha(fut ? '#7fe8ff' : M.practical, 0.75), lit: 0.35, seed: fut ? 77 : 21 });
    if (fut) for (let i = 0; i < 4; i++) { const x = ((t * (40 + i * 25) + i * 700) % (E.W * 2)) - E.W * 0.3; OBJ.hovercar(g, x, GY - 420 - i * 90, 0.5, { flip: i % 2 }); } });
  layer(g, cam, 0.75, (g) => { g.fillStyle = shade(M.wall, -0.2); g.fillRect(-E.W, GY - 360, E.W * 3, 360); for (let x = -E.W; x < E.W * 3; x += 240) { g.fillStyle = alpha(M.practical, 0.25); g.fillRect(x + 40, GY - 300, 120, 160); } });
  layer(g, cam, 1, (g) => {
    floorG(g, GY, shade(M.floor, 0.05), shade(M.dark, -0.2));
    const kx = CX + (o.kx ?? 420), w = 460, h = 420;
    if (!fut) {
      g.fillStyle = '#c9b48a'; g.fillRect(kx - w / 2, GY - h, w, h); g.fillStyle = '#2a1e18'; g.fillRect(kx - w / 2 + 30, GY - h + 120, w - 60, 170);
      glow(g, kx, GY - h + 200, 260, '#ffd28a', 0.35); g.fillStyle = alpha('#ffe7b0', 0.55); g.fillRect(kx - w / 2 + 36, GY - h + 126, w - 72, 158);
      rr(g, kx - w / 2 - 20, GY - h - 80, w + 40, 90, 10); g.fillStyle = '#d6402a'; g.fill(); fitText(g, o.sign || 'ШАУРМА', kx, GY - h - 35, w - 20, 70, { color: '#fff3dc' });
      for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#f4f1ea' : '#d6402a'; g.fillRect(kx - w / 2 - 20 + i * (w + 40) / 6, GY - h + 10, (w + 40) / 6, 36); }
      rr(g, kx - w / 2 - 10, GY - 140, w + 20, 24, 6); g.fillStyle = '#8a6a44'; g.fill();
    } else {
      rr(g, kx - w / 2, GY - h, w, h, 30); g.fillStyle = '#d8dee8'; g.fill(); glow(g, kx, GY - h / 2, 320, '#7fe8ff', 0.3);
      rr(g, kx - w / 2 + 30, GY - h + 40, w - 60, 200, 20); g.fillStyle = '#0e1626'; g.fill(); fitText(g, o.sign || 'ШАУРМА 24/7', kx, GY - h + 75, w - 100, 50, { color: '#7fe8ff' });
      OBJ.robot(g, kx, GY - 50, 0.6, { t });
    }
    if (o.bench !== false) OBJ.bench(g, CX + (o.benchX ?? -260), GY, 1, {});
    if (o.pigeons) for (let i = 0; i < o.pigeons; i++) OBJ.pigeon(g, CX - 520 + i * 70, GY + 30 + (i % 2) * 14, 1, { t, ph: i * 1.3, flip: i % 2 });
  });
  FX.dust(g, t, { count: 20, color: '#ffe8c8', a: 0.2 });
  return { GY, CX, M };
}
const base = (o, def) => mood(o.mood || def);

// ---------- больничная палата с окном и тумбочкой (o.future — 2086) ----------
function ward(g, t, cam, o = {}) {
  const M = base(o, 'interiorWarm'), GY = GROUND(), CX = E.W / 2, sky = mood(o.out || 'golden');
  layer(g, cam, 0.55, (g) => { g.fillStyle = linGrad(g, 0, -E.H, 0, GY, [o.future ? '#3a4a5e' : '#5a5260', o.future ? '#2a3446' : '#3e3644']); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    FX.windowFrame(g, { x: CX - 900, y: GY - 640, w: 420, h: 380, cols: 2, rows: 1, frame: '#1a1820', bar: 10 }, (g, x, y, w, h) => { g.fillStyle = linGrad(g, 0, y, 0, y + h, sky.sky); g.fillRect(x, y, w, h); FX.skyline(g, { x, y: y + h, w, minH: 40, maxH: o.future ? 260 : 140, color: mix(sky.sky[0], '#000', 0.45), windowColor: alpha(sky.practical, 0.6), lit: 0.3, seed: 12 }); if (o.future) OBJ.hovercar(g, x + ((t * 30) % w), y + 90, 0.25, {}); });
    glow(g, CX - 690, GY - 450, 520, '#ffd59a', 0.25);
    FX.screen(g, { x: CX + 560, y: GY - 620, w: 220, h: 140, glowC: '#7fe8ff', a: 0.2 }, (g, x, y, w, h) => { g.strokeStyle = '#7fe8ff'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 36; i++) { const xx = x + 6 + i * 6, ph = (i + Math.floor(t * 12)) % 12; g.lineTo(xx, y + h / 2 - (ph === 0 ? 40 : ph === 1 ? -14 : 0)); } g.stroke(); });
  });
  layer(g, cam, 0.9, (g) => { floorG(g, GY, '#4a4652', '#1a1820'); FX.floorLines(g, GY, GY + 600, 'rgba(0,0,0,.18)', 0.08); FX.pool(g, CX, GY + 40, 620, 70, '#ffd59a', 0.18); });
  layer(g, cam, 1, (g) => { if (o.bed !== false) OBJ.hbed(g, CX + (o.bedX ?? 0), GY, 1.0, {}); rr(g, CX + (o.bedX ?? 0) + 320, GY - 150, 110, 150, 8); g.fillStyle = '#6a5a4a'; g.fill(); if (o.apples !== false) OBJ.apples(g, CX + (o.bedX ?? 0) + 375, GY - 150, 0.9, {}); });
  FX.dust(g, t, { count: 24, color: '#fff0dc', a: 0.25 });
  return { GY, CX, M };
}

// ---------- небо (прыжок с парашютом) ----------
function sky(g, t, cam, o = {}) {
  const M = mood('day'), GY = GROUND(), CX = E.W / 2;
  layer(g, cam, 0.1, (g) => { backdrop(g, ['#4a7ac8', '#8fb8e8', '#cfe2f4']); FX.sun(g, CX + 600, GY - 700, 60, '#fff6e0', '#ffe8b0', 4); });
  layer(g, cam, 0.3, (g) => { g.save(); g.translate(0, -((t * (o.fall ?? 160)) % 900)); FX.clouds(g, { y: GY - 200, h: 1400, a: 0.55, seed: 5 }); FX.clouds(g, { y: GY + 700, h: 1400, a: 0.5, seed: 8 }); g.restore(); });
  if (o.ground) layer(g, cam, 0.9, (g) => { floorG(g, GY, '#7aa860', '#3a5a2a'); for (let i = 0; i < 4; i++) { g.fillStyle = '#d8b860'; g.beginPath(); g.ellipse(CX - 300 + i * 160, GY + 10, 90, 50, 0, Math.PI, Math.PI * 2); g.fill(); } });
  return { GY, CX, M };
}

// ---------- холодное озеро в ноябре ----------
function lake(g, t, cam, o = {}) {
  const M = mood('storm'), GY = GROUND(), CX = E.W / 2;
  layer(g, cam, 0.12, (g) => { backdrop(g, ['#3a4460', '#6a7490', '#9aa2b4']); FX.clouds(g, { y: GY - 900, h: 400, a: 0.3, seed: 3 }); });
  layer(g, cam, 0.3, (g) => { for (let i = 0; i < 14; i++) FX.pine(g, CX - 1500 + i * 230, GY - 160, 0.8 + (i % 3) * 0.2, '#1e2434'); });
  layer(g, cam, 0.6, (g) => { g.fillStyle = linGrad(g, 0, GY - 160, 0, GY + 100, ['#4a5a78', '#1e2638']); g.fillRect(-E.W, GY - 160, E.W * 3, 300);
    g.strokeStyle = alpha('#cfe0ff', 0.25); g.lineWidth = 2; for (let i = 0; i < 18; i++) { const y = GY - 140 + i * 14, x = ((i * 397 + t * 30) % (E.W * 1.6)) - 200; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 120, y); g.stroke(); } });
  layer(g, cam, 1, (g) => { g.fillStyle = linGrad(g, 0, GY, 0, GY + 400, ['#6a6050', '#2a241e']); g.beginPath(); g.moveTo(CX - 200, GY + 400); g.lineTo(CX - 120, GY); g.lineTo(E.W * 2, GY); g.lineTo(E.W * 2, GY + 400); g.fill(); });
  FX.fog(g, GY - 150, 200, '#cfd8e8', 0.18);
  return { GY, CX, M };
}

// ---------- свадебный зал с колоннами ----------
function wedding(g, t, cam, o = {}) {
  const M = mood('interiorWarm'), GY = GROUND(), CX = E.W / 2;
  layer(g, cam, 0.5, (g) => { g.fillStyle = linGrad(g, 0, -E.H, 0, GY, ['#5a3a46', '#3a2630']); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    for (let i = 0; i < 12; i++) { const x = CX - 1200 + i * 220; circle(g, x, GY - 760 + Math.sin(i) * 20, 16, alpha('#ffe7b0', 0.9)); glow(g, x, GY - 760, 120, '#ffd28a', 0.2); }
    rr(g, CX - 300, GY - 640, 600, 120, 14); g.fillStyle = alpha('#f4f1ea', 0.9); g.fill(); fitText(g, o.sign || 'СОВЕТ ДА ЛЮБОВЬ', CX, GY - 580, 560, 70, { color: '#a83a4a' }); });
  layer(g, cam, 0.8, (g) => { for (const dx of [-760, -380, 380, 760]) { g.fillStyle = linGrad(g, CX + dx - 50, 0, CX + dx + 50, 0, ['#d8ccb8', '#f4ecdc', '#c8bca8']); g.fillRect(CX + dx - 50, GY - 900, 100, 900); g.fillStyle = '#e8dcc8'; g.fillRect(CX + dx - 70, GY - 920, 140, 40); g.fillRect(CX + dx - 70, GY - 30, 140, 30); } });
  layer(g, cam, 0.95, (g) => { floorG(g, GY, '#6a4a4a', '#2a1a1e'); FX.pool(g, CX, GY + 40, 700, 80, '#ffd28a', 0.25); });
  FX.dust(g, t, { count: 30, color: '#fff0dc', a: 0.3 });
  return { GY, CX, M };
}

// ---------- набережная реки ----------
function river(g, t, cam, o = {}) {
  const M = base(o, 'golden'), GY = GROUND(), CX = E.W / 2;
  layer(g, cam, 0.12, (g) => { backdrop(g, M.sky); FX.sun(g, CX + 300, GY - 330, 70, '#fff3dc', M.key, 6); });
  layer(g, cam, 0.3, (g) => { FX.skyline(g, { x: -E.W, y: GY - 260, w: E.W * 4, minH: 80, maxH: 300, minW: 120, maxW: 240, color: mix(M.sky[0], M.dark, 0.5), windowColor: alpha(M.practical, 0.6), lit: 0.25, seed: 44 }); });
  layer(g, cam, 0.55, (g) => { g.fillStyle = linGrad(g, 0, GY - 260, 0, GY - 40, [mix(M.sky[2] || M.sky[1], '#3a4a6a', 0.4), '#2a3048']); g.fillRect(-E.W, GY - 260, E.W * 3, 220); glow(g, CX + 300, GY - 200, 400, M.key, 0.25); g.strokeStyle = alpha('#ffe0b0', 0.4); g.lineWidth = 3; for (let i = 0; i < 12; i++) { const y = GY - 240 + i * 16, x = CX + 300 + Math.sin(t + i) * 30; g.beginPath(); g.moveTo(x - 60 + i * 4, y); g.lineTo(x + 60 - i * 4, y); g.stroke(); } });
  layer(g, cam, 1, (g) => { floorG(g, GY - 40, '#7a6a5a', '#2a221c'); for (let x = -E.W; x < E.W * 3; x += 120) seg(g, [[x, GY - 40], [x, GY - 150]], 8, '#2a2230'); seg(g, [[-E.W, GY - 150], [E.W * 3, GY - 150]], 8, '#2a2230'); if (o.bench !== false) OBJ.bench(g, CX, GY, 1, {}); });
  FX.dust(g, t, { count: 24, color: '#fff0cc', a: 0.28 });
  return { GY, CX, M };
}

// ---------- прощание: серое поле, берёзы, дождь ----------
function farewell(g, t, cam, o = {}) {
  const M = mood('storm'), GY = GROUND(), CX = E.W / 2;
  layer(g, cam, 0.12, (g) => { backdrop(g, ['#4a5068', '#7a8094', '#a8acb8']); FX.clouds(g, { y: GY - 900, h: 500, a: 0.35, seed: 4 }); });
  layer(g, cam, 0.4, (g) => { FX.hills(g, { y: GY - 100, amp: 60, color: '#5a6a5a', seed: 2 }); for (let i = 0; i < 7; i++) { const x = CX - 1100 + i * 380; seg(g, [[x, GY - 60], [x, GY - 560]], 14, '#e8e4dc'); for (let k = 0; k < 5; k++) seg(g, [[x - 7, GY - 120 - k * 90], [x + 7, GY - 120 - k * 90]], 4, '#2a2a30'); g.fillStyle = alpha('#6a8a5a', 0.7); g.beginPath(); g.ellipse(x, GY - 560, 110, 150, 0, 0, 7); g.fill(); } });
  layer(g, cam, 1, (g) => { floorG(g, GY, '#5a6a4e', '#2a3424'); });
  if (o.rain !== false) FX.rain(g, t, { count: 140, a: 0.25 });
  FX.fog(g, GY - 200, 300, '#c8ccd8', 0.2);
  return { GY, CX, M };
}

// ---------- стройка с краном ----------
function site(g, t, cam, o = {}) {
  const M = mood('day'), GY = GROUND(), CX = E.W / 2;
  layer(g, cam, 0.12, (g) => backdrop(g, M.sky));
  layer(g, cam, 0.35, (g) => { FX.skyline(g, { x: -E.W, y: GY - 180, w: E.W * 4, minH: 200, maxH: 520, minW: 120, maxW: 240, color: '#8a90a8', windowColor: alpha('#cfd8ea', 0.6), lit: 0.2, seed: 61 }); OBJ.crane(g, CX - 200, GY - 40, 1, { hook: o.hook ?? 700, hookX: o.hookX ?? 700 }); });
  layer(g, cam, 0.7, (g) => { g.fillStyle = '#9a9488'; g.fillRect(CX - 1300, GY - 240, 900, 240); for (let i = 0; i < 9; i++) { g.fillStyle = '#c8c0b0'; g.fillRect(CX - 1290 + i * 100, GY - 240, 6, 240); } });
  layer(g, cam, 1, (g) => { floorG(g, GY, '#a8a090', '#4a463e'); g.fillStyle = '#d8d0bc'; g.fillRect(-E.W, GY - 10, E.W * 3, 40); });
  FX.dust(g, t, { count: 30, color: '#ffffff', a: 0.25 });
  return { GY, CX, M };
}

// ---------- город будущего ----------
function future(g, t, cam, o = {}) {
  const M = base(o, 'dusk'), GY = GROUND(), CX = E.W / 2;
  layer(g, cam, 0.12, (g) => { backdrop(g, M.sky); FX.sun(g, CX - 500, GY - 450, 60, '#fff3dc', M.key, 5); });
  layer(g, cam, 0.3, (g) => { const r = rng(9); for (let i = 0; i < 26; i++) { const x = -E.W + i * 170, h = 400 + r() * 900, w = 90 + r() * 80; rr(g, x, GY - h, w, h, w * 0.3); g.fillStyle = mix(M.sky[0], '#0e1020', 0.5); g.fill(); for (let k = 0; k < h / 60; k++) { g.fillStyle = alpha('#7fe8ff', r() < 0.4 ? 0.5 : 0.08); g.fillRect(x + 12, GY - h + 30 + k * 60, w - 24, 8); } } });
  layer(g, cam, 0.6, (g) => { for (let i = 0; i < 6; i++) { const x = ((t * (60 + i * 30) + i * 500) % (E.W * 2.4)) - E.W * 0.6; OBJ.hovercar(g, x, GY - 300 - (i % 3) * 140, 0.6, { flip: i % 2, color: ['#e8ecf2', '#ffd47e', '#ff6f61'][i % 3] }); } });
  layer(g, cam, 1, (g) => { floorG(g, GY, '#3a3a52', '#10101e'); g.fillStyle = alpha('#7fe8ff', 0.5); g.fillRect(-E.W, GY + 60, E.W * 3, 4); });
  FX.dust(g, t, { count: 20, color: '#dff8ff', a: 0.2 });
  return { GY, CX, M };
}

// ---------- Марс: поселение под куполом (o.inside — внутри у окна) ----------
function mars(g, t, cam, o = {}) {
  const M = mood('dusk'), GY = GROUND(), CX = E.W / 2, night = ease0(o.night);
  const skyC = [mix('#c86a3a', '#1a1028', night), mix('#e8a070', '#3a2040', night), mix('#f0c090', '#6a3a50', night)];
  const outside = (g) => { backdrop(g, skyC); FX.sun(g, CX + 500, GY - 600 + night * 500, 30, '#fff0e0', '#ffc8a0', 3); if (night > 0.3) FX.stars(g, t, { count: 100, area: [-E.W, -E.H, E.W * 3, E.H] });
    FX.hills(g, { y: GY - 120, amp: 140, color: mix('#a8502a', '#3a1a20', night), seed: 7 }); FX.hills(g, { y: GY - 40, amp: 80, color: mix('#8a3a20', '#2a1018', night), seed: 3 });
    for (const [dx, r] of [[-700, 260], [-260, 180], [900, 320]]) { g.fillStyle = alpha('#dff4ff', 0.25); g.beginPath(); g.arc(CX + dx, GY - 40, r, Math.PI, 0); g.fill(); g.strokeStyle = alpha('#ffffff', 0.5); g.lineWidth = 3; g.stroke(); for (let k = 1; k < 4; k++) { g.beginPath(); g.ellipse(CX + dx, GY - 40, r, r * k / 4, 0, Math.PI, 0); g.stroke(); } glow(g, CX + dx, GY - 100, r, '#ffd28a', 0.2 + night * 0.2); } };
  if (!o.inside) { layer(g, cam, 0.2, outside); layer(g, cam, 1, (g) => floorG(g, GY, mix('#b0603a', '#3a1a20', night), mix('#5a2a1a', '#100808', night))); }
  else {
    layer(g, cam, 0.6, (g) => { g.save(); g.beginPath(); g.roundRect(CX - 900, GY - 720, 1800, 560, 120); g.clip(); g.translate(0, -200); outside(g); g.restore(); g.save(); g.beginPath(); g.rect(-E.W, -E.H, E.W * 3, E.H * 3); g.roundRect(CX - 900, GY - 720, 1800, 560, 120); g.fillStyle = linGrad(g, 0, -E.H, 0, GY, ['#e8e4ec', '#b8b4c4']); g.fill('evenodd'); g.restore(); g.strokeStyle = '#8a8698'; g.lineWidth = 16; rr(g, CX - 900, GY - 720, 1800, 560, 120); g.stroke(); for (const dx of [-300, 300]) seg(g, [[CX + dx, GY - 720], [CX + dx, GY - 160]], 12, '#8a8698'); });
    layer(g, cam, 1, (g) => floorG(g, GY, '#d8d4e0', '#6a6878'));
  }
  FX.dust(g, t, { count: 26, color: '#ffd8b8', a: 0.25 });
  return { GY, CX, M };
}
function ease0(v) { return typeof v === 'number' ? v : v ? 1 : 0; }

// ---------- станция у Юпитера: класс с огромным окном ----------
function jupiter(g, t, cam, o = {}) {
  const M = mood('night'), GY = GROUND(), CX = E.W / 2;
  layer(g, cam, 0.15, (g) => { backdrop(g, ['#02030a', '#080a1a']); FX.stars(g, t, { count: 180, area: [-E.W, -E.H, E.W * 3, E.H * 3] }); });
  layer(g, cam, 0.6, (g) => { const jx = CX + 300, jy = GY - 440, r = 300; g.save(); g.beginPath(); g.arc(jx, jy, r, 0, 7); g.clip();
    const bands = ['#e8d2b0', '#c89a6a', '#f0dcc0', '#b07a52', '#e4c8a0', '#a8683e', '#ecd6b4', '#c08a5a']; bands.forEach((c, i) => { g.fillStyle = c; g.fillRect(jx - r, jy - r + i * (2 * r / bands.length), 2 * r, 2 * r / bands.length + 2); });
    g.fillStyle = '#c0583a'; g.beginPath(); g.ellipse(jx + 110, jy + 110, 64, 32, 0, 0, 7); g.fill();
    g.fillStyle = radGrad(g, jx - 120, jy - 120, 60, r * 1.3, ['rgba(255,255,255,0)', 'rgba(0,0,10,.6)']); g.fillRect(jx - r, jy - r, 2 * r, 2 * r); g.restore(); glow(g, jx, jy, r * 1.2, '#ffd8a8', 0.12); 
    g.save(); g.beginPath(); g.rect(-E.W, -E.H, E.W * 3, E.H * 3); g.roundRect(CX - 860, GY - 740, 1720, 600, 60); g.fillStyle = linGrad(g, 0, -E.H, 0, GY, ['#3a3e52', '#22263a']); g.fill('evenodd'); g.restore(); g.strokeStyle = '#5a5e74'; g.lineWidth = 14; rr(g, CX - 860, GY - 740, 1720, 600, 60); g.stroke(); for (let i = 0; i < 6; i++) { circle(g, CX - 800 + i * 320, GY - 100, 6, ['#5fd39a', '#7fe8ff', '#ffd47e'][i % 3]); } });
  layer(g, cam, 1, (g) => { floorG(g, GY, '#2e3246', '#0e1020'); FX.floorLines(g, GY, GY + 600, 'rgba(127,232,255,.08)', 0.08); });
  FX.dust(g, t, { count: 20, color: '#dfe8ff', a: 0.18 });
  return { GY, CX, M };
}

// ---------- библиотека / класс (рассказы детям) ----------
function library(g, t, cam, o = {}) {
  const M = mood('interiorWarm'), GY = GROUND(), CX = E.W / 2;
  layer(g, cam, 0.55, (g) => { g.fillStyle = linGrad(g, 0, -E.H, 0, GY, ['#4f3a40', '#3a2a2e']); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    const r = rng(3); for (let sx of [-1, 1]) for (let row = 0; row < 5; row++) { const x0 = CX + sx * 620 - 260; g.fillStyle = '#2a1c18'; g.fillRect(x0, GY - 140 - row * 130, 520, 12); for (let b = 0; b < 16; b++) { g.fillStyle = ['#a8503a', '#3a6ea5', '#c8a03a', '#5a8a4a', '#8a5ad6', '#d8ccb8'][Math.floor(r() * 6)]; g.fillRect(x0 + 6 + b * 32, GY - 140 - row * 130 - 90 - r() * 20, 26, 90 + r() * 20); } } });
  layer(g, cam, 0.9, (g) => { floorG(g, GY, '#5a4038', '#21171c'); FX.pool(g, CX, GY + 40, 600, 70, '#ffd28a', 0.25); });
  FX.dust(g, t, { count: 30, color: '#fff0dc', a: 0.3 });
  return { GY, CX, M };
}

// ---------- балкон ночью (папа уходит постоять) ----------
function balcony(g, t, cam, o = {}) {
  const M = mood('night'), GY = GROUND(), CX = E.W / 2;
  layer(g, cam, 0.12, (g) => { backdrop(g, M.sky); FX.stars(g, t, { count: 90, area: [-E.W, -E.H, E.W * 3, E.H * 0.9] }); FX.moon(g, CX + 520, GY - 640, 34); });
  layer(g, cam, 0.35, (g) => FX.skyline(g, { x: -E.W, y: GY - 60, w: E.W * 4, minH: 150, maxH: 520, minW: 100, maxW: 240, color: '#141834', windowColor: alpha(M.practical, 0.85), lit: 0.35, seed: 52 }));
  layer(g, cam, 1, (g) => { g.fillStyle = '#2a2a3a'; g.fillRect(-E.W, GY, E.W * 3, E.H); for (let x = -E.W; x < E.W * 3; x += 60) seg(g, [[x, GY - 10], [x, GY - 170]], 6, '#3a3a50'); seg(g, [[-E.W, GY - 170], [E.W * 3, GY - 170]], 12, '#4a4a62'); });
  return { GY, CX, M };
}

Object.assign(SETS, { crossing, kiosk, ward, sky, lake, wedding, river, farewell, site, future, mars, jupiter, library, balcony });
