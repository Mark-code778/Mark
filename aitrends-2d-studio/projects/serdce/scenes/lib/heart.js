// lib/heart.js — «Что если сердце бьётся в 10 раз быстрее»: предметы (OBJ) и инфографика (BP).
// Предмет: fn(g, x, y, s, o), (x, y) — низ-центр. Все надписи — через fitText (внутри рамок).
import { E, S, clamp, lerp, ease, prog, key, alpha, shade, mix, seg, circle, ring, rr, poly, linGrad, radGrad, glow, text, FONTS, rng } from '/engine/core.js';
import { OBJ, fitText } from './objs.js';
import { BP } from './bp.js';
import './imm.js';

const C = () => S().ui.blueprint, GOLD = () => S().ui.gold, RED = () => S().ui.accent, CREAM = () => S().ui.cream;
const fade = (t, a, d = 0.4) => ease.out(prog(t, a, a + d));
function tag(g, str, x, y, w, h, color, a = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; rr(g, x - w / 2, y - h / 2, w, h, 12); g.strokeStyle = alpha(color, 0.8); g.lineWidth = 2.5; g.stroke(); g.fillStyle = 'rgba(8,14,30,.6)'; g.fill(); fitText(g, str, x, y, w - 20, h - 12, { color }); g.restore(); }

