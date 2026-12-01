// lib/imm.js — «Что если ты бессмертный»: предметы (OBJ) и инфографика (BP).
// Предмет: fn(g, x, y, s, o), (x, y) — низ-центр. Все надписи — через fitText (не выходят за рамки).
import { E, S, clamp, lerp, ease, prog, key, alpha, shade, mix, seg, circle, ring, rr, poly, linGrad, radGrad, glow, text, FONTS, rng } from '/engine/core.js';
import * as UI from '/engine/ui2d.js';
import { OBJ, fitText } from './objs.js';
import { BP } from './bp.js';

const C = () => S().ui.blueprint, GOLD = () => S().ui.gold, RED = () => S().ui.accent, CREAM = () => S().ui.cream;
const fade = (t, a, d = 0.4) => ease.out(prog(t, a, a + d));
function tag(g, str, x, y, w, h, color, a = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; rr(g, x - w / 2, y - h / 2, w, h, 12); g.strokeStyle = alpha(color, 0.8); g.lineWidth = 2.5; g.stroke(); g.fillStyle = 'rgba(8,14,30,.6)'; g.fill(); fitText(g, str, x, y, w - 20, h - 12, { color }); g.restore(); }
const PICK = '#e8a23a';

export const IMM = {
  // медиатор (треугольник со скруглением), o.cord — шнурок
  pick(g, x, y, s, o) {
    g.save(); g.translate(x, y); g.rotate(o.rot || 0); const c = o.color || PICK;
    if (o.cord) { g.strokeStyle = '#2a2230'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(-4 * s, -44 * s); g.quadraticCurveTo(-40 * s, -120 * s, 0, -150 * s); g.quadraticCurveTo(40 * s, -120 * s, 4 * s, -44 * s); g.stroke(); }
    g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-30 * s, -20 * s, -24 * s, -38 * s); g.quadraticCurveTo(0, -52 * s, 24 * s, -38 * s); g.quadraticCurveTo(30 * s, -20 * s, 0, 0); g.fill();
    g.fillStyle = alpha('#ffffff', 0.3); g.beginPath(); g.ellipse(-8 * s, -32 * s, 8 * s, 4 * s, -0.4, 0, 7); g.fill();
    g.strokeStyle = shade(c, -0.35); g.lineWidth = 1.5 * s; g.beginPath(); g.moveTo(-6 * s, -22 * s); g.lineTo(8 * s, -26 * s); g.stroke();
    if (o.glow) glow(g, 0, -24 * s, 70 * s, '#ffd47e', o.glow);
    g.restore();
  },
  // акустическая гитара; o.rot
  guitar(g, x, y, s, o) {
    g.save(); g.translate(x, y); g.rotate(o.rot || 0); const c = o.color || '#c47a3a';
    g.fillStyle = shade(c, -0.1); g.beginPath(); g.ellipse(0, -40 * s, 46 * s, 40 * s, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, -100 * s, 34 * s, 32 * s, 0, 0, 7); g.fill();
    circle(g, 0, -70 * s, 12 * s, '#1a1218');
    rr(g, -7 * s, -230 * s, 14 * s, 140 * s, 3 * s); g.fillStyle = '#3a2418'; g.fill(); rr(g, -11 * s, -262 * s, 22 * s, 34 * s, 5 * s); g.fill();
    g.strokeStyle = alpha('#fff3dc', 0.6); g.lineWidth = 1; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 2.4 * s, -228 * s); g.lineTo(i * 2.4 * s, -30 * s); g.stroke(); }
    rr(g, -16 * s, -36 * s, 32 * s, 6 * s, 2 * s); g.fillStyle = '#1a1218'; g.fill();
    g.restore();
  },
  // шаурма в лаваше
  shawarma(g, x, y, s, o) {
    g.save(); g.translate(x, y); g.rotate(o.rot || 0);
    rr(g, -16 * s, -70 * s, 32 * s, 70 * s, 14 * s); g.fillStyle = '#e9cf98'; g.fill();
    g.fillStyle = '#f4f1ea'; rr(g, -17 * s, -36 * s, 34 * s, 36 * s, 6 * s); g.fill();      // бумажка
    circle(g, -6 * s, -72 * s, 7 * s, '#7fbf5a'); circle(g, 5 * s, -74 * s, 6 * s, '#d9534f'); circle(g, 0, -68 * s, 6 * s, '#a0643a');
    g.restore();
  },
  // пакет яблок
  apples(g, x, y, s, o) {
    g.save(); g.translate(x, y);
    for (const [dx, dy, c] of [[-22, -70, '#d9534f'], [0, -80, '#8bc34a'], [22, -70, '#d9534f'], [-10, -92, '#e8b04a'], [12, -94, '#d9534f']]) { circle(g, dx * s, dy * s, 14 * s, c); seg(g, [[dx * s, (dy - 13) * s], [(dx + 3) * s, (dy - 20) * s]], 2 * s, '#4a3020'); }
    poly(g, [[-40 * s, -64 * s], [40 * s, -64 * s], [34 * s, 0], [-34 * s, 0]], '#cfc4ad'); g.strokeStyle = alpha('#8a7a60', 0.6); g.lineWidth = 2 * s; g.beginPath(); g.moveTo(-30 * s, -40 * s); g.lineTo(30 * s, -40 * s); g.stroke();
    g.restore();
  },
  // больничная койка с одеялом; фигура лежит сверху (lie)
  hbed(g, x, y, s, o) {
    g.save(); g.translate(x, y); const w = 520 * s;
    g.fillStyle = '#c9ced8'; g.fillRect(-w / 2, -70 * s, 10 * s, 70 * s); g.fillRect(w / 2 - 10 * s, -70 * s, 10 * s, 70 * s);
    seg(g, [[-w / 2 - 10 * s, -150 * s], [-w / 2 - 10 * s, 0]], 10 * s, '#b0b6c2'); seg(g, [[-w / 2 - 10 * s, -150 * s], [-w / 2 + 30 * s, -150 * s]], 10 * s, '#b0b6c2');
    rr(g, -w / 2, -96 * s, w, 34 * s, 8 * s); g.fillStyle = '#e8ecf2'; g.fill();
    rr(g, -w / 2 + 6 * s, -118 * s, 90 * s, 30 * s, 12 * s); g.fillStyle = '#f6f7fa'; g.fill();
    g.restore();
  },
  // одеяло поверх лежащего (front)
  blanket(g, x, y, s, o) { g.save(); g.translate(x, y); rr(g, -(o.w || 380) / 2 * s, -110 * s, (o.w || 380) * s, 50 * s, 18 * s); g.fillStyle = o.color || '#8fb0d8'; g.fill(); g.strokeStyle = alpha('#ffffff', 0.25); g.lineWidth = 3 * s; g.beginPath(); g.moveTo(-150 * s, -96 * s); g.lineTo(150 * s, -96 * s); g.stroke(); g.restore(); },
  // рентген-снимок (кости целые / сломанные)
  xray(g, x, y, s, o) {
    g.save(); g.translate(x, y); const w = 220 * s, h = 280 * s;
    rr(g, -w / 2, -h, w, h, 8 * s); g.fillStyle = '#0d1420'; g.fill(); g.strokeStyle = '#3a4a66'; g.lineWidth = 4 * s; g.stroke();
    glow(g, 0, -h / 2, w * 0.7, '#9fd0ff', 0.15);
    const bone = '#d8ecff'; seg(g, [[-30 * s, -h + 30 * s], [-20 * s, -30 * s]], 14 * s, bone); seg(g, [[30 * s, -h + 30 * s], [24 * s, -30 * s]], 12 * s, bone);
    for (let i = 0; i < 5; i++) seg(g, [[-80 * s, -h + 50 * s + i * 36 * s], [80 * s, -h + 60 * s + i * 36 * s]], 5 * s, alpha(bone, 0.6));
    if (o.broken) { g.strokeStyle = RED(); g.lineWidth = 5 * s; g.beginPath(); g.moveTo(-40 * s, -h * 0.55); g.lineTo(-22 * s, -h * 0.5); g.lineTo(-34 * s, -h * 0.45); g.lineTo(-12 * s, -h * 0.4); g.stroke(); glow(g, -24 * s, -h * 0.48, 60 * s, RED(), 0.35); }
    if (o.label) fitText(g, o.label, 0, -h - 26 * s, w, 34 * s, { color: o.broken ? RED() : '#7fe8a0' });
    g.restore();
  },
  // парашют (купол) — (x,y) низ строп
  parachute(g, x, y, s, o) {
    g.save(); g.translate(x, y); const k = o.open ?? 1; if (k <= 0.02) { g.restore(); return; }
    const w = 300 * s * k, top = -360 * s;
    const cols = ['#ff6f61', '#fff1dc', '#ff6f61', '#fff1dc', '#ff6f61'];
    for (let i = 0; i < 5; i++) { const a0 = Math.PI + i * Math.PI / 5, a1 = a0 + Math.PI / 5; g.fillStyle = cols[i]; g.beginPath(); g.moveTo(0, top + 60 * s); g.ellipse(0, top + 60 * s, w, 110 * s * k, 0, a0, a1); g.closePath(); g.fill(); }
    g.strokeStyle = alpha('#2a2230', 0.7); g.lineWidth = 2; for (const dx of [-1, -0.5, 0.5, 1]) { g.beginPath(); g.moveTo(dx * w, top + 60 * s); g.lineTo(0, 0); g.stroke(); }
    g.restore();
  },
  // поддон кирпичей
  bricks(g, x, y, s, o) {
    g.save(); g.translate(x, y); g.rotate(o.rot || 0);
    g.fillStyle = '#8a6a44'; g.fillRect(-90 * s, -12 * s, 180 * s, 12 * s);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { rr(g, -88 * s + c * 44 * s + (r % 2) * 10 * s - (r % 2 ? 6 * s : 0), -12 * s - (r + 1) * 22 * s, 40 * s, 20 * s, 3 * s); g.fillStyle = r % 2 ? '#b5523a' : '#c2603e'; g.fill(); }
    g.restore();
  },
  brick(g, x, y, s, o) { g.save(); g.translate(x, y); g.rotate(o.rot || 0); rr(g, -22 * s, -20 * s, 44 * s, 20 * s, 3 * s); g.fillStyle = '#c2603e'; g.fill(); g.restore(); },
  // башенный кран (силуэт), o.hook — y крюка
  crane(g, x, y, s, o) {
    g.save(); g.translate(x, y); const c = o.color || '#e8b04a';
    g.strokeStyle = c; g.lineWidth = 8 * s; g.strokeRect(-20 * s, -900 * s, 40 * s, 900 * s);
    for (let i = 0; i < 18; i++) { g.beginPath(); g.moveTo(-20 * s, -i * 50 * s); g.lineTo(20 * s, -(i + 1) * 50 * s); g.stroke(); }
    g.fillStyle = c; g.fillRect(-300 * s, -930 * s, 1100 * s, 30 * s); g.fillRect(-60 * s, -980 * s, 60 * s, 50 * s);
    const hx = (o.hookX ?? 500) * s, hy = -(o.hook ?? 600) * s; seg(g, [[hx, -900 * s], [hx, hy]], 3 * s, '#2a2230');
    g.restore();
  },
  // шахматная доска с фигурами
  chess(g, x, y, s, o) {
    g.save(); g.translate(x, y); const n = 8, cs = 14 * s, w = n * cs;
    g.save(); g.transform(1, 0, -0.5, 0.45, 0, 0); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { g.fillStyle = (r + c) % 2 ? '#3a2a22' : '#e9d8b4'; g.fillRect(-w / 2 + c * cs + w * 0.25, -w * 0.9 + r * cs, cs, cs); } g.restore();
    for (const [dx, c] of [[-36, '#f4f1ea'], [-12, '#f4f1ea'], [14, '#1a1218'], [38, '#1a1218']]) { rr(g, dx * s - 5 * s, -30 * s, 10 * s, 22 * s, 4 * s); g.fillStyle = c; g.fill(); circle(g, dx * s, -34 * s, 6 * s, c); }
    g.restore();
  },
  // фото: двое у ларька, один спиной; o.old — сепия
  photo(g, x, y, s, o) {
    g.save(); g.translate(x, y); g.rotate(o.rot || 0); const w = 300 * s, h = 220 * s;
    rr(g, -w / 2 - 12 * s, -h - 12 * s, w + 24 * s, h + 24 * s, 6 * s); g.fillStyle = '#f2ead8'; g.fill();
    g.fillStyle = o.old ? '#b89a6a' : '#6a7aa0'; g.fillRect(-w / 2, -h, w, h);
    g.fillStyle = shade(o.old ? '#b89a6a' : '#6a7aa0', -0.35); g.fillRect(-w / 2 + 20 * s, -h + 30 * s, 120 * s, 120 * s); fitText(g, 'ШАУРМА', -w / 2 + 80 * s, -h + 50 * s, 110 * s, 24 * s, { color: '#fff3dc' });
    // двое: слева спиной (оранжевый), справа лицом (синий)
    const fig = (fx, col, back) => { circle(g, fx, -h + 110 * s, 20 * s, '#1a1218'); rr(g, fx - 22 * s, -h + 130 * s, 44 * s, 60 * s, 10 * s); g.fillStyle = col; g.fill(); seg(g, [[fx - 10 * s, -h + 190 * s], [fx - 10 * s, -18 * s]], 8 * s, '#2a2a33'); seg(g, [[fx + 10 * s, -h + 190 * s], [fx + 10 * s, -18 * s]], 8 * s, '#2a2a33'); if (!back) { circle(g, fx - 6 * s, -h + 106 * s, 3 * s, '#fff'); circle(g, fx + 6 * s, -h + 106 * s, 3 * s, '#fff'); g.strokeStyle = '#fff'; g.lineWidth = 2 * s; g.beginPath(); g.arc(fx, -h + 114 * s, 7 * s, 0.2, 2.9); g.stroke(); } };
    fig(40 * s, o.old ? mix('#ee7a2b', '#b89a6a', 0.4) : '#ee7a2b', true); fig(100 * s, o.old ? mix('#2f6fe0', '#b89a6a', 0.4) : '#2f6fe0', false);
    if (o.old) { g.fillStyle = 'rgba(120,90,40,.18)'; g.fillRect(-w / 2, -h, w, h); }
    g.restore();
  },
  // робот-автомат шаурмы
  robot(g, x, y, s, o) {
    g.save(); g.translate(x, y); const t = o.t || 0;
    rr(g, -60 * s, -230 * s, 120 * s, 230 * s, 16 * s); g.fillStyle = '#d8dee8'; g.fill();
    rr(g, -44 * s, -210 * s, 88 * s, 60 * s, 10 * s); g.fillStyle = '#1a2230'; g.fill(); circle(g, -16 * s, -180 * s, 8 * s, '#7fe8ff'); circle(g, 16 * s, -180 * s, 8 * s, '#7fe8ff');
    const a = Math.sin(t * 3) * 0.4; seg(g, [[60 * s, -120 * s], [100 * s + Math.cos(a) * 20 * s, -150 * s + Math.sin(a) * 30 * s]], 10 * s, '#9aa4b4');
    rr(g, -40 * s, -110 * s, 80 * s, 50 * s, 6 * s); g.fillStyle = '#ff9a3a'; g.fill(); fitText(g, 'ШАУРМА', 0, -85 * s, 70 * s, 30 * s, { color: '#1a1218' });
    g.restore();
  },
  pigeon(g, x, y, s, o) {
    g.save(); g.translate(x, y); g.scale(o.flip ? -1 : 1, 1); const t = o.t || 0, peck = Math.max(0, Math.sin(t * 4 + (o.ph || 0))) * 6 * s;
    g.fillStyle = '#8a8ea0'; g.beginPath(); g.ellipse(0, -16 * s, 20 * s, 12 * s, -0.15, 0, 7); g.fill();
    circle(g, 16 * s, -26 * s + peck, 8 * s, '#9aa0b4'); poly(g, [[23 * s, -27 * s + peck], [30 * s, -24 * s + peck], [23 * s, -23 * s + peck]], '#e8b04a'); circle(g, 18 * s, -28 * s + peck, 1.8 * s, '#1a1218');
    seg(g, [[-4 * s, -4 * s], [-4 * s, 0]], 2 * s, '#e88a7a'); seg(g, [[4 * s, -4 * s], [4 * s, 0]], 2 * s, '#e88a7a');
    g.restore();
  },
  towel(g, x, y, s, o) { g.save(); g.translate(x, y); g.rotate(o.rot || 0); rr(g, -20 * s, -80 * s, 40 * s, 80 * s, 6 * s); g.fillStyle = o.color || '#e86a6a'; g.fill(); g.fillStyle = '#fff'; g.fillRect(-20 * s, -20 * s, 40 * s, 5 * s); g.restore(); },
  flowers(g, x, y, s, o) { g.save(); g.translate(x, y); for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.25; seg(g, [[0, 0], [Math.sin(a) * 60 * s, -70 * s]], 3 * s, '#4a7a3a'); circle(g, Math.sin(a) * 60 * s, -74 * s, 10 * s, o.color || ['#f4f1ea', '#e86a8a', '#f4f1ea', '#e86a8a', '#f4f1ea'][i]); } g.restore(); },
  pepper(g, x, y, s, o) { g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.fillStyle = '#d6281e'; g.beginPath(); g.moveTo(-8 * s, -60 * s); g.quadraticCurveTo(16 * s, -40 * s, 2 * s, 0); g.quadraticCurveTo(-20 * s, -30 * s, -8 * s, -60 * s); g.fill(); seg(g, [[-6 * s, -60 * s], [-2 * s, -72 * s]], 4 * s, '#3a7a2a'); g.restore(); },
  // футуристические очки дополненной реальности
  arglasses(g, x, y, s, o) { g.save(); g.translate(x, y); rr(g, -60 * s, -22 * s, 120 * s, 22 * s, 10 * s); g.fillStyle = alpha('#7fe8ff', 0.6); g.fill(); g.strokeStyle = '#1a2230'; g.lineWidth = 4 * s; g.stroke(); g.restore(); },
  // летающее такси / беспилотная машина
  hovercar(g, x, y, s, o) {
    g.save(); g.translate(x, y); g.scale(o.flip ? -1 : 1, 1); const c = o.color || '#e8ecf2';
    g.fillStyle = c; g.beginPath(); g.ellipse(0, -40 * s, 140 * s, 34 * s, 0, 0, 7); g.fill();
    g.fillStyle = alpha('#7fe8ff', 0.7); g.beginPath(); g.ellipse(20 * s, -64 * s, 70 * s, 26 * s, 0, Math.PI, Math.PI * 2); g.fill();
    glow(g, 0, -6 * s, 90 * s, '#7fe8ff', 0.4); rr(g, -100 * s, -14 * s, 200 * s, 8 * s, 4 * s); g.fillStyle = '#7fe8ff'; g.fill();
    g.restore();
  },
  rocket(g, x, y, s, o) {
    g.save(); g.translate(x, y); g.rotate(o.rot || 0);
    g.fillStyle = '#e8ecf2'; g.beginPath(); g.moveTo(0, -260 * s); g.quadraticCurveTo(40 * s, -200 * s, 36 * s, -40 * s); g.lineTo(-36 * s, -40 * s); g.quadraticCurveTo(-40 * s, -200 * s, 0, -260 * s); g.fill();
    circle(g, 0, -170 * s, 14 * s, '#3a6ea5'); poly(g, [[-36 * s, -90 * s], [-66 * s, -20 * s], [-36 * s, -40 * s]], RED()); poly(g, [[36 * s, -90 * s], [66 * s, -20 * s], [36 * s, -40 * s]], RED());
    if (o.fire) { const f = 1 + Math.sin((o.t || 0) * 30) * 0.15; g.fillStyle = '#ffd47e'; g.beginPath(); g.moveTo(-24 * s, -40 * s); g.quadraticCurveTo(0, 80 * s * f, 24 * s, -40 * s); g.fill(); glow(g, 0, 0, 120 * s, '#ffb070', 0.5); }
    g.restore();
  },
  // голограмма-экран (рассказ детям)
  holo(g, x, y, s, o) {
    g.save(); g.translate(x, y); const w = (o.w || 420) * s, h = (o.h || 260) * s;
    g.fillStyle = alpha('#7fe8ff', 0.12); rr(g, -w / 2, -h - 40 * s, w, h, 10 * s); g.fill(); g.strokeStyle = alpha('#7fe8ff', 0.7); g.lineWidth = 3 * s; g.stroke();
    glow(g, 0, -h / 2 - 40 * s, w * 0.7, '#7fe8ff', 0.18);
    poly(g, [[-30 * s, 0], [30 * s, 0], [w / 2, -40 * s], [-w / 2, -40 * s]], alpha('#7fe8ff', 0.08));
    if (o.draw) o.draw(g, -w / 2, -h - 40 * s, w, h);
    if (o.label) fitText(g, o.label, 0, -h / 2 - 40 * s, w * 0.86, h * 0.5, { color: '#dff8ff' });
    g.restore();
  },
  // удочка (палка с леской)
  rod(g, x, y, s, o) { g.save(); g.translate(x, y); g.rotate(o.rot || -0.6); seg(g, [[0, 0], [0, -260 * s]], 5 * s, '#5a3a26'); g.strokeStyle = alpha('#ffffff', 0.6); g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -260 * s); g.quadraticCurveTo(60 * s, -200 * s, 80 * s, -40 * s); g.stroke(); g.restore(); },
  // большое зеркало в раме (front): стекло полупрозрачное, отражение — фигура за ним
  mirrorFrame(g, x, y, s, o) { g.save(); g.translate(x, y); const w = 260 * s, h = 470 * s; g.fillStyle = alpha('#cfe6ff', 0.12); g.fillRect(-w / 2, -h - 20 * s, w, h); g.strokeStyle = '#8a6a44'; g.lineWidth = 18 * s; g.strokeRect(-w / 2, -h - 20 * s, w, h); g.strokeStyle = alpha('#ffffff', 0.25); g.lineWidth = 6 * s; g.beginPath(); g.moveTo(-w * 0.3, -h + 40 * s); g.lineTo(-w * 0.1, -h + 140 * s); g.stroke(); g.restore(); },
  // смутное тёплое пятно вместо лица (o.k 0..1 — насколько стёрлось)
  warmspot(g, x, y, s, o) { const k = o.k ?? 1; g.save(); glow(g, x, y - 200 * s, 420 * s, '#ffc88a', 0.55); g.globalAlpha *= 1 - k * 0.85; circle(g, x, y - 230 * s, 150 * s, '#2a1c22'); circle(g, x - 50 * s, y - 250 * s, 14 * s, '#fff3dc'); circle(g, x + 50 * s, y - 250 * s, 14 * s, '#fff3dc'); g.strokeStyle = '#fff3dc'; g.lineWidth = 8 * s; g.beginPath(); g.arc(x, y - 215 * s, 50 * s, 0.3, 2.84); g.stroke(); circle(g, x - 90 * s, y - 360 * s, 60 * s, '#2a1c22'); g.restore(); },
  // две руки: молодая (слева, оранжевый рукав) в старой (справа, синий рукав, пятна, морщины)
  hands(g, x, y, s, o) {
    g.save(); g.translate(x, y); const ink = '#15111a';
    rr(g, -420 * s, -150 * s, 220 * s, 110 * s, 30 * s); g.fillStyle = '#ee7a2b'; g.fill();
    rr(g, 200 * s, -170 * s, 220 * s, 120 * s, 30 * s); g.fillStyle = '#2f6fe0'; g.fill();
    g.fillStyle = ink; g.beginPath(); g.ellipse(-120 * s, -96 * s, 110 * s, 48 * s, 0.05, 0, 7); g.fill();          // молодая — гладкая
    g.fillStyle = shade(ink, 0.12); g.beginPath(); g.ellipse(100 * s, -110 * s, 120 * s, 54 * s, -0.08, 0, 7); g.fill(); // старая
    for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(-10 * s - i * 34 * s, -60 * s + i * 2 * s, 22 * s, 13 * s, 0.2, 0, 7); g.fill(); }     // пальцы старой руки поверх
    if (o.old !== false) { const R = rng(4); for (let i = 0; i < 9; i++) circle(g, 60 * s + R() * 120 * s, -130 * s + R() * 50 * s, (4 + R() * 6) * s, alpha('#8a6a5a', 0.6)); g.strokeStyle = alpha('#ffffff', 0.22); g.lineWidth = 2 * s; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(40 * s + i * 30 * s, -150 * s); g.quadraticCurveTo(52 * s + i * 30 * s, -110 * s, 40 * s + i * 30 * s, -72 * s); g.stroke(); } }
    g.strokeStyle = alpha('#ffe0b8', 0.5); g.lineWidth = 3 * s; g.beginPath(); g.ellipse(-120 * s, -96 * s, 110 * s, 48 * s, 0.05, Math.PI * 1.1, Math.PI * 1.6); g.stroke();
    g.restore();
  },
  // заметки/дневник с бегущими строками
  journal(g, x, y, s, o) {
    g.save(); g.translate(x, y); g.rotate(o.rot || 0); const w = 220 * s, h = 150 * s;
    rr(g, -w / 2, -h, w, h, 6 * s); g.fillStyle = '#f4ecd8'; g.fill(); seg(g, [[0, -h], [0, 0]], 3 * s, '#c9b99a');
    const k = o.k ?? 1; g.strokeStyle = alpha('#3a3a5a', 0.7); g.lineWidth = 2.5 * s; for (let i = 0; i < 6; i++) { const l = clamp(k * 6 - i, 0, 1); if (l <= 0) continue; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx > 0 ? 14 * s : -w / 2 + 14 * s, -h + 24 * s + i * 20 * s); g.lineTo((sx > 0 ? 14 * s : -w / 2 + 14 * s) + (w / 2 - 28 * s) * l, -h + 24 * s + i * 20 * s); g.stroke(); } }
    g.restore();
  },
};
Object.assign(OBJ, IMM);

