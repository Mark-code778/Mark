// sets/mind_sets.js — локации ролика «Что если ты можешь читать мысли».
import { E, V, mood, layer, backdrop, rr, seg, circle, ring, poly, linGrad, radGrad, glow, alpha, shade, mix, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { SETS, GROUND } from './sets.js';
import { NY } from '../lib/ny.js';

const floorG = (g, GY, c1, c2) => { g.fillStyle = linGrad(g, 0, GY, 0, GY + 500, [c1, c2]); g.fillRect(-E.W, GY, E.W * 3, E.H * 2); };

// ---------- торговый центр: атриум, витрины, эскалатор; o.dark 0..1 — гаснет свет ----------
export function mall(g, t, cam, o = {}) {
  const M = mood('interiorCool'), GY = GROUND(), CX = E.W / 2, dk = o.dark ?? 0;
  layer(g, cam, 0.5, (g) => {
    g.fillStyle = linGrad(g, 0, -E.H, 0, GY, [mix('#3a4258', '#0a0c16', dk), mix('#2a3044', '#080a12', dk)]); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    for (let fl = 0; fl < 3; fl++) { const y = GY - 260 - fl * 300; g.fillStyle = mix('#5a6078', '#151824', dk); g.fillRect(-E.W, y, E.W * 3, 22); seg(g, [[-E.W, y - 50], [E.W * 2, y - 50]], 3, alpha('#c9d2e6', 0.5 - dk * 0.3));
      const off = fl < Math.floor(dk * 3.2) ? 1 : 0;
      for (let i = -6; i < 10; i++) { const x = CX - 1200 + i * 260; rr(g, x, y + 30, 210, 200, 6); g.fillStyle = off ? '#121520' : ['#ffd88a', '#a8e0ff', '#ffb0c8', '#c8ffb0'][(i + 6 + fl) % 4]; g.fill(); if (!off) glow(g, x + 105, y + 130, 160, '#ffe7b0', 0.12); } }
    seg(g, [[CX + 200, GY], [CX + 700, GY - 560]], 30, mix('#6a7088', '#1a1e2a', dk));
  });
  layer(g, cam, 0.9, (g) => { floorG(g, GY, mix('#8a90a8', '#262a38', dk), mix('#3a3e50', '#0c0e16', dk)); FX.floorLines(g, GY, GY + 600, 'rgba(0,0,0,.15)', 0.08);
    if (o.fountain !== false) { const fx = CX + (o.fountainX ?? -500); g.fillStyle = mix('#c9d2e6', '#303648', dk); g.beginPath(); g.ellipse(fx, GY + 20, 170, 30, 0, 0, 7); g.fill(); g.fillStyle = mix('#7fc8ff', '#203048', dk); g.beginPath(); g.ellipse(fx, GY + 14, 150, 22, 0, 0, 7); g.fill(); if (dk < 0.8) for (let i = 0; i < 5; i++) seg(g, [[fx, GY], [fx + (i - 2) * 30, GY - 90 + Math.sin(t * 3 + i) * 6]], 3, alpha('#cfefff', 0.6)); } });
  if (o.door) layer(g, cam, 1, (g) => { const dx = CX + o.door; g.fillStyle = '#3a3f52'; g.fillRect(dx - 70, GY - 250, 140, 250); g.strokeStyle = '#1a1d28'; g.lineWidth = 6; g.strokeRect(dx - 70, GY - 250, 140, 250); circle(g, dx + 45, GY - 125, 6, '#c9cdd4'); rr(g, dx - 50, GY - 230, 100, 40, 4); g.fillStyle = '#d63a2a'; g.fill(); });
  if (dk > 0.5) veilDark(g, (dk - 0.5) * 0.6);
  return { GY, CX, M };
}
const veilDark = (g, a) => { g.save(); g.fillStyle = `rgba(5,6,12,${a})`; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.restore(); };

// ---------- вагон метро (изнутри) ----------
export function metro(g, t, cam, o = {}) {
  const M = mood('interiorCool'), GY = GROUND(), CX = E.W / 2, sp = o.speed ?? 1;
  layer(g, cam, 0.3, (g) => { g.fillStyle = '#0c0e16'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); for (let i = 0; i < 14; i++) { const x = ((i * 300 - t * 1400 * sp) % (E.W * 2) + E.W * 2) % (E.W * 2) - E.W / 2; glow(g, x, GY - 420, 60, '#ffd88a', 0.25); } });
  layer(g, cam, 0.85, (g) => {
    g.fillStyle = '#c9cfd8'; g.fillRect(-E.W, -E.H, E.W * 3, GY - 520 + E.H); g.fillRect(-E.W, GY - 250, E.W * 3, 260);
    for (let i = -4; i < 8; i++) { const x = CX - 1100 + i * 420; g.fillStyle = '#9aa2b0'; g.fillRect(x, GY - 520, 30, 270); }
    g.fillStyle = '#e8ecf2'; g.fillRect(-E.W, GY - 700, E.W * 3, 40); for (let i = -6; i < 12; i++) { glow(g, CX - 1200 + i * 220, GY - 690, 120, '#f4f8ff', 0.25); }
    seg(g, [[-E.W, GY - 560], [E.W * 2, GY - 560]], 6, '#8a929e'); for (let i = -8; i < 14; i++) { const x = CX - 1300 + i * 160; seg(g, [[x, GY - 560], [x, GY - 520]], 3, '#8a929e'); ring(g, x, GY - 505, 14, 4, '#e8c86a'); }
    rr(g, CX - 900, GY - 170, 1800, 60, 12); g.fillStyle = '#4a6aa0'; g.fill();
  });
  layer(g, cam, 0.9, (g) => { floorG(g, GY, '#6a707c', '#2a2e36'); });
  return { GY, CX, M };
}
// ---------- станция метро: колонны, скамейка ----------
export function station(g, t, cam, o = {}) {
  const M = mood('interiorWarm'), GY = GROUND(), CX = E.W / 2;
  layer(g, cam, 0.5, (g) => { g.fillStyle = linGrad(g, 0, -E.H, 0, GY, ['#4a3a34', '#2a201e']); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    for (let i = -3; i < 6; i++) { const x = CX - 900 + i * 520; g.fillStyle = '#d8c8a8'; g.fillRect(x - 60, GY - 800, 120, 800); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(x + 20, GY - 800, 40, 800); glow(g, x, GY - 700, 260, '#ffe2a8', 0.25); }
    g.fillStyle = '#3a2a22'; g.fillRect(-E.W, GY - 300, E.W * 3, 40); });
  layer(g, cam, 0.9, (g) => { floorG(g, GY, '#a8988a', '#3a302a'); FX.floorLines(g, GY, GY + 600, 'rgba(0,0,0,.18)', 0.08); });
  layer(g, cam, 1, (g) => { const bx = CX + (o.benchX ?? 0); rr(g, bx - 200, GY - 70, 400, 18, 6); g.fillStyle = '#6a4a32'; g.fill(); rr(g, bx - 200, GY - 150, 400, 16, 6); g.fill(); for (const dx of [-170, 170]) seg(g, [[bx + dx, GY - 70], [bx + dx, GY]], 8, '#3a3a44'); });
  FX.dust(g, t, { count: 24, color: '#ffe2bd', a: 0.25 });
  return { GY, CX, M };
}
// ---------- кафе ----------
export function cafe2(g, t, cam, o = {}) {
  const M = mood('interiorWarm'), GY = GROUND(), CX = E.W / 2;
  layer(g, cam, 0.55, (g) => { g.fillStyle = linGrad(g, 0, -E.H, 0, GY, ['#5a3e34', '#3a2822']); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    FX.windowFrame(g, { x: CX - 900, y: GY - 640, w: 600, h: 380, cols: 3, rows: 1, frame: '#2a1c18', bar: 10 }, (g, x, y, w, h) => { g.fillStyle = linGrad(g, 0, y, 0, y + h, mood('dusk').sky); g.fillRect(x, y, w, h); FX.skyline(g, { x, y: y + h + 2, w, minH: 40, maxH: 200, color: '#2a2440', windowColor: '#ffcf8a', lit: 0.3, seed: 4 }); });
    rr(g, CX + 300, GY - 600, 600, 200, 10); g.fillStyle = '#2a1c18'; g.fill(); for (let i = 0; i < 4; i++) { g.fillStyle = '#f4efe6'; g.fillRect(CX + 330 + i * 140, GY - 570, 110, 6); g.fillRect(CX + 330 + i * 140, GY - 540, 80, 6); }
    FX.counter(g, { x: CX + 280, y: GY, w: 640, h: 140, color: '#4a3028', top: '#6a4a3a', doors: 4 });
    for (const lx of [CX - 400, CX + 100]) { seg(g, [[lx, -300], [lx, GY - 760]], 3, '#14141c'); circle(g, lx, GY - 750, 16, '#ffe7b0'); glow(g, lx, GY - 740, 280, '#ffd59a', 0.4); } });
  layer(g, cam, 0.9, (g) => { floorG(g, GY, '#6a4a36', '#2a1a12'); FX.pool(g, CX - 150, GY + 40, 520, 60, '#ffd59a', 0.2); });
  if (o.table !== false) layer(g, cam, 1, (g) => { const tx = CX + (o.tableX ?? 0); rr(g, tx - 150, GY - 120, 300, 14, 6); g.fillStyle = '#3a2620'; g.fill(); seg(g, [[tx, GY - 110], [tx, GY]], 10, '#2a1a14'); seg(g, [[tx - 60, GY - 4], [tx + 60, GY - 4]], 8, '#2a1a14'); });
  FX.dust(g, t, { count: 28, color: '#ffe2bd', a: 0.3 });
  return { GY, CX, M };
}
// ---------- офис ----------
export function office(g, t, cam, o = {}) {
  const M = mood('interiorCool'), GY = GROUND(), CX = E.W / 2;
  layer(g, cam, 0.55, (g) => { g.fillStyle = linGrad(g, 0, -E.H, 0, GY, ['#3e4a5e', '#2a3242']); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    for (let i = 0; i < 4; i++) { seg(g, [[CX - 900 + i * 600, -300], [CX - 900 + i * 600, GY - 800]], 3, '#14141c'); rr(g, CX - 960 + i * 600, GY - 800, 120, 16, 4); g.fillStyle = '#eef4ff'; g.fill(); glow(g, CX - 900 + i * 600, GY - 780, 240, '#dfe8ff', 0.3); }
    FX.windowFrame(g, { x: CX + 300, y: GY - 640, w: 560, h: 360, cols: 4, rows: 1, frame: '#1a2230', bar: 8, blinds: 30 }, (g, x, y, w, h) => { g.fillStyle = linGrad(g, 0, y, 0, y + h, mood('day').sky); g.fillRect(x, y, w, h); }); });
  layer(g, cam, 0.9, (g) => { floorG(g, GY, '#5a6274', '#20242e'); for (const dx of [-600, -150]) { rr(g, CX + dx - 160, GY - 110, 320, 14, 4); g.fillStyle = '#d8dce4'; g.fill(); seg(g, [[CX + dx - 140, GY - 96], [CX + dx - 140, GY]], 6, '#3a3e48'); seg(g, [[CX + dx + 140, GY - 96], [CX + dx + 140, GY]], 6, '#3a3e48'); rr(g, CX + dx - 60, GY - 210, 120, 80, 4); g.fillStyle = '#14141c'; g.fill(); g.fillStyle = '#7fd0ff'; g.fillRect(CX + dx - 54, GY - 204, 108, 66); } });
  FX.dust(g, t, { count: 20, color: '#e8f0ff', a: 0.2 });
  return { GY, CX, M };
}
// ---------- деревенская изба: печь, стол, окно ----------
export function izba(g, t, cam, o = {}) {
  const M = mood('interiorWarm'), GY = GROUND(), CX = E.W / 2;
  layer(g, cam, 0.55, (g) => { g.fillStyle = '#6a4a32'; g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H); for (let y = GY - 40; y > -E.H; y -= 46) { seg(g, [[-E.W, y], [E.W * 2, y]], 4, '#4a3020'); }
    const px = CX + (o.stoveX ?? 520); rr(g, px - 170, GY - 420, 340, 420, 10); g.fillStyle = '#efe8dc'; g.fill(); rr(g, px - 90, GY - 190, 180, 120, 60); g.fillStyle = '#2a1a12'; g.fill(); glow(g, px, GY - 120, 220, '#ff9a4a', 0.55); for (let i = 0; i < 4; i++) circle(g, px - 40 + i * 26, GY - 110 + Math.sin(t * 5 + i) * 6, 10, ['#ffb04a', '#ff7a2a', '#ffd06a', '#ff8a3a'][i]); g.fillStyle = '#d8cfc0'; g.fillRect(px - 60, GY - 700, 120, 290);
    FX.windowFrame(g, { x: CX - 700, y: GY - 560, w: 300, h: 260, cols: 2, rows: 2, frame: '#3a2418', bar: 10 }, (g, x, y, w, h) => { g.fillStyle = linGrad(g, 0, y, 0, y + h, mood(o.night ? 'night' : 'golden').sky); g.fillRect(x, y, w, h); FX.snow(g, t, { count: 20, area: [x, y, w, h] }); });
    if (o.radio) NY.radio(g, CX - 200, GY - 300, 1.2, { on: true, t }); });
  layer(g, cam, 0.9, (g) => { floorG(g, GY, '#8a6a4a', '#3a2418'); FX.pool(g, CX + 400, GY + 40, 420, 60, '#ffb070', 0.25); });
  if (o.table !== false) layer(g, cam, 1, (g) => NY.table(g, CX + (o.tableX ?? -150), GY, 1.0, { w: 380, cloth: '#f2e8d6' }));
  FX.dust(g, t, { count: 30, color: '#ffe2bd', a: 0.3 });
  return { GY, CX, M };
}
// ---------- концерт: сцена, лучи, толпа ----------
export function concert(g, t, cam, o = {}) {
  const M = mood('night'), GY = GROUND(), CX = E.W / 2, on = o.lights ?? 1;
  layer(g, cam, 0.3, (g) => { backdrop(g, ['#05040c', '#120a24', '#1a0e2a']);
    rr(g, CX - 700, GY - 520, 1400, 300, 10); g.fillStyle = '#0a0812'; g.fill();
    for (let i = 0; i < 7; i++) { const a = Math.PI / 2 + Math.sin(t * (0.6 + i * 0.13) + i) * 0.5; FX.lightCone(g, CX - 600 + i * 200, GY - 900, { angle: a, spread: 0.18, len: 1300, color: ['#ff4fa3', '#5ff2e8', '#ffd47e', '#9a7cff'][i % 4], a: 0.22 * on }); }
    for (let i = 0; i < 4; i++) { const x = CX - 300 + i * 200; seg(g, [[x, GY - 220], [x, GY - 330]], 16, '#0a0812'); circle(g, x, GY - 350, 18, '#0a0812'); }
    if (on > 0.5) glow(g, CX, GY - 300, 700, '#ff8ad0', 0.15); });
  layer(g, cam, 1, (g) => { g.fillStyle = '#05040a'; g.fillRect(-E.W, GY - 40, E.W * 3, E.H * 2); });
  return { GY, CX, M };
}
// ---------- лифт ----------
export function lift(g, t, cam, o = {}) {
  const M = mood('interiorCool'), GY = GROUND(), CX = E.W / 2;
  layer(g, cam, 0.7, (g) => { g.fillStyle = '#1a1c24'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); rr(g, CX - 560, GY - 760, 1120, 760, 10); g.fillStyle = linGrad(g, 0, GY - 760, 0, GY, ['#9aa2b0', '#6a7280']); g.fill(); for (let i = 0; i < 6; i++) seg(g, [[CX - 540 + i * 216, GY - 740], [CX - 540 + i * 216, GY - 20]], 2, 'rgba(255,255,255,.18)'); rr(g, CX - 200, GY - 750, 400, 20, 6); g.fillStyle = '#f4f8ff'; g.fill(); glow(g, CX, GY - 730, 400, '#f4f8ff', 0.35);
    rr(g, CX + 420, GY - 460, 70, 150, 8); g.fillStyle = '#c9ced8'; g.fill(); for (let i = 0; i < 4; i++) circle(g, CX + 455, GY - 430 + i * 32, 9, '#3a3e48'); });
  layer(g, cam, 0.9, (g) => floorG(g, GY, '#4a4e58', '#1e2026'));
  return { GY, CX, M };
}

Object.assign(SETS, { mall, metro, station, cafe2, office, izba, concert, lift });