// сердечко (форма), r — полуширина
function heartPath(g, x, y, r) { g.beginPath(); g.moveTo(x, y + r * 0.9); g.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.7, y - r * 1.2, x, y - r * 0.45); g.bezierCurveTo(x + r * 0.7, y - r * 1.2, x + r * 1.4, y - r * 0.1, x, y + r * 0.9); g.closePath(); }
export function heart(g, x, y, r, t, bpm = 70, col = '#e2394f') { const ph = (t * bpm / 60) % 1, k = 1 + 0.12 * Math.exp(-ph * 9); g.save(); glow(g, x, y, r * 2.4 * k, col, 0.35); heartPath(g, x, y, r * k); g.fillStyle = col; g.fill(); g.fillStyle = alpha('#ffffff', 0.25); g.beginPath(); g.ellipse(x - r * 0.4, y - r * 0.45, r * 0.22, r * 0.12, -0.6, 0, 7); g.fill(); g.restore(); }
// колибри: тело, клюв, размытые крылья
function hummer(g, x, y, s, t, o = {}) {
  g.save(); g.translate(x, y); g.scale((o.flip ? -1 : 1) * s, s); const sleep = o.sleep || 0;
  const wing = sleep ? 0.1 : Math.sin(t * 90) * 0.9;
  g.fillStyle = alpha('#9fe0d0', sleep ? 0.9 : 0.35); for (const d of [-1, 1]) { g.save(); g.rotate(-0.4 + wing * d * 0.5); g.beginPath(); g.ellipse(-10, -40, 14, 50, 0.2, 0, 7); g.fill(); g.restore(); }
  g.fillStyle = '#2fae8a'; g.beginPath(); g.ellipse(0, 0, 40, 22, -0.3, 0, 7); g.fill();
  g.fillStyle = '#e2394f'; g.beginPath(); g.ellipse(18, 6, 14, 10, -0.3, 0, 7); g.fill();
  circle(g, 30, -14, 16, '#2fae8a'); circle(g, 36, -18, 3.5, '#1a1218'); seg(g, [[44, -14], [96, -4]], 3.5, '#2a2230');
  poly(g, [[-36, 6], [-80, 26], [-74, 6]], '#1f7a60');
  if (sleep) for (let i = 0; i < 3; i++) fitText(g, 'z', 60 + i * 22, -60 - i * 26 - ((t * 20) % 20), 30, 30, { color: '#dfe8ff' });
  g.restore();
}
function shrew(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#8a7060'; g.beginPath(); g.ellipse(0, 0, 70, 36, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(60, -10); g.quadraticCurveTo(130, 0, 60, 20); g.fill(); circle(g, 70, -12, 5, '#1a1218'); seg(g, [[-60, 10], [-130, 30]], 6, '#8a7060'); g.restore(); }

export const HEART = {
  // аварийная лампа (мигает)
  alarmlamp(g, x, y, s, o) { const t = o.t || 0, on = Math.sin(t * 6) > -0.2; rr(g, x - 40 * s, y - 30 * s, 80 * s, 30 * s, 6 * s); g.fillStyle = on ? '#ff5a3a' : '#5a1a14'; g.fill(); if (on) glow(g, x, y - 15 * s, 260 * s, '#ff4a2a', 0.45); },
  fan(g, x, y, s, o) { const t = o.t || 0; seg(g, [[x, y], [x, y - 120 * s]], 8 * s, '#3a3e48'); rr(g, x - 40 * s, y - 8 * s, 80 * s, 10 * s, 4 * s); g.fillStyle = '#3a3e48'; g.fill(); ring(g, x, y - 170 * s, 56 * s, 4 * s, '#c9ced8'); g.save(); g.translate(x, y - 170 * s); g.rotate(t * 25); g.fillStyle = alpha('#dfe6f0', 0.7); for (let i = 0; i < 3; i++) { g.rotate(Math.PI * 2 / 3); g.beginPath(); g.ellipse(0, -28 * s, 14 * s, 26 * s, 0, 0, 7); g.fill(); } g.restore(); circle(g, x, y - 170 * s, 8 * s, '#3a3e48'); },
  banana(g, x, y, s, o) { g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.strokeStyle = '#f2d24a'; g.lineWidth = 16 * s; g.lineCap = 'round'; g.beginPath(); g.arc(0, -60 * s, 50 * s, 0.4, 2.6); g.stroke(); g.restore(); },
  choco(g, x, y, s, o) { g.save(); g.translate(x, y); g.rotate(o.rot || 0); rr(g, -26 * s, -60 * s, 52 * s, 60 * s, 4 * s); g.fillStyle = '#6a3a24'; g.fill(); g.fillStyle = '#c8322a'; g.fillRect(-26 * s, -30 * s, 52 * s, 30 * s); fitText(g, 'ШОКО', 0, -15 * s, 44 * s, 20 * s, { color: '#fff3dc' }); g.restore(); },
  nuts(g, x, y, s, o) { g.save(); g.translate(x, y); const R = rng(3); for (let i = 0; i < 9; i++) circle(g, (R() - 0.5) * 50 * s, -8 * s - R() * 30 * s, 9 * s, ['#b07a42', '#8a5a2a', '#c89a5a'][i % 3]); g.restore(); },
  sandwich(g, x, y, s, o) { g.save(); g.translate(x, y); g.rotate(o.rot || 0); rr(g, -40 * s, -14 * s, 80 * s, 14 * s, 6 * s); g.fillStyle = '#e0b878'; g.fill(); g.fillStyle = '#7fbf5a'; g.fillRect(-42 * s, -20 * s, 84 * s, 6 * s); g.fillStyle = '#e8a0a0'; g.fillRect(-40 * s, -26 * s, 80 * s, 6 * s); rr(g, -40 * s, -42 * s, 80 * s, 16 * s, 7 * s); g.fillStyle = '#e0b878'; g.fill(); g.restore(); },
  backpack(g, x, y, s, o) { g.save(); g.translate(x, y); rr(g, -50 * s, -130 * s, 100 * s, 130 * s, 22 * s); g.fillStyle = o.color || '#3a6ea5'; g.fill(); rr(g, -36 * s, -60 * s, 72 * s, 46 * s, 10 * s); g.fillStyle = shade(o.color || '#3a6ea5', -0.2); g.fill(); g.strokeStyle = shade(o.color || '#3a6ea5', -0.35); g.lineWidth = 6 * s; g.beginPath(); g.arc(0, -130 * s, 26 * s, Math.PI, 0); g.stroke(); if (o.open) { OBJ.banana(g, -10 * s, -126 * s, 0.6 * s, { rot: 0.4 }); OBJ.choco(g, 22 * s, -120 * s, 0.6 * s, {}); } g.restore(); },
  // кастрюля (суп)
  saucepan(g, x, y, s, o) { g.save(); g.translate(x, y); g.rotate(o.rot || 0); rr(g, -46 * s, -60 * s, 92 * s, 60 * s, 8 * s); g.fillStyle = o.color || '#c9ced8'; g.fill(); g.fillStyle = shade(o.color || '#c9ced8', -0.2); g.fillRect(-46 * s, -60 * s, 92 * s, 8 * s); seg(g, [[-46 * s, -46 * s], [-62 * s, -46 * s]], 7 * s, '#3a3e48'); seg(g, [[46 * s, -46 * s], [62 * s, -46 * s]], 7 * s, '#3a3e48'); rr(g, -50 * s, -70 * s, 100 * s, 12 * s, 6 * s); g.fillStyle = shade(o.color || '#c9ced8', -0.1); g.fill(); circle(g, 0, -74 * s, 6 * s, '#3a3e48'); g.restore(); },
  // тарелка (котлеты / пусто)
  plate(g, x, y, s, o) { g.save(); g.translate(x, y); g.fillStyle = '#f4f1ea'; g.beginPath(); g.ellipse(0, -8 * s, 70 * s, 16 * s, 0, 0, 7); g.fill(); g.strokeStyle = '#c9c4b8'; g.lineWidth = 2 * s; g.stroke(); const n = o.n ?? 5; for (let i = 0; i < n; i++) { g.fillStyle = '#8a4a2a'; g.beginPath(); g.ellipse(-36 * s + (i % 3) * 36 * s, -18 * s - Math.floor(i / 3) * 12 * s, 18 * s, 10 * s, 0, 0, 7); g.fill(); } g.restore(); },
  fridgeOpen(g, x, y, s, o) { g.save(); g.translate(x, y); const w = 200 * s, h = 420 * s, empty = o.empty || 0; rr(g, -w / 2, -h, w, h, 14 * s); g.fillStyle = '#e8ecf2'; g.fill(); rr(g, -w / 2 + 12 * s, -h + 12 * s, w - 24 * s, h - 24 * s, 8 * s); g.fillStyle = '#fff8e0'; g.fill(); glow(g, 0, -h / 2, w, '#fff3c0', 0.4); for (let r = 0; r < 4; r++) { seg(g, [[-w / 2 + 14 * s, -h + 100 * s + r * 90 * s], [w / 2 - 14 * s, -h + 100 * s + r * 90 * s]], 3 * s, '#c9ced8'); if (r / 4 >= empty) for (let i = 0; i < 3; i++) { rr(g, -w / 2 + 24 * s + i * 54 * s, -h + 56 * s + r * 90 * s, 40 * s, 42 * s, 6 * s); g.fillStyle = ['#e8a23a', '#d9534f', '#7fbf5a', '#f4f1ea'][(r + i) % 4]; g.fill(); } } rr(g, w / 2 - 6 * s, -h, 60 * s, h, 10 * s); g.fillStyle = '#d8dee8'; g.fill(); g.restore(); },
  micstand(g, x, y, s, o) { seg(g, [[x, y], [x, y - 330 * s]], 6 * s, '#2a2a33'); seg(g, [[x - 60 * s, y], [x + 60 * s, y]], 6 * s, '#2a2a33'); rr(g, x - 14 * s, y - 380 * s, 28 * s, 50 * s, 12 * s); g.fillStyle = '#3a3e48'; g.fill(); },
  campfire(g, x, y, s, o) { const t = o.t || 0; seg(g, [[x - 50 * s, y], [x + 50 * s, y - 16 * s]], 12 * s, '#5a3a26'); seg(g, [[x + 50 * s, y], [x - 50 * s, y - 16 * s]], 12 * s, '#5a3a26'); for (let i = 0; i < 3; i++) { const f = 1 + Math.sin(t * 10 + i * 2) * 0.15; g.fillStyle = ['#ff7a3a', '#ffb050', '#ffe08a'][i]; g.beginPath(); g.moveTo(x - (34 - i * 10) * s, y - 10 * s); g.quadraticCurveTo(x, y - (110 - i * 28) * s * f, x + (34 - i * 10) * s, y - 10 * s); g.fill(); } glow(g, x, y - 40 * s, 180 * s, '#ff9a4a', 0.4); },
  skateboard(g, x, y, s, o) { rr(g, x - 60 * s, y - 22 * s, 120 * s, 10 * s, 5 * s); g.fillStyle = '#d9534f'; g.fill(); circle(g, x - 40 * s, y - 6 * s, 7 * s, '#f4f1ea'); circle(g, x + 40 * s, y - 6 * s, 7 * s, '#f4f1ea'); },
  // сердце-«моторчик» как предмет
  heartObj(g, x, y, s, o) { heart(g, x, y - 60 * s, 50 * s, o.t || 0, o.bpm ?? 700, o.color || '#e2394f'); },
  hummer(g, x, y, s, o) { hummer(g, x, y - 60 * s, s, o.t || 0, o); },
};
Object.assign(OBJ, HEART);

// ЭКГ-линия
function ecg(g, x0, y, w, t, bpm, col, amp = 70) { g.save(); g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); const per = Math.max(10, w / (bpm / 12)); for (let i = 0; i <= w; i += 3) { const ph = ((i + t * 220) % per) / per; let v = 0; if (ph > 0.42 && ph < 0.46) v = -amp; else if (ph >= 0.46 && ph < 0.5) v = amp * 0.6; else if (ph > 0.6 && ph < 0.7) v = -amp * 0.18 * Math.sin((ph - 0.6) / 0.1 * Math.PI); i ? g.lineTo(x0 + i, y + v) : g.moveTo(x0 + i, y + v); } g.stroke(); g.restore(); }

