// Герои ролика: нарядная ёлка и девочка в новогодней шубке. Всё построено кодом.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---------- утилиты ----------
export function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const smoother = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4; return t;
}

// пушистый мех: геометрия с шумным смещением по нормали
function fluff(geo, amt, seed) {
  const r = rng(seed), p = geo.attributes.position, n = geo.attributes.normal;
  geo.computeVertexNormals();
  const key = (i) => `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
  const memo = new Map();
  for (let i = 0; i < p.count; i++) {
    const k = key(i); let d = memo.get(k); if (d === undefined) { d = (r() * r()) * amt; memo.set(k, d); }
    p.setXYZ(i, p.getX(i) + n.getX(i) * d, p.getY(i) + n.getY(i) * d, p.getZ(i) + n.getZ(i) * d);
  }
  geo.computeVertexNormals(); return geo;
}

// ---------- ЁЛКА ----------
function frondTexture() {
  return canvasTex(512, 256, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    const r = rng(7);
    const greens = ['#0f3a1c', '#16492a', '#1d5a31', '#24693a', '#2f7a44', '#3d8c4f'];
    const twig = (x0, y0, x1, y1, w) => { g.strokeStyle = '#4a3a22'; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
    const needles = (x0, y0, x1, y1, len, count, tipBright) => {
      for (let i = 0; i < count; i++) {
        const t = i / count, x = lerp(x0, x1, t), y = lerp(y0, y1, t);
        const ang = Math.atan2(y1 - y0, x1 - x0);
        for (const s of [-1, 1]) {
          const a = ang + s * (0.9 + r() * 0.5) - 0.35;
          const l = len * (0.7 + r() * 0.5) * (1 - t * 0.35);
          const light = t > 0.78 && tipBright ? 4 + (r() * 2 | 0) : (r() * 4 | 0);
          g.strokeStyle = greens[Math.min(5, light)]; g.lineWidth = 2.2 + r() * 1.2; g.lineCap = 'round';
          g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
        }
      }
    };
    // главная ветка по центру
    twig(6, H / 2, W - 14, H / 2, 6);
    for (let k = 0; k < 9; k++) {
      const t = 0.08 + k * 0.1, x = t * W, side = k % 2 ? 1 : -1;
      const len = (1 - t) * 0.95 * H * 0.5 + 18;
      const x1 = x + len * 0.75, y1 = H / 2 + side * len * 0.72;
      twig(x, H / 2, x1, y1, 3);
      needles(x, H / 2, x1, y1, 26 * (1 - t * 0.5), 18, true);
      const x2 = x + len * 0.7, y2 = H / 2 - side * len * 0.55;
      if (k > 0) { twig(x + 8, H / 2, x2, y2, 2.5); needles(x + 8, H / 2, x2, y2, 22 * (1 - t * 0.5), 14, true); }
    }
    needles(6, H / 2, W - 14, H / 2, 30, 70, true);
  });
}

function frondGeometry() {
  const g = new THREE.PlaneGeometry(1, 0.62, 8, 4);
  g.rotateX(-Math.PI / 2); g.translate(0.5, 0, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    p.setY(i, 0.06 * x - 0.32 * x * x - Math.abs(z) * 0.38);
  }
  g.computeVertexNormals();
  // нормали чуть вверх, чтобы ветка не темнела снизу
  const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setY(i, Math.abs(n.getY(i)) + 0.4);
  g.normalizeNormals?.();
  return g;
}

export function buildTree(opts = {}) {
  const H = 4.6, R0 = 1.55;
  const tree = new THREE.Group(); tree.name = 'tree'; tree.userData.vz = 'Ёлка';
  const r = rng(11);
  const radiusAt = (y) => R0 * Math.pow(clamp(1 - (y - 0.35) / (H - 0.35)), 0.92) + 0.06;

  // ствол
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.11, H, 24, 1),
    new THREE.MeshStandardMaterial({ color: 0x4a3524, roughness: 0.95 }));
  trunk.position.y = H / 2; trunk.castShadow = true; trunk.userData.vzPart = 'ветки'; tree.add(trunk);

  // ветки (инстансы)
  const fmat = new THREE.MeshStandardMaterial({ map: frondTexture(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.78, color: 0xffffff });
  fmat.userData.isFrond = true;
  const fgeo = frondGeometry();
  const mats = [];
  const tiers = 26;
  for (let i = 0; i < tiers; i++) {
    const y = 0.42 + (i / (tiers - 1)) * (H - 0.62);
    const R = radiusAt(y);
    const n = Math.max(5, Math.round(5 + 13 * R / R0));
    for (let j = 0; j < n; j++) {
      const a = (j / n) * Math.PI * 2 + i * 0.61 + (r() - 0.5) * 0.35;
      const L = R * (0.92 + r() * 0.2);
      for (const layer of [0, 1]) {
        const LL = layer ? L * 0.62 : L;
        const m = new THREE.Object3D();
        m.position.set(Math.cos(a) * 0.04, y + layer * 0.07 + (r() - 0.5) * 0.05, -Math.sin(a) * 0.04);
        m.rotation.set(0, a + (layer ? 0.3 : 0), 0);
        m.rotateZ(0.12 + r() * 0.12 - (layer ? -0.1 : 0) + (1 - R / R0) * 0.15);
        m.rotateX((r() - 0.5) * 0.4);
        m.scale.set(LL, LL * (0.9 + r() * 0.2), LL * (0.85 + r() * 0.3));
        m.updateMatrix(); mats.push(m.matrix.clone());
      }
    }
  }
  // макушка
  for (let j = 0; j < 7; j++) {
    const m = new THREE.Object3D(); m.position.set(0, H - 0.22 + j * 0.02, 0);
    m.rotation.set(0, j * 0.9, 0); m.rotateZ(1.0 + j * 0.05); const s = 0.32 - j * 0.02; m.scale.set(s, s, s); m.updateMatrix(); mats.push(m.matrix.clone());
  }
  const fronds = new THREE.InstancedMesh(fgeo, fmat, mats.length);
  const col = new THREE.Color();
  mats.forEach((m, i) => { fronds.setMatrixAt(i, m); const v = 0.78 + r() * 0.35; col.setRGB(v * (0.92 + r() * 0.1), v, v * (0.9 + r() * 0.12)); fronds.setColorAt(i, col); });
  fronds.castShadow = true; fronds.receiveShadow = true; fronds.userData.vzPart = 'ветки';
  tree.add(fronds);

  // снег на ветках: белые «шапки» на верхней стороне части веток
  {
    const sg = new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2); sg.scale(1, 0.28, 1);
    fluff(sg, 0.25, 3);
    const smat = new THREE.MeshStandardMaterial({ color: 0xe9eef8, roughness: 0.9 });
    const snowM = []; const rr = rng(21);
    for (let i = 0; i < 90; i++) {
      const y = 0.5 + rr() * (H - 1.0), R = radiusAt(y) * (0.55 + rr() * 0.35), a = rr() * Math.PI * 2;
      const m = new THREE.Object3D(); m.position.set(Math.cos(a) * R, y - 0.12 * (R / R0) + 0.03, -Math.sin(a) * R);
      m.rotation.y = rr() * 6; const s = 0.045 + rr() * 0.05; m.scale.set(s * 1.5, s * 0.8, s); m.updateMatrix(); snowM.push(m.matrix.clone());
    }
    const snow = new THREE.InstancedMesh(sg, smat, snowM.length); snowM.forEach((m, i) => snow.setMatrixAt(i, m));
    snow.castShadow = true; snow.userData.vzPart = 'снег на ветках'; tree.add(snow);
  }

  // поверхность ёлки для украшений
  const surf = (y, a, k = 0.9) => { const R = radiusAt(y) * k; return new THREE.Vector3(Math.cos(a) * R, y - 0.1 * R / R0 * k, -Math.sin(a) * R); };

  // шары
  const ballsGroup = new THREE.Group(); ballsGroup.name = 'balls';
  const ballMats = {
    'красные шары': new THREE.MeshPhysicalMaterial({ color: 0xa50d18, roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05 }),
    'золотые шары': new THREE.MeshPhysicalMaterial({ color: 0xd9a441, roughness: 0.22, metalness: 1 }),
    'серебряные шары': new THREE.MeshPhysicalMaterial({ color: 0xd8dde6, roughness: 0.12, metalness: 1 }),
    'бордовые шары': new THREE.MeshPhysicalMaterial({ color: 0x5c0a1c, roughness: 0.5, metalness: 0, sheen: 1, sheenColor: new THREE.Color(0xff6a8a), sheenRoughness: 0.35 }),
  };
  const capMat = new THREE.MeshStandardMaterial({ color: 0xc8a050, metalness: 1, roughness: 0.3 });
  const ballGeo = new THREE.SphereGeometry(1, 48, 32), capGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.25, 16);
  const kinds = Object.keys(ballMats);
  const rb = rng(5); const balls = [];
  let count = 0;
  for (let i = 0; i < 118; i++) {
    const t = (i + rb() * 0.6) / 118; const y = 0.55 + Math.pow(t, 0.8) * (H - 1.0);
    const a = i * 2.399963 + rb() * 0.3; const p = surf(y, a, 0.93 + rb() * 0.06);
    const rad = (0.065 + rb() * 0.045) * (1 - t * 0.35);
    const kind = kinds[(i * 7 + (rb() * 2 | 0)) % kinds.length];
    const b = new THREE.Mesh(ballGeo, ballMats[kind]); b.scale.setScalar(rad); b.position.copy(p); b.castShadow = true; b.userData.vzPart = kind;
    const c = new THREE.Mesh(capGeo, capMat); c.position.set(0, 1.05, 0); b.add(c); c.userData.vzPart = 'крепления шаров';
    ballsGroup.add(b); balls.push({ mesh: b, y, a, phase: rb() * 6 }); count++;
  }
  tree.add(ballsGroup);

  // бусы: золотая нить спиралью
  {
    const pts = []; const turns = 5.2;
    for (let i = 0; i <= 900; i++) {
      const t = i / 900, y = 0.55 + t * (H - 1.05), a = t * turns * Math.PI * 2 + 0.8;
      const sag = Math.pow(Math.abs(Math.sin(a * 2.5)), 0.7) * 0.08;
      const p = surf(y - sag, a, 0.97); pts.push(p);
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const beads = new THREE.Mesh(new THREE.TubeGeometry(curve, 1600, 0.011, 8, false),
      new THREE.MeshStandardMaterial({ color: 0xe0b45a, metalness: 1, roughness: 0.25 }));
    beads.castShadow = true; beads.userData.vzPart = 'бусы'; tree.add(beads);
  }

  // гирлянда огоньков
  const lightsN = 300;
  const lgeo = new THREE.SphereGeometry(0.024, 12, 8);
  const lmat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: true });
  const lights = new THREE.InstancedMesh(lgeo, lmat, lightsN); lights.userData.vzPart = 'гирлянда';
  const lightInfo = []; const rl = rng(9);
  for (let i = 0; i < lightsN; i++) {
    const t = i / lightsN, y = 0.5 + t * (H - 0.95), a = t * 7.3 * Math.PI * 2 + rl() * 0.25;
    const p = surf(y, a, 0.9 + rl() * 0.12);
    const m = new THREE.Matrix4().makeTranslation(p.x, p.y, p.z); lights.setMatrixAt(i, m);
    const hue = rl(); // тёплые + немного цветных
    const base = hue < 0.72 ? new THREE.Color(1.0, 0.62, 0.25) : hue < 0.82 ? new THREE.Color(1.0, 0.25, 0.2) : hue < 0.91 ? new THREE.Color(0.35, 0.55, 1.0) : new THREE.Color(1.0, 0.85, 0.5);
    lightInfo.push({ h: y / H, base, flick: rl() * 10, pos: p });
    lights.setColorAt(i, new THREE.Color(0.05, 0.04, 0.03));
  }
  tree.add(lights);

  // точечные источники от гирлянды (освещают ветки, шары и лёд)
  const glow = [];
  for (let k = 0; k < 4; k++) {
    const pl = new THREE.PointLight(0xffa955, 0, 6.5, 1.6);
    const y = 0.8 + k * 0.95; const a = k * 2.1;
    pl.position.set(Math.cos(a) * radiusAt(y) * 1.05, y, -Math.sin(a) * radiusAt(y) * 1.05);
    tree.add(pl); glow.push({ light: pl, h: y / H });
  }

  // звезда
  const star = new THREE.Group(); star.name = 'star'; star.userData.vz = 'Звезда';
  {
    const sh = new THREE.Shape(); const N = 5;
    for (let i = 0; i < N * 2; i++) { const a = Math.PI / 2 + i * Math.PI / N, rr = i % 2 ? 0.095 : 0.235; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
    sh.closePath();
    const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.022, bevelSegments: 4 });
    sg.center();
    const smat = new THREE.MeshPhysicalMaterial({ color: 0xffd27a, metalness: 1, roughness: 0.18, emissive: 0xffb347, emissiveIntensity: 0 });
    const s = new THREE.Mesh(sg, smat); s.castShadow = true; star.add(s); star.userData.mat = smat;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g, W) => {
      const gr = g.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2);
      gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(0.15, 'rgba(255,200,120,0.55)'); gr.addColorStop(0.45, 'rgba(255,150,60,0.12)'); gr.addColorStop(1, 'rgba(255,120,40,0)');
      g.fillStyle = gr; g.fillRect(0, 0, W, W);
      // лучи
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 8; i++) { g.save(); g.translate(W / 2, W / 2); g.rotate(i * Math.PI / 4); const lg = g.createLinearGradient(0, 0, W / 2, 0); lg.addColorStop(0, 'rgba(255,230,180,0.5)'); lg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = lg; g.fillRect(0, -1.5, W / 2, 3); g.restore(); }
    }), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
    halo.scale.setScalar(1.6); star.add(halo); star.userData.halo = halo;
    star.userData.light = new THREE.PointLight(0xffc070, 0, 9, 1.6); star.add(star.userData.light);
  }
  star.position.set(0, H + 0.2, 0); tree.add(star);

  // подарки
  const gifts = new THREE.Group(); gifts.userData.vz = 'Подарки';
  const giftDefs = [[0.95, 0.4, 0.42, 0.34, 0x0e5a3a, 0xd9b04a], [1.25, 1.2, 0.34, 0.28, 0xb01020, 0xf2efe6], [-1.1, 0.6, 0.5, 0.32, 0xeae4d8, 0xb01020], [-0.6, -1.25, 0.3, 0.36, 0x1a3570, 0xd9b04a], [0.25, -1.3, 0.4, 0.26, 0xc9a040, 0x8c0f1c], [-1.35, -0.4, 0.26, 0.2, 0x8c0f1c, 0xf2efe6]];
  giftDefs.forEach(([x, z, w, h, c1, c2], i) => {
    const g = new THREE.Group();
    const box = new THREE.Mesh(new RoundedBoxGeometry(w, h, w * 0.9, 3, 0.015), new THREE.MeshPhysicalMaterial({ color: c1, roughness: 0.45, sheen: 0.4, sheenColor: new THREE.Color(0xffffff) }));
    box.position.y = h / 2; box.castShadow = true; box.receiveShadow = true; box.userData.vzPart = 'упаковка'; g.add(box);
    const rm = new THREE.MeshPhysicalMaterial({ color: c2, roughness: 0.3, sheen: 1, sheenColor: new THREE.Color(c2) });
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.006, h + 0.006, 0.05), rm); r1.position.y = h / 2; g.add(r1);
    const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, h + 0.006, w * 0.9 + 0.006), rm); r2.position.y = h / 2; g.add(r2);
    for (const s of [-1, 1]) { const bow = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.016, 10, 24), rm); bow.position.set(s * 0.045, h + 0.035, 0); bow.rotation.set(0, Math.PI / 2, s * 0.5); bow.scale.set(1, 0.7, 1); g.add(bow); }
    [r1, r2].forEach(m => m.userData.vzPart = 'ленты');
    g.position.set(x, 0, z); g.rotation.y = i * 1.3; gifts.add(g);
  });
  tree.add(gifts);

  // анимация ёлки: ignite 0..1 — волна зажигания снизу вверх, starFlash 0..1
  const tmpC = new THREE.Color();
  tree.userData.update = (time, ignite, starFlash, lightGain = 1) => {
    for (let i = 0; i < lightsN; i++) {
      const L = lightInfo[i];
      const on = smooth(L.h * 0.95 - 0.02, L.h * 0.95 + 0.06, ignite);
      // мерцание: мягкое, у каждой лампочки своё
      const fl = 0.85 + 0.15 * Math.max(0, Math.sin(time * 2.3 + L.flick) * Math.sin(time * 3.7 + L.flick * 1.7));
      const pop = on > 0 && on < 1 ? 1 + 1.2 * Math.sin(on * Math.PI) : 1; // вспышка при включении
      const k = (0.04 + on * 7.5 * fl * pop) * lightGain;
      tmpC.copy(L.base).multiplyScalar(k); if (on < 0.01) tmpC.setRGB(0.025, 0.022, 0.02);
      lights.setColorAt(i, tmpC);
    }
    lights.instanceColor.needsUpdate = true;
    glow.forEach(g => { g.light.intensity = smooth(g.h - 0.05, g.h + 0.15, ignite) * 3.2 * lightGain; });
    const sm = star.userData.mat; sm.emissiveIntensity = smooth(0.85, 1, ignite) * 1.2 + starFlash * 6;
    star.userData.halo.material.opacity = smooth(0.85, 1, ignite) * 0.55 + starFlash * 0.9;
    star.userData.halo.scale.setScalar(1.4 + starFlash * 2.2);
    star.userData.light.intensity = (smooth(0.85, 1, ignite) * 4 + starFlash * 30) * lightGain;
    star.rotation.y = Math.sin(time * 0.6) * 0.15;
    // шары чуть качаются (как маятники)
    balls.forEach(b => { b.mesh.rotation.z = Math.sin(time * 1.4 + b.phase) * 0.06; });
  };
  tree.userData.H = H; tree.userData.radiusAt = radiusAt; tree.userData.star = star; tree.userData.lightInfo = lightInfo;
  return tree;
}

// ---------- ДЕВОЧКА ----------
function coatTexture() {
  return canvasTex(1024, 512, (g, W, H) => {
    g.fillStyle = '#b5121f'; g.fillRect(0, 0, W, H);
    const r = rng(3);
    // ворс ткани
    for (let i = 0; i < 9000; i++) { const v = r(); g.fillStyle = v < 0.5 ? 'rgba(90,0,10,0.08)' : 'rgba(255,120,130,0.06)'; g.fillRect(r() * W, r() * H, 2, 2); }
    // серебряные снежинки (вышивка), больше к подолу
    const flake = (x, y, s) => {
      g.save(); g.translate(x, y); g.strokeStyle = 'rgba(245,240,235,0.92)'; g.lineWidth = Math.max(1.2, s * 0.09); g.lineCap = 'round';
      for (let k = 0; k < 6; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s); g.moveTo(0, -s * 0.55); g.lineTo(-s * 0.25, -s * 0.78); g.moveTo(0, -s * 0.55); g.lineTo(s * 0.25, -s * 0.78); g.stroke(); }
      g.restore(); };
    for (let i = 0; i < 26; i++) flake((i % 13) * W / 13 + 30, H - 70 - (i / 13 | 0) * 70 + (r() - 0.5) * 16, 22 + r() * 8);
    for (let i = 0; i < 18; i++) flake(r() * W, H * 0.55 + r() * H * 0.2, 9 + r() * 6);
    // меховая полоса по переду (край развёртки = перед)
    for (const x0 of [0, W]) { for (let i = 0; i < 2600; i++) { const y = r() * H, dx = (r() - 0.5) * 2 * 34; const v = 225 + r() * 30 | 0; g.fillStyle = `rgba(${v},${v - 3},${v - 8},0.95)`; g.beginPath(); g.arc(x0 + dx * (0.6 + r() * 0.4), y, 2 + r() * 3, 0, 7); g.fill(); } }
    // кайма золотой нитью
    g.strokeStyle = 'rgba(230,190,110,0.9)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, H - 18); g.lineTo(W, H - 18); g.stroke();
  });
}

function faceTexture() {
  return canvasTex(1024, 512, (g, W, H) => {
    g.fillStyle = '#f3d2c1'; g.fillRect(0, 0, W, H);
    const cx = W * 0.25; // перед головы (+Z) в развёртке сферы
    // румянец
    for (const s of [-1, 1]) { const x = cx + s * 62, y = H * 0.565; const gr = g.createRadialGradient(x, y, 0, x, y, 46); gr.addColorStop(0, 'rgba(240,120,130,0.55)'); gr.addColorStop(1, 'rgba(240,120,130,0)'); g.fillStyle = gr; g.fillRect(x - 50, y - 50, 100, 100); }
    // глаза
    for (const s of [-1, 1]) {
      const x = cx + s * 44, y = H * 0.485;
      g.fillStyle = '#fbf8f6'; g.beginPath(); g.ellipse(x, y, 19, 13, 0, 0, Math.PI * 2); g.fill();
      const ig = g.createRadialGradient(x, y + 1, 1, x, y + 1, 12); ig.addColorStop(0, '#1d3f63'); ig.addColorStop(0.55, '#3f78a8'); ig.addColorStop(1, '#1b2f45');
      g.fillStyle = ig; g.beginPath(); g.arc(x, y + 1, 11.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#0b0d12'; g.beginPath(); g.arc(x, y + 1, 5, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(x - 4, y - 3, 3.2, 0, Math.PI * 2); g.fill();
      // ресницы и верхнее веко
      g.strokeStyle = '#2a1a14'; g.lineWidth = 3.6; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, y + 2, 20, 15, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
      g.lineWidth = 2; for (let k = 0; k < 3; k++) { const a = Math.PI * (1.7 + k * 0.08) * (s > 0 ? 1 : 1); const ex = s > 0 ? x + 14 + k * 3 : x - 14 - k * 3; g.beginPath(); g.moveTo(ex, y - 8 + k * 2); g.lineTo(ex + s * 6, y - 13 + k * 3); g.stroke(); }
      // бровь
      g.strokeStyle = 'rgba(150,105,60,0.85)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - s * 16, y - 26); g.quadraticCurveTo(x + s * 2, y - 34, x + s * 20, y - 27); g.stroke();
    }
    // губы — улыбка
    g.fillStyle = '#d46a72'; g.beginPath(); g.moveTo(cx - 20, H * 0.63); g.quadraticCurveTo(cx, H * 0.665, cx + 20, H * 0.63); g.quadraticCurveTo(cx, H * 0.645, cx - 20, H * 0.63); g.fill();
    g.strokeStyle = 'rgba(150,60,60,0.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx - 20, H * 0.63); g.quadraticCurveTo(cx, H * 0.648, cx + 20, H * 0.63); g.stroke();
    // веснушки-едва
    const r = rng(4); g.fillStyle = 'rgba(190,120,90,0.25)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(cx + (r() - 0.5) * 80, H * 0.54 + r() * 14, 1.4, 0, 7); g.fill(); }
  });
}

function knitTexture() {
  return canvasTex(512, 256, (g, W, H) => {
    g.fillStyle = '#f4f1ec'; g.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 16) for (let y = 0; y < H; y += 12) {
      g.fillStyle = 'rgba(160,150,140,0.35)'; g.beginPath(); g.ellipse(x + 4, y + 6, 3, 6, 0.5, 0, 7); g.ellipse(x + 12, y + 6, 3, 6, -0.5, 0, 7); g.fill(); }
    // красный узор-полоса со снежинками
    g.fillStyle = '#b5121f'; g.fillRect(0, H * 0.62, W, 26);
    g.fillStyle = '#f4f1ec'; for (let x = 8; x < W; x += 32) { g.fillRect(x, H * 0.62 + 10, 6, 6); g.fillRect(x + 16, H * 0.62 + 4, 4, 4); g.fillRect(x + 16, H * 0.62 + 18, 4, 4); }
  });
}

export function buildGirl() {
  const girl = new THREE.Group(); girl.name = 'girl'; girl.userData.vz = 'Девочка';
  const M = {
    coat: new THREE.MeshPhysicalMaterial({ map: coatTexture(), roughness: 0.62, sheen: 1, sheenColor: new THREE.Color(0xff5a6a), sheenRoughness: 0.45 }),
    sleeve: new THREE.MeshPhysicalMaterial({ color: 0xb5121f, roughness: 0.62, sheen: 1, sheenColor: new THREE.Color(0xff5a6a), sheenRoughness: 0.45 }),
    fur: new THREE.MeshPhysicalMaterial({ color: 0xf6f3ee, roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.7 }),
    skin: new THREE.MeshPhysicalMaterial({ color: 0xf3d2c1, roughness: 0.55, sheen: 0.3, sheenColor: new THREE.Color(0xffc0b0) }),
    face: new THREE.MeshPhysicalMaterial({ map: faceTexture(), roughness: 0.5, sheen: 0.3, sheenColor: new THREE.Color(0xffc0b0) }),
    hair: new THREE.MeshPhysicalMaterial({ color: 0xc89a5c, roughness: 0.45, sheen: 1, sheenColor: new THREE.Color(0xffe2a8), sheenRoughness: 0.3 }),
    knit: new THREE.MeshPhysicalMaterial({ map: knitTexture(), roughness: 0.9, sheen: 0.8, sheenColor: new THREE.Color(0xffffff) }),
    tights: new THREE.MeshPhysicalMaterial({ color: 0xf0e6df, roughness: 0.7, sheen: 0.6, sheenColor: new THREE.Color(0xffffff) }),
    boot: new THREE.MeshPhysicalMaterial({ color: 0xf7f4ef, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
    blade: new THREE.MeshStandardMaterial({ color: 0xdfe4ea, metalness: 1, roughness: 0.15 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xe2b85c, metalness: 1, roughness: 0.25 }),
    mitten: new THREE.MeshPhysicalMaterial({ color: 0xb5121f, roughness: 0.85, sheen: 1, sheenColor: new THREE.Color(0xff8a8a) }),
    bow: new THREE.MeshPhysicalMaterial({ color: 0xb5121f, roughness: 0.35, sheen: 1, sheenColor: new THREE.Color(0xff8090) }),
  };
  const part = (mesh, name) => { mesh.userData.vzPart = name; mesh.castShadow = true; mesh.receiveShadow = true; return mesh; };
  const J = {}; const joint = (name, parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); J[name] = g; return g; };
  const capsule = (r, len, mat, name, seg = 24) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 8, seg), mat); m.position.y = -len / 2; return part(m, name); };
  const tapered = (r0, r1, len, mat, name) => { // от сустава вниз, скруглённые концы
    const pts = []; const n = 14;
    for (let i = 0; i <= n; i++) { const t = i / n; const r = lerp(r0, r1, t); pts.push(new THREE.Vector2(r * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t - 0.5) * 2, 8))), -t * len)); }
    pts.unshift(new THREE.Vector2(0, 0)); pts.push(new THREE.Vector2(0, -len)); pts.reverse();
    return part(new THREE.Mesh(new THREE.LatheGeometry(pts, 32), mat), name); };

  const root = girl;
  const pelvis = joint('pelvis', root, 0, 0.885, 0);
  const chest = joint('chest', pelvis, 0, 0.03, 0);
  // корпус шубки (лиф)
  {
    const prof = [[0.0, 0.0], [0.135, 0.0], [0.15, 0.06], [0.165, 0.16], [0.17, 0.24], [0.16, 0.30], [0.12, 0.345], [0.06, 0.36], [0.0, 0.365]];
    const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 48); g.scale(1, 1, 0.72);
    chest.add(part(new THREE.Mesh(g, M.coat), 'шубка'));
    // меховая планка спереди
    const plank = new THREE.Mesh(fluff(new THREE.CapsuleGeometry(0.03, 0.3, 6, 12), 0.012, 31), M.fur);
    plank.position.set(0, 0.17, 0.118); plank.visible = false;
    // пояс с пряжкой
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.012, 8, 48), M.gold); belt.rotation.x = Math.PI / 2; belt.scale.set(1, 0.72, 1); belt.position.y = 0.035; chest.add(part(belt, 'пояс'));
  }
  // подол (юбка шубки) — на тазе, расклёшенный
  const skirt = joint('skirt', pelvis, 0, 0.03, 0);
  {
    const prof = [[0.138, 0.0], [0.16, -0.08], [0.2, -0.2], [0.245, -0.32], [0.268, -0.38], [0.27, -0.39]].reverse();
    const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 64); g.scale(1, 1, 0.82);
    // волны складок
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i); const a = Math.atan2(z, x); const k = 1 + 0.035 * Math.sin(a * 9) * smooth(0, -0.39, y); p.setXYZ(i, x * k, y, z * k); }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, M.coat); m.material = M.coat; skirt.add(part(m, 'шубка'));
    const hem = new THREE.Mesh(fluff(new THREE.TorusGeometry(0.27, 0.032, 12, 96), 0.014, 7), M.fur); hem.rotation.x = Math.PI / 2; hem.scale.set(1, 0.82, 1); hem.position.y = -0.385; skirt.add(part(hem, 'мех'));
    const plank = new THREE.Mesh(fluff(new THREE.BoxGeometry(0.06, 0.38, 0.03, 4, 16, 2), 0.012, 33), M.fur); plank.position.set(0, -0.19, 0.205); plank.visible = false;
  }
  // воротник
  const neck = joint('neck', chest, 0, 0.35, 0);
  {
    const collar = new THREE.Mesh(fluff(new THREE.TorusGeometry(0.085, 0.04, 14, 48), 0.016, 9), M.fur); collar.rotation.x = Math.PI / 2; collar.scale.set(1, 0.85, 1); collar.position.y = 0.0; neck.add(part(collar, 'мех'));
    const n = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.08, 24), M.skin); n.position.y = 0.04; neck.add(part(n, 'кожа'));
  }
  const head = joint('head', neck, 0, 0.075, 0.005);
  {
    const hg = new THREE.SphereGeometry(0.1, 64, 48); hg.scale(0.92, 1.08, 0.98);
    // подбородок чуть уже
    const p = hg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0) { const k = 1 - 0.16 * smooth(0, -0.108, y); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * (1 - 0.05 * smooth(0, -0.108, y))); } }
    hg.computeVertexNormals();
    const h = new THREE.Mesh(hg, M.face); h.position.y = 0.1; head.add(part(h, 'лицо'));
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.012, 16, 12), M.skin); nose.scale.set(0.9, 1, 1); nose.position.set(0, 0.085, 0.098); head.add(part(nose, 'лицо'));
    for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), M.skin); ear.scale.set(0.5, 1, 0.8); ear.position.set(s * 0.092, 0.095, 0); head.add(part(ear, 'кожа')); }
    // волосы: шапочка волос, чёлка, коса
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.104, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.6), M.hair); hairCap.scale.set(0.95, 1.08, 1.02); hairCap.position.set(0, 0.104, -0.008); hairCap.rotation.x = -0.95; head.add(part(hairCap, 'волосы'));
    for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.05, 4, 10), M.hair); const a = (i - 4) * 0.15; s.position.set(Math.sin(a) * 0.088, 0.16, Math.cos(a) * 0.086); s.rotation.set(0.55 + Math.abs(i - 4) * 0.02, 0, -a * 0.9); head.add(part(s, 'волосы')); }
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.09, 4, 10), M.hair); s.position.set(sd * (0.088 - i * 0.004), 0.1 - i * 0.012, 0.02 - i * 0.03); s.rotation.z = sd * 0.08; head.add(part(s, 'волосы')); }
    // шапка
    const hat = new THREE.Mesh(new THREE.SphereGeometry(0.113, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.5), M.knit); hat.scale.set(0.98, 1.12, 1.04); hat.position.set(0, 0.14, -0.014); hat.rotation.x = -0.3; head.add(part(hat, 'шапка'));
    const brim = new THREE.Mesh(fluff(new THREE.TorusGeometry(0.104, 0.024, 12, 64), 0.012, 17), M.fur); brim.position.set(0, 0.155, -0.012); brim.rotation.x = Math.PI / 2 - 0.3; brim.scale.set(1, 1.05, 1); head.add(part(brim, 'мех'));
    const pom = new THREE.Mesh(fluff(new THREE.IcosahedronGeometry(0.046, 5), 0.008, 19), M.fur); pom.position.set(0, 0.275, -0.06); head.add(part(pom, 'мех'));
    // коса
    const braid = joint('braid', head, 0, 0.09, -0.095);
    let prev = braid;
    for (let i = 0; i < 7; i++) {
      const seg = new THREE.Group(); seg.position.set(0, i ? -0.052 : 0, 0); prev.add(seg); J['braid' + i] = seg;
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.03 - i * 0.002, 20, 14), M.hair); lobe.scale.set(1, 1.25, 0.85); lobe.position.y = -0.026; lobe.rotation.z = (i % 2 ? 0.35 : -0.35); seg.add(part(lobe, 'волосы'));
      prev = seg;
    }
    const bow = new THREE.Group(); bow.position.y = -0.06; prev.add(bow);
    for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), M.bow); b.scale.set(1.2, 0.6, 0.4); b.position.x = s * 0.03; bow.add(part(b, 'бант')); }
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.06, 12), M.hair); tail.position.y = -0.05; tail.rotation.x = Math.PI; bow.add(part(tail, 'волосы'));
  }
  // руки
  for (const s of [-1, 1]) {
    const L = s < 0 ? 'l' : 'r';
    const sh = joint(L + 'Shoulder', chest, s * 0.155, 0.31, 0);
    const shBall = new THREE.Mesh(new THREE.SphereGeometry(0.05, 24, 16), M.sleeve); shBall.scale.set(1, 0.9, 1); sh.add(part(shBall, 'шубка'));
    sh.add(tapered(0.05, 0.042, 0.25, M.sleeve, 'шубка'));
    const el = joint(L + 'Elbow', sh, 0, -0.25, 0);
    el.add(tapered(0.043, 0.05, 0.2, M.sleeve, 'шубка'));
    const elb = new THREE.Mesh(new THREE.SphereGeometry(0.044, 20, 14), M.sleeve); el.add(part(elb, 'шубка'));
    const cuff = new THREE.Mesh(fluff(new THREE.TorusGeometry(0.045, 0.02, 10, 32), 0.01, 23 + s), M.fur); cuff.rotation.x = Math.PI / 2; cuff.position.y = -0.2; el.add(part(cuff, 'мех'));
    const hand = joint(L + 'Hand', el, 0, -0.225, 0);
    const mit = new THREE.Mesh(new THREE.SphereGeometry(0.04, 24, 16), M.mitten); mit.scale.set(0.8, 1.25, 0.55); mit.position.y = -0.035; hand.add(part(mit, 'варежки'));
    const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.03, 4, 10), M.mitten); th.position.set(-s * 0.0, -0.02, 0.025); th.rotation.x = 0.6; hand.add(part(th, 'варежки'));
  }
  // ноги
  for (const s of [-1, 1]) {
    const L = s < 0 ? 'l' : 'r';
    const hip = joint(L + 'Hip', pelvis, s * 0.075, -0.02, 0);
    hip.add(tapered(0.062, 0.046, 0.38, M.tights, 'колготки'));
    const knee = joint(L + 'Knee', hip, 0, -0.38, 0);
    knee.add(tapered(0.046, 0.034, 0.36, M.tights, 'колготки'));
    const ankle = joint(L + 'Ankle', knee, 0, -0.36, 0);
    // ботинок конька
    const boot = new THREE.Group(); ankle.add(boot);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.05, 0.13, 24), M.boot); shaft.position.y = 0.0; boot.add(part(shaft, 'коньки'));
    const foot = new THREE.Mesh(new RoundedBoxGeometry(0.085, 0.07, 0.2, 4, 0.03), M.boot); foot.position.set(0, -0.055, 0.04); boot.add(part(foot, 'коньки'));
    const furB = new THREE.Mesh(fluff(new THREE.TorusGeometry(0.05, 0.018, 10, 32), 0.01, 41 + s), M.fur); furB.rotation.x = Math.PI / 2; furB.position.y = 0.065; boot.add(part(furB, 'мех'));
    for (let k = 0; k < 4; k++) { const lace = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.004, 0.006), M.gold); lace.position.set(0, -0.03 + k * 0.025, 0.05 + (k < 1 ? 0.05 : 0)); boot.add(part(lace, 'коньки')); }
    // лезвие
    const bs = new THREE.Shape(); bs.moveTo(-0.11, 0); bs.lineTo(0.12, 0); bs.quadraticCurveTo(0.16, 0.005, 0.15, 0.03); bs.lineTo(0.135, 0.04); bs.lineTo(-0.1, 0.04); bs.quadraticCurveTo(-0.125, 0.02, -0.11, 0);
    const bg = new THREE.ExtrudeGeometry(bs, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.001, bevelSize: 0.001, bevelSegments: 1 }); bg.rotateY(-Math.PI / 2); bg.translate(0.003, 0, 0);
    const blade = new THREE.Mesh(bg, M.blade); blade.position.set(0, -0.125, 0.04); boot.add(part(blade, 'лезвия'));
    J[L + 'Boot'] = boot;
  }
  girl.userData.J = J; girl.userData.M = M;

  // ----- позы -----
  // p: {lean, lPush, rPush, armSpread, turn, bob, look} — все в радианах/долях
  girl.userData.pose = (p) => {
    const lean = p.lean ?? 0.18;
    // таз и корпус
    J.pelvis.rotation.set(lean * 0.5, p.twist ?? 0, (p.roll ?? 0) * 0.6);
    J.chest.rotation.set(lean * 0.5, -(p.twist ?? 0) * 0.6, -(p.roll ?? 0) * 0.3);
    J.skirt.rotation.set(-lean * 0.35 + (p.skirtX ?? 0), 0, (p.skirtZ ?? 0));
    J.head.rotation.set(-lean * 0.7 + (p.lookDown ?? 0), p.look ?? 0, (p.roll ?? 0) * -0.3);
    J.neck.rotation.set(0, 0, 0);
    // ноги: push 0..1 — нога отведена назад-в сторону и выпрямлена
    let supportBend = 0.0;
    for (const [L, s, push] of [['l', -1, p.lPush ?? 0], ['r', 1, p.rPush ?? 0]]) {
      const bend = (p.knee ?? 0.32) * (1 - push);
      J[L + 'Hip'].rotation.set(-bend * 0.9 - lean * 0.5 + push * 0.55, -s * push * 0.35, s * (0.04 + push * 0.32));
      J[L + 'Knee'].rotation.set(bend * 1.6 + push * 0.05, 0, 0);
      J[L + 'Ankle'].rotation.set(-bend * 0.7 + push * 0.25 + lean * 0.5, s * push * 0.4, -s * push * 0.15);
      if (push < 0.5) supportBend = Math.max(supportBend, bend);
    }
    // высота таза от согнутой опорной ноги
    const th = supportBend * 0.9 + lean * 0.5, kn = supportBend * 1.6;
    J.pelvis.position.y = 0.125 + 0.02 + 0.38 * Math.cos(th) + 0.36 * Math.cos(kn - th) + (p.bob ?? 0);
    // руки в стороны для равновесия
    const sp = p.armSpread ?? 0.42;
    for (const [L, s, sw] of [['l', -1, p.lArm ?? 0], ['r', 1, p.rArm ?? 0]]) {
      J[L + 'Shoulder'].rotation.set(-0.25 - sw, 0, s * (0.15 + sp));
      J[L + 'Elbow'].rotation.set(-0.7 - sw * 0.3, 0, s * 0.12);
      J[L + 'Hand'].rotation.set(0, 0, s * 0.2);
    }
    // коса качается с запаздыванием
    for (let i = 0; i < 7; i++) { const b = J['braid' + i]; b.rotation.set(0.12 + (p.braidX ?? 0) * (0.3 + i * 0.1), 0, (p.braidZ ?? 0) * (0.2 + i * 0.12)); }
  };
  girl.userData.pose({});
  return girl;
}
