// sets/heart_sets.js — локации «Что если сердце в 10 раз быстрее».
import { E, V, mood, layer, backdrop, rr, seg, circle, ring, poly, linGrad, radGrad, glow, alpha, shade, mix, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { SETS, GROUND } from './sets.js';
import { OBJ, fitText } from '../lib/objs.js';
import '../lib/heart.js';

const floorG = (g, GY, c1, c2) => { g.fillStyle = linGrad(g, 0, GY, 0, GY + 500, [c1, c2]); g.fillRect(-E.W, GY, E.W * 3, E.H * 2); };

// ---------- кабина лифта: o.dark — аварийный режим (тьма + красная лампа), o.open 0..1 — двери ----------
function elevator(g, t, cam, o = {}) {
  const M = mood('interiorCool'), GY = GROUND(), CX = E.W / 2, dark = o.dark || 0, open = o.open || 0;
  layer(g, cam, 0.7, (g) => {
    g.fillStyle = '#14161c'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    if (open > 0) { g.fillStyle = linGrad(g, 0, GY - 760, 0, GY, ['#c8b898', '#8a7a60']); g.fillRect(CX - 560, GY - 760, 1120, 760); glow(g, CX, GY - 380, 700, '#ffe8b0', 0.4 * open); }
    rr(g, CX - 560, GY - 760, 1120, 760, 10); g.fillStyle = linGrad(g, 0, GY - 760, 0, GY, [mix('#a8b0bc', '#3a2024', dark * 0.75), mix('#6a7280', '#1a0c0e', dark * 0.75)]); if (open < 1) { g.save(); if (open > 0) { g.beginPath(); g.rect(CX - 560, GY - 760, 560 * (1 - open), 760); g.rect(CX + 560 * open, GY - 760, 560 * (1 - open), 760); g.clip(); } g.fill(); for (let i = 0; i < 6; i++) seg(g, [[CX - 540 + i * 216, GY - 740], [CX - 540 + i * 216, GY - 20]], 2, alpha('#000000', 0.15)); g.restore(); }
    rr(g, CX + 420, GY - 460, 70, 150, 8); g.fillStyle = mix('#c9ced8', '#2a2020', dark); g.fill(); for (let i = 0; i < 4; i++) circle(g, CX + 455, GY - 430 + i * 32, 9, i === 2 && o.floor ? '#ffb84a' : '#3a3e48');
    rr(g, CX + 380, GY - 620, 150, 50, 8); g.fillStyle = '#0a0a0e'; g.fill(); fitText(g, o.floor || '7 ▲', CX + 455, GY - 595, 130, 38, { color: dark > 0.5 ? '#ff5a3a' : '#ffb84a' });
    if (dark > 0.05) { const on = Math.sin(t * 6) > -0.2; rr(g, CX - 60, GY - 700, 120, 26, 6); g.fillStyle = on ? '#ff5a3a' : '#4a1a14'; g.fill(); if (on) glow(g, CX, GY - 690, 900, '#ff3a2a', 0.3 * dark); }
  });
  layer(g, cam, 0.9, (g) => floorG(g, GY, mix('#4a4e58', '#2a1416', dark * 0.7), mix('#1e2026', '#0a0506', dark * 0.7)));
  if (dark > 0.05) { g.save(); g.fillStyle = `rgba(30,4,6,${0.15 * dark})`; g.fillRect(0, 0, E.W, E.H); g.restore(); }
  if (o.heat) { g.save(); g.fillStyle = `rgba(255,120,40,${0.08 * o.heat})`; g.fillRect(0, 0, E.W, E.H); g.restore(); }
  FX.dust(g, t, { count: 20, color: '#ffd0b0', a: 0.2 });
  return { GY, CX, M };
}

// ---------- футбольное поле вечером ----------
function pitch(g, t, cam, o = {}) {
  const M = mood(o.mood || 'golden'), GY = GROUND(), CX = E.W / 2;
  layer(g, cam, 0.12, (g) => { backdrop(g, M.sky); FX.sun(g, CX + 500, GY - 380, 60, '#fff3dc', M.key, 5); });
  layer(g, cam, 0.35, (g) => FX.skyline(g, { x: -E.W, y: GY - 160, w: E.W * 4, minH: 120, maxH: 360, minW: 100, maxW: 220, color: mix(M.sky[0], M.dark, 0.5), windowColor: alpha(M.practical, 0.6), lit: 0.25, seed: 14 }));
  layer(g, cam, 0.7, (g) => { for (let x = -E.W; x < E.W * 3; x += 40) seg(g, [[x, GY - 20], [x, GY - 260]], 3, alpha('#2a2a33', 0.6)); seg(g, [[-E.W, GY - 260], [E.W * 3, GY - 260]], 4, '#2a2a33'); });
  layer(g, cam, 1, (g) => { floorG(g, GY - 20, '#4a8a3a', '#1e3a1a'); g.strokeStyle = alpha('#ffffff', 0.6); g.lineWidth = 6; g.beginPath(); g.moveTo(-E.W, GY + 40); g.lineTo(E.W * 3, GY + 40); g.stroke();  });
  FX.dust(g, t, { count: 24, color: '#fff0cc', a: 0.28 });
  return { GY, CX, M };
}

// ---------- магазин: касса и очередь ----------
function shop(g, t, cam, o = {}) {
  const M = mood('interiorCool'), GY = GROUND(), CX = E.W / 2;
  layer(g, cam, 0.55, (g) => { g.fillStyle = linGrad(g, 0, -E.H, 0, GY, ['#3a4258', '#2a3044']); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
    const R = rng(5); for (let sx of [-1, 1]) for (let row = 0; row < 4; row++) { const x0 = CX + sx * 650 - 300; g.fillStyle = '#1e2232'; g.fillRect(x0, GY - 180 - row * 140, 600, 10); for (let b = 0; b < 14; b++) { rr(g, x0 + 8 + b * 42, GY - 180 - row * 140 - 70, 34, 70, 5); g.fillStyle = ['#d9534f', '#e8a23a', '#5fa86a', '#3a6ea5', '#f4f1ea'][Math.floor(R() * 5)]; g.fill(); } }
    for (let i = 0; i < 4; i++) { seg(g, [[CX - 600 + i * 400, -200], [CX - 600 + i * 400, GY - 800]], 3, '#14141c'); rr(g, CX - 680 + i * 400, GY - 810, 160, 16, 6); g.fillStyle = '#eaf2ff'; g.fill(); glow(g, CX - 600 + i * 400, GY - 790, 260, '#cfe0ff', 0.25); }
    rr(g, CX + 260, GY - 520, 360, 80, 10); g.fillStyle = '#c8322a'; g.fill(); fitText(g, 'КАССА', CX + 440, GY - 480, 320, 56, { color: '#fff3dc' }); });
  layer(g, cam, 0.95, (g) => { floorG(g, GY, '#5a6078', '#1a1c28'); FX.floorLines(g, GY, GY + 600, 'rgba(0,0,0,.18)', 0.08); rr(g, CX + 300, GY - 140, 300, 140, 8); g.fillStyle = '#3a3e52'; g.fill(); });
  return { GY, CX, M };
}

// ---------- реклама чая на экране (вставка) ----------
function teaAd(g, t, cam, o = {}) {
  const GY = GROUND(), CX = E.W / 2, M = mood('golden');
  layer(g, cam, 0.2, (g) => { backdrop(g, M.sky); FX.sun(g, CX - 400, GY - 300, 70, '#fff3dc', M.key, 6); FX.hills(g, { y: GY - 100, amp: 80, color: '#7a8a5a', seed: 4 }); });
  layer(g, cam, 1, (g) => { g.fillStyle = '#8a5a3a'; g.fillRect(-E.W, GY - 30, E.W * 3, 40); for (let x = CX - 900; x < CX + 900; x += 120) seg(g, [[x, GY - 30], [x, GY - 220]], 10, '#6a4a2e'); seg(g, [[CX - 900, GY - 220], [CX + 900, GY - 220]], 10, '#6a4a2e'); floorG(g, GY + 10, '#7a5a3a', '#3a2418'); });
  FX.dust(g, t, { count: 30, color: '#fff0cc', a: 0.35 });
  return { GY, CX, M };
}

Object.assign(SETS, { elevator, pitch, shop, teaAd });