Object.assign(BP, {
  // правила силы
  hrules(g, t, info) {
    const items = info.items || ['СЕРДЦЕ ×10 · ~700 УД/МИН', 'ТЕЛО ВЫДЕРЖИВАЕТ', 'СИЛЫ ×10', 'ГОЛОД ×10', 'ЧУВСТВА ×10'], ats = info.ats || [0.4, 5.6, 9.8, 10.8, 11.6];
    fitText(g, info.title || 'ПРАВИЛА', E.W / 2, E.H * 0.15, E.W * 0.5, 70, { color: GOLD() });
    heart(g, E.W * 0.2, E.H * 0.5, 90, t, 700);
    items.forEach((s, i) => { const a = fade(t, ats[i]); if (a <= 0) return; const y = E.H * (0.28 + i * 0.12); g.save(); g.globalAlpha *= a; circle(g, E.W * 0.38, y, 24, i === 0 ? RED() : C()); fitText(g, String(i + 1), E.W * 0.38, y, 32, 32, { color: '#0a0e1a' }); fitText(g, s, E.W * 0.64, y, E.W * 0.44, 54, { color: i === 0 ? CREAM() : '#dfe8ff' }); g.restore(); });
  },
  // монитор пульса: число и ЭКГ
  pulse(g, t, info) {
    const v = Math.round(lerp(info.from ?? 70, info.to ?? 700, ease.inOut(prog(t, info.at ?? 0.5, (info.at ?? 0.5) + (info.d ?? 2.5)))));
    rr(g, E.W * 0.12, E.H * 0.2, E.W * 0.76, E.H * 0.56, 24); g.fillStyle = '#0a1410'; g.fill(); g.strokeStyle = '#2a4a3a'; g.lineWidth = 6; g.stroke();
    ecg(g, E.W * 0.15, E.H * 0.5, E.W * 0.45, t, v, '#5fd39a');
    fitText(g, String(v), E.W * 0.75, E.H * 0.43, E.W * 0.2, 150, { color: v > 220 ? RED() : '#5fd39a' }); fitText(g, 'УД/МИН', E.W * 0.75, E.H * 0.6, E.W * 0.18, 44, { color: '#9fd8b8' });
    if (info.lbl) tag(g, info.lbl, E.W / 2, E.H * 0.86, 640, 60, info.red ? RED() : GOLD(), fade(t, info.lblAt ?? 0.3));
  },
  // сравнение пульсов: человек 200 (предел), ты 700, колибри 1000+
  hrcompare(g, t, info) {
    const rows = [['ЧЕЛОВЕК · ПРЕДЕЛ', 200, C()], ['ТЫ', 700, RED()], ['КОЛИБРИ В ПОЛЁТЕ', 1000, GOLD()]], x0 = E.W * 0.32, w = E.W * 0.5;
    rows.forEach(([lbl, v, col], i) => { const at = (info.ats || [0.3, 3.0, 5.0])[i], a = fade(t, at); if (a <= 0) return; const y = E.H * (0.3 + i * 0.2); fitText(g, lbl, E.W * 0.17, y, E.W * 0.24, 48, { color: col, alpha: a }); rr(g, x0, y - 18, w, 36, 18); g.fillStyle = alpha(col, 0.15); g.fill(); const k = ease.out(prog(t, at, at + 1)); rr(g, x0, y - 18, Math.max(36, w * v / 1100 * k), 36, 18); g.fillStyle = col; g.fill(); fitText(g, (i === 2 ? '1000+' : String(Math.round(v * k))), x0 + w + 90, y, 160, 48, { color: col, alpha: a }); });
    if (info.hb) hummer(g, E.W * 0.82, E.H * 0.16, 0.9, t);
  },
  // колибри: ест столько, сколько весит
  hummingbird(g, t, info) {
    hummer(g, E.W * 0.32, E.H * 0.42 + Math.sin(t * 3) * 10, 2.2, t, { sleep: info.sleep });
    if (info.sleep) { tag(g, 'НОЧЬЮ — ОЦЕПЕНЕНИЕ', E.W * 0.7, E.H * 0.25, 520, 64, C(), fade(t, 0.3)); const k = ease.inOut(prog(t, info.slowAt ?? 2, (info.slowAt ?? 2) + 3)); fitText(g, `ПУЛЬС: ${Math.round(lerp(1000, 120, k))}`, E.W * 0.7, E.H * 0.48, 480, 70, { color: GOLD() }); fitText(g, `ТЕМПЕРАТУРА: ${Math.round(lerp(40, 18, k))}°`, E.W * 0.7, E.H * 0.62, 480, 56, { color: '#dfe8ff' }); if (info.wake && t > info.wake) tag(g, 'УТРОМ — СНОВА ЛЕТАЕТ', E.W * 0.7, E.H * 0.8, 520, 60, GOLD(), fade(t, info.wake)); return; }
    tag(g, 'КОЛИБРИ', E.W * 0.32, E.H * 0.15, 320, 64, GOLD(), fade(t, 0.2));
    const a = fade(t, info.coin ?? 1.5); if (a > 0) { g.save(); g.globalAlpha *= a; circle(g, E.W * 0.66, E.H * 0.42, 70, '#c9a03a'); ring(g, E.W * 0.66, E.H * 0.42, 70, 5, '#8a6a20'); fitText(g, 'ЛЕГЧЕ МОНЕТЫ', E.W * 0.66, E.H * 0.6, 360, 50, { color: CREAM() }); g.restore(); }
    if (info.eat != null) tag(g, 'В ДЕНЬ ЕСТ НЕКТАРА СТОЛЬКО, СКОЛЬКО ВЕСИТ', E.W * 0.5, E.H * 0.84, 900, 64, GOLD(), fade(t, info.eat));
  },
  // мозг ест глюкозу: 2% веса, 20% энергии
  brainfuel(g, t, info) {
    const cx = E.W * 0.3, cy = E.H * 0.48; g.save(); g.strokeStyle = C(); g.lineWidth = 5; g.beginPath(); g.ellipse(cx, cy, 260, 190, 0, 0, 7); g.fillStyle = alpha(C(), 0.12); g.fill(); g.stroke(); for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(cx - 190 + i * 64, cy + Math.sin(i * 1.7) * 60, 50, 0.3, 2.6); g.stroke(); } g.restore();
    const low = info.low ? ease.inOut(prog(t, info.low, info.low + 2)) : 0; glow(g, cx, cy, 260, low > 0.3 ? RED() : GOLD(), 0.35 * (1 - low * 0.6));
    tag(g, 'МОЗГ: ~2% ВЕСА', E.W * 0.72, E.H * 0.28, 520, 64, C(), fade(t, info.a1 ?? 0.4)); tag(g, '~20% ВСЕЙ ЭНЕРГИИ', E.W * 0.72, E.H * 0.44, 520, 64, GOLD(), fade(t, info.a2 ?? 2.5)); tag(g, 'ТОПЛИВО — ГЛЮКОЗА', E.W * 0.72, E.H * 0.6, 520, 64, CREAM(), fade(t, info.a3 ?? 5.0));
    if (info.low) ['ДРОЖАТ РУКИ', 'КРУЖИТСЯ ГОЛОВА', 'ПУТАЮТСЯ МЫСЛИ'].forEach((s, i) => tag(g, s, E.W * (0.2 + i * 0.3), E.H * 0.85, 440, 58, RED(), fade(t, info.low + 1.2 + i * 0.9)));
  },
  // эксперимент с мостом (1974): шаткий высокий vs прочный низкий
  bridge(g, t, info) {
    const L = E.W * 0.27, R = E.W * 0.73, y1 = E.H * 0.42, y2 = E.H * 0.6;
    g.strokeStyle = '#c8a878'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 30; i++) { const x = L - 300 + i * 20, yy = y1 + Math.sin(i / 30 * Math.PI) * 50 + Math.sin(t * 3 + i * 0.3) * 8; i ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); for (let i = 0; i <= 30; i += 3) seg(g, [[L - 300 + i * 20, y1 + Math.sin(i / 30 * Math.PI) * 50 + Math.sin(t * 3 + i * 0.3) * 8], [L - 300 + i * 20, y1 - 60]], 2, alpha('#c8a878', 0.6));
    g.fillStyle = alpha(C(), 0.15); g.fillRect(L - 320, y1 + 90, 640, 200);
    rr(g, R - 300, y2 - 14, 600, 28, 6); g.fillStyle = '#8a8e9a'; g.fill(); g.fillStyle = alpha(C(), 0.15); g.fillRect(R - 320, y2 + 30, 640, 60);
    heart(g, L, y1 - 120, 34, t, 160); heart(g, R, y2 - 110, 30, t, 70, '#c06a7a');
    tag(g, 'ВЫСОКИЙ ШАТКИЙ МОСТ', L, E.H * 0.17, 460, 58, C(), fade(t, 0.3)); tag(g, 'НИЗКИЙ ПРОЧНЫЙ', R, E.H * 0.17, 400, 58, C(), fade(t, 0.6));
    if (info.calls) { tag(g, 'ПЕРЕЗВАНИВАЛИ ЧАЩЕ', L, E.H * 0.85, 460, 58, GOLD(), fade(t, info.calls)); tag(g, 'РЕЖЕ', R, E.H * 0.85, 240, 58, CREAM(), fade(t, info.calls + 0.6)); }
    if (info.lbl) tag(g, info.lbl, E.W / 2, E.H * 0.07 + 40, 520, 52, GOLD(), fade(t, 0.2));
  },
  // голодный + злой = hangry
  hangry(g, t, info) {
    const k = fade(t, info.join ?? 3.0);
    tag(g, 'HUNGRY', lerp(E.W * 0.28, E.W * 0.42, k), E.H * 0.4, 300, 80, GOLD(), fade(t, 0.3)); tag(g, 'ANGRY', lerp(E.W * 0.72, E.W * 0.58, k), E.H * 0.4, 300, 80, RED(), fade(t, 0.8));
    if (k > 0.95) tag(g, 'HANGRY', E.W * 0.5, E.H * 0.6, 420, 96, mix(GOLD(), RED(), 0.5), fade(t, info.join + 0.4));
    tag(g, info.lbl || 'МАЛО САХАРА → ГОРМОНЫ СТРЕССА', E.W * 0.5, E.H * 0.16, 720, 62, C(), fade(t, info.lblAt ?? 0.2));
  },
  // дыхание 4/6 и блуждающий нерв: 700 → 600
  breathe(g, t, info) {
    const cyc = 10, ph = (t % cyc) / cyc, inh = ph < 0.4, r = inh ? lerp(90, 200, ease.inOut(ph / 0.4)) : lerp(200, 90, ease.inOut((ph - 0.4) / 0.6));
    circle(g, E.W * 0.3, E.H * 0.5, r, alpha(C(), 0.25)); ring(g, E.W * 0.3, E.H * 0.5, r, 5, C()); fitText(g, inh ? 'ВДОХ · 4' : 'ВЫДОХ · 6', E.W * 0.3, E.H * 0.5, 300, 56, { color: '#dfe8ff' });
    tag(g, 'БЛУЖДАЮЩИЙ НЕРВ ТОРМОЗИТ СЕРДЦЕ', E.W * 0.68, E.H * 0.2, 620, 60, GOLD(), fade(t, info.nerve ?? 0.3));
    if (info.drop != null) { const v = Math.round(lerp(700, 600, ease.inOut(prog(t, info.drop, info.drop + 3)))); fitText(g, String(v), E.W * 0.68, E.H * 0.5, 360, 150, { color: v < 650 ? '#5fd39a' : RED() }); fitText(g, 'УД/МИН', E.W * 0.68, E.H * 0.66, 240, 44, { color: '#9fd8b8' }); }
  },
  // землеройка: сотни ударов, живёт 1–2 года
  shrew(g, t, info) { shrew(g, E.W * 0.32, E.H * 0.55, 2.0); heart(g, E.W * 0.32, E.H * 0.3, 40, t, 600); tag(g, 'ЗЕМЛЕРОЙКА', E.W * 0.32, E.H * 0.14, 380, 62, C(), fade(t, 0.2)); tag(g, 'СОТНИ УДАРОВ В МИНУТУ', E.W * 0.72, E.H * 0.38, 520, 62, CREAM(), fade(t, 0.6)); tag(g, 'ЖИВЁТ 1–2 ГОДА', E.W * 0.72, E.H * 0.56, 420, 62, RED(), fade(t, info.life ?? 1.8)); },
  // моторчик в груди: сердце бьётся, «бррр»
  motor(g, t, info) { const b = info.bpm ?? 700; heart(g, E.W * 0.5, E.H * 0.48, 150, t, b); ecg(g, E.W * 0.1, E.H * 0.82, E.W * 0.8, t, b, alpha('#ff8a8a', 0.8), 40); if (info.lbl) tag(g, info.lbl, E.W * 0.5, E.H * 0.14, 820, 66, GOLD(), fade(t, info.lblAt ?? 0.3)); },
});