// ---------- инфографика ----------
function axolotl(g, x, y, s, t, regrow = 1) {
  const c = '#f4a6b8';
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 130, 46, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-120, -10); g.quadraticCurveTo(-240, -30 + Math.sin(t * 3) * 14, -260, 10); g.quadraticCurveTo(-200, 20, -120, 20); g.fill();
  g.beginPath(); g.ellipse(140, -10, 70, 54, 0, 0, 7); g.fill();
  for (const [ax, ay, a] of [[150, -60, -1.2], [175, -50, -0.7], [190, -30, -0.3]]) for (const sg of [-1, 1]) { g.save(); g.translate(ax, ay * (sg < 0 ? 1 : 1)); g.rotate(a + (sg > 0 ? 0 : 0)); g.fillStyle = '#e66a8a'; g.beginPath(); g.ellipse(0, -16, 8, 22, 0, 0, 7); g.fill(); g.restore(); }
  circle(g, 170, -16, 7, '#1a1218'); g.strokeStyle = '#1a1218'; g.lineWidth = 3; g.beginPath(); g.arc(180, 6, 16, 0.2, 1.4); g.stroke();
  const legs = [[-60, 40, 1], [60, 40, regrow]]; for (const [lx, ly, k] of legs) { if (k <= 0.02) continue; g.save(); g.globalAlpha *= k < 1 ? 0.55 + 0.45 * k : 1; seg(g, [[lx, ly - 10], [lx + 10, ly + 30 * k]], 14, k < 1 ? '#ffd0dc' : c); g.restore(); if (k < 1) glow(g, lx + 5, ly + 10, 60, '#7fe8ff', 0.5 * (1 - k)); }
  g.restore();
}
function jelly(g, x, y, s, t, young = 0) {
  g.save(); g.translate(x, y + Math.sin(t * 1.6) * 10 * s); g.scale(s, s);
  const sz = lerp(1, 0.45, young), c = mix('#ff9ec8', '#bfe9ff', young);
  glow(g, 0, -20, 140 * sz, c, 0.35);
  g.fillStyle = alpha(c, 0.8); g.beginPath(); g.ellipse(0, 0, 90 * sz, 70 * sz, 0, Math.PI, Math.PI * 2); g.quadraticCurveTo(0, 20 * sz, -90 * sz, 0); g.fill();
  circle(g, 0, -24 * sz, 16 * sz, alpha('#ff5a8a', 0.8));
  g.strokeStyle = alpha(c, 0.7); g.lineWidth = 3; for (let i = 0; i < 9; i++) { const xx = (-70 + i * 17.5) * sz; g.beginPath(); g.moveTo(xx, 4 * sz); for (let k = 1; k <= 8; k++) g.lineTo(xx + Math.sin(t * 2 + k * 0.7 + i) * 6 * sz, 4 * sz + k * 16 * sz); g.stroke(); }
  g.restore();
}
function shoelace(g, x, y, w, k, t) {   // шнурок с наконечниками; k — длина наконечника 0..1
  g.strokeStyle = '#e8ecf2'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - w / 2, y); for (let i = 0; i <= 40; i++) g.lineTo(x - w / 2 + i * w / 40, y + Math.sin(i * 0.5 + t * 1.5) * 10); g.stroke();
  for (const sd of [-1, 1]) { const len = 120 * k; const ex = x + sd * w / 2; if (len > 2) seg(g, [[ex, y], [ex + sd * len, y]], 18, GOLD()); }
}

Object.assign(BP, {
  // правила бессмертия: 4 пункта
  irules(g, t, info) {
    const items = info.items || ['НЕ СТАРЕЕШЬ', 'РАНЫ ЗАЖИВАЮТ ЗА МИНУТЫ', 'НЕЛЬЗЯ УМЕРЕТЬ', 'ВСЕ ВОКРУГ — ОБЫЧНЫЕ'], ats = info.ats || [0.3, 1.5, 3.2, 7.4];
    fitText(g, info.title || 'ПРАВИЛА', E.W / 2, E.H * 0.18, E.W * 0.5, 70, { color: GOLD() });
    items.forEach((s, i) => { const a = fade(t, ats[i]); if (a <= 0) return; const y = E.H * (0.33 + i * 0.15); g.save(); g.globalAlpha *= a; circle(g, E.W * 0.3, y, 26, i === 3 ? RED() : C()); fitText(g, String(i + 1), E.W * 0.3, y, 36, 36, { color: '#0a0e1a' }); fitText(g, s, E.W * 0.55, y, E.W * 0.42, 56, { color: i === 3 ? CREAM() : '#dfe8ff' }); g.restore(); });
  },
  // аксолотль отращивает лапу
  axolotl(g, t, info) {
    const k = ease.inOut(prog(t, info.at ?? 1.5, (info.at ?? 1.5) + 3));
    axolotl(g, E.W * 0.42, E.H * 0.5, 1.5, t, k);
    tag(g, 'АКСОЛОТЛЬ', E.W * 0.42, E.H * 0.2, 380, 64, GOLD(), fade(t, 0.2));
    const L = ['ЛАПА', 'ХВОСТ', 'ЧАСТЬ СЕРДЦА', 'ЧАСТЬ МОЗГА']; L.forEach((s, i) => tag(g, s, E.W * 0.8, E.H * (0.3 + i * 0.13), 340, 56, C(), fade(t, (info.ats || [2, 3, 4, 5])[i])));
  },
  // бессмертная медуза: взрослая -> молодая
  jelly(g, t, info) {
    const k = ease.inOut(prog(t, info.at ?? 2, (info.at ?? 2) + 2.5)) * (info.back ? 1 : 1);
    jelly(g, E.W * 0.5, E.H * 0.42, 1.6, t, k);
    tag(g, info.lbl || 'TURRITOPSIS DOHRNII', E.W * 0.5, E.H * 0.13, 520, 60, C(), fade(t, 0.2));
    fitText(g, k < 0.5 ? 'ВЗРОСЛАЯ' : 'СНОВА МОЛОДАЯ', E.W * 0.5, E.H * 0.82, 520, 56, { color: k < 0.5 ? CREAM() : '#7fe8ff' });
    if (info.risk) { const a = fade(t, info.risk); tag(g, 'НО ЕЁ МОГУТ СЪЕСТЬ', E.W * 0.2, E.H * 0.5, 360, 60, RED(), a); tag(g, 'ИЛИ ПОГУБИТЬ БОЛЕЗНЬ', E.W * 0.8, E.H * 0.5, 380, 60, RED(), fade(t, info.risk + 1)); }
  },
  // теломеры — наконечники шнурка, укорачиваются с делениями
  telomere(g, t, info) {
    const mode = info.mode || 'chrom';
    if (mode === 'chrom') {
      const cx = E.W * 0.5, cy = E.H * 0.5;
      for (const sd of [-1, 1]) { g.save(); g.translate(cx, cy); g.rotate(sd * 0.35); rr(g, -46, -260, 92, 520, 46); g.fillStyle = alpha(C(), 0.25); g.fill(); g.strokeStyle = C(); g.lineWidth = 4; g.stroke(); const a = fade(t, info.tipAt ?? 2); for (const ey of [-1, 1]) { rr(g, -46, ey < 0 ? -260 : 200, 92, 60, 30); g.fillStyle = alpha(GOLD(), a); g.fill(); } g.restore(); }
      tag(g, 'ХРОМОСОМА (ДНК)', E.W * 0.2, E.H * 0.25, 380, 60, C(), fade(t, 0.3)); tag(g, 'ТЕЛОМЕРЫ', E.W * 0.8, E.H * 0.25, 320, 60, GOLD(), fade(t, info.tipAt ?? 2));
    } else {
      const div = info.divAt || [2.5, 4.5, 6.5]; let k = 1; div.forEach((d) => { k -= 0.27 * ease.inOut(prog(t, d, d + 0.6)); });
      shoelace(g, E.W * 0.5, E.H * 0.48, E.W * 0.5, Math.max(0.05, k), t);
      tag(g, 'КАК НАКОНЕЧНИКИ НА ШНУРКАХ', E.W * 0.5, E.H * 0.2, 640, 64, GOLD(), fade(t, 0.3));
      const n = div.filter((d) => t > d).length; fitText(g, n ? `ДЕЛЕНИЕ КЛЕТКИ: ${n}` : 'КЛЕТКА', E.W * 0.5, E.H * 0.7, 520, 56, { color: '#dfe8ff' });
      if (info.stop && t > info.stop) tag(g, 'КЛЕТКА ПЕРЕСТАЁТ ДЕЛИТЬСЯ', E.W * 0.5, E.H * 0.82, 620, 60, RED(), fade(t, info.stop));
    }
  },
  // предел Хейфлика: ~50 делений
  hayflick(g, t, info) {
    const n = Math.min(50, Math.floor(50 * ease.inOut(prog(t, info.at ?? 3, (info.at ?? 3) + 5)))), x0 = E.W * 0.17, y0 = E.H * 0.42;
    for (let i = 0; i < 50; i++) { const x = x0 + (i % 25) * 52, y = y0 + Math.floor(i / 25) * 90; circle(g, x, y, 18, i < n ? alpha(C(), 0.8) : alpha(C(), 0.12)); if (i < n) circle(g, x, y, 6, '#0a0e1a'); }
    tag(g, 'ЛЕОНАРД ХЕЙФЛИК · 1960-Е', E.W * 0.5, E.H * 0.2, 620, 64, GOLD(), fade(t, 0.3));
    fitText(g, `${n} / ~50 ДЕЛЕНИЙ`, E.W * 0.5, E.H * 0.7, 560, 70, { color: n >= 50 ? RED() : CREAM() });
    if (info.end && t > info.end) tag(g, 'ПОТОМ — ВСЁ', E.W * 0.5, E.H * 0.83, 400, 60, RED(), fade(t, info.end));
  },
  // Жанна Кальман: шкала 1875 — 1997
  calment(g, t, info) {
    const x0 = E.W * 0.12, x1 = E.W * 0.88, y = E.H * 0.55, k = ease.inOut(prog(t, info.at ?? 1, (info.at ?? 1) + 4));
    seg(g, [[x0, y], [x0 + (x1 - x0) * k, y]], 8, GOLD()); circle(g, x0, y, 14, GOLD());
    fitText(g, '1875', x0, y + 60, 160, 44, { color: CREAM() }); if (k > 0.98) { circle(g, x1, y, 14, GOLD()); fitText(g, '1997', x1, y + 60, 160, 44, { color: CREAM() }); }
    tag(g, 'ЖАННА КАЛЬМАН', E.W * 0.5, E.H * 0.18, 460, 64, GOLD(), fade(t, 0.3));
    fitText(g, `${Math.round(122 * k)} ГОДА`, E.W * 0.5, E.H * 0.38, 420, 90, { color: '#fff1dc' });
    const ev = info.ev || []; ev.forEach(([at, str, pos], i) => { const a = fade(t, at); if (a <= 0) return; const xx = x0 + (x1 - x0) * pos; seg(g, [[xx, y - 10], [xx, y - 70 - (i % 2) * 70]], 3, alpha(C(), a)); tag(g, str, clamp(xx, E.W * 0.17, E.W * 0.83), y - 100 - (i % 2) * 70, 360, 52, C(), a); });
  },
  // горе: 5 аккуратных ступенек -> волны
  grief(g, t, info) {
    const st = ['ОТРИЦАНИЕ', 'ГНЕВ', 'ТОРГ', 'ДЕПРЕССИЯ', 'ПРИНЯТИЕ'], wav = ease.inOut(prog(t, info.wave ?? 99, (info.wave ?? 99) + 1.5));
    st.forEach((s, i) => { const a = fade(t, (info.ats || [0.6, 1.1, 1.6, 2.1, 2.6])[i]); if (a <= 0) return; const sx = E.W * (0.16 + i * 0.17), syStep = E.H * (0.75 - i * 0.1), syWave = E.H * (0.5 + Math.sin(i * 2.3 + t * 1.5) * 0.18); tag(g, s, sx, lerp(syStep, syWave, wav), 300, 56, i === 4 ? GOLD() : C(), a); });
    if (wav > 0.01) { g.strokeStyle = alpha(CREAM(), 0.6 * wav); g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 120; i++) { const x = E.W * 0.08 + i / 120 * E.W * 0.84, yy = E.H * 0.5 + Math.sin(i * 0.12 + t * 1.5) * 90 + Math.sin(i * 0.05) * 40; i ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
    tag(g, wav > 0.5 ? 'ЧУВСТВА ПРИХОДЯТ ВОЛНАМИ' : 'ПЯТЬ СТАДИЙ?', E.W * 0.5, E.H * 0.15, 560, 62, GOLD(), fade(t, 0.2));
  },
  // память собирает воспоминание из кусочков (пазл), детали стираются
  memory(g, t, info) {
    const cx = E.W * 0.5, cy = E.H * 0.48, R = rng(7), blur = info.fadeAt ? ease.inOut(prog(t, info.fadeAt, info.fadeAt + 2.5)) : 0;
    for (let i = 0; i < 12; i++) { const c = i % 4, r = Math.floor(i / 4), tx = cx - 240 + c * 160, ty = cy - 160 + r * 120, k = ease.outBack(prog(t, 0.3 + i * 0.12, 0.9 + i * 0.12)), sx = lerp(tx + (R() - 0.5) * 900, tx, k), sy = lerp(ty + (R() - 0.5) * 600, ty, k);
      rr(g, sx - 76, sy - 56, 152, 112, 10); g.fillStyle = alpha(mix(['#ffd47e', '#e8956b', '#8a5a86', '#3d3360'][(c + r) % 4], '#8a8a9a', blur * (i % 3 ? 1 : 0.3)), 0.85 - blur * (i % 3 ? 0.6 : 0)); g.fill(); g.strokeStyle = alpha('#0a0e1a', 0.6); g.lineWidth = 3; g.stroke(); }
    glow(g, cx, cy, 300, '#ffd47e', 0.2 + 0.2 * blur);
    tag(g, info.lbl || 'ПАМЯТЬ — НЕ ВИДЕОЗАПИСЬ', cx, E.H * 0.13, 600, 62, GOLD(), fade(t, 0.2));
    if (info.fadeAt) tag(g, 'ОСТАЁТСЯ ГЛАВНОЕ', cx, E.H * 0.85, 460, 58, CREAM(), fade(t, info.fadeAt + 1.5));
  },
  // песочные часы бесконечности: срочность исчезает
  hourglass(g, t, info) {
    const cx = E.W * 0.5, cy = E.H * 0.5, inf = ease.inOut(prog(t, info.inf ?? 99, (info.inf ?? 99) + 1.2));
    g.save(); g.translate(cx, cy); g.rotate(inf * Math.PI / 2);
    g.strokeStyle = GOLD(); g.lineWidth = 6; g.beginPath(); g.moveTo(-110, -170); g.lineTo(110, -170); g.lineTo(10, 0); g.lineTo(110, 170); g.lineTo(-110, 170); g.lineTo(-10, 0); g.closePath(); g.stroke();
    const k = (t * 0.08) % 1; poly(g, [[-90 * (1 - k), -160 + 150 * k], [90 * (1 - k), -160 + 150 * k], [0, -10]], alpha(GOLD(), 0.6)); poly(g, [[-100, 160], [100, 160], [0, 160 - 140 * k]], alpha(GOLD(), 0.6));
    g.restore();
    tag(g, inf > 0.5 ? 'ВРЕМЕНИ БЕСКОНЕЧНО МНОГО' : 'ВРЕМЯ ОГРАНИЧЕНО', cx, E.H * 0.12, 600, 62, inf > 0.5 ? C() : GOLD(), fade(t, 0.2));
    (info.tags || []).forEach(([at, s, side], i) => tag(g, s, side < 0 ? E.W * 0.2 : E.W * 0.8, E.H * (0.35 + (i % 3) * 0.17), 560, 64, inf > 0.5 ? alpha(C(), 1) : CREAM(), fade(t, at)));
  },
  // Солнце становится ярче и раздувается
  sun(g, t, info) {
    const k = ease.inOut(prog(t, info.at ?? 1, (info.at ?? 1) + (info.dur2 ?? 5))), r = lerp(70, info.giant ? 900 : 160, k), cx = E.W * 0.28, cy = E.H * 0.5;
    glow(g, cx, cy, r * 3, mix('#ffe08a', '#ff5a2a', info.giant ? k : 0), 0.4); circle(g, cx, cy, r, mix('#fff1b0', '#ff7a3a', info.giant ? k : k * 0.3));
    const ex = E.W * 0.72; circle(g, ex, cy, 30, mix('#3a8ee0', '#b86a3a', k)); if (!info.giant) glow(g, ex, cy, 80, '#ff7a3a', 0.3 * k);
    ring(g, cx, cy, ex - cx, 2, alpha(C(), 0.4));
    tag(g, info.lbl || '1 МЛРД ЛЕТ', E.W * 0.72, E.H * 0.18, 420, 62, GOLD(), fade(t, 0.2));
  },
});
