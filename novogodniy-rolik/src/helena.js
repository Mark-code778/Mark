// Девочка: модель «Helena Red Dress» (Ameer Studio, CC BY 4.0, Sketchfab) + скелет, построенный кодом, + коньки.
// Модель приходит без скелета: суставы находим по геометрии, веса вершин считаем по расстоянию до костей.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

function segDist(p, a, b) { const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq())); return p.distanceTo(a.clone().addScaledVector(ab, t)); }

function buildSkate(M) {
  const boot = new THREE.Group();
  const part = (m, n) => { m.userData.vzPart = n; m.castShadow = true; m.receiveShadow = true; return m; };
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.054, 0.15, 24), M.boot); shaft.position.y = 0.0; boot.add(part(shaft, 'коньки'));
  const foot = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.075, 0.23, 4, 0.032), M.boot); foot.position.set(0, -0.06, 0.045); boot.add(part(foot, 'коньки'));
  const fur = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.017, 10, 32), M.fur); fur.rotation.x = Math.PI / 2; fur.position.y = 0.075; boot.add(part(fur, 'мех на коньках'));
  for (let k = 0; k < 4; k++) { const lace = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.004, 0.006), M.gold); lace.position.set(0, -0.035 + k * 0.026, 0.056 + (k < 1 ? 0.05 : 0)); boot.add(part(lace, 'коньки')); }
  const bs = new THREE.Shape(); bs.moveTo(-0.12, 0); bs.lineTo(0.13, 0); bs.quadraticCurveTo(0.175, 0.005, 0.165, 0.032); bs.lineTo(0.148, 0.042); bs.lineTo(-0.11, 0.042); bs.quadraticCurveTo(-0.135, 0.02, -0.12, 0);
  const bg = new THREE.ExtrudeGeometry(bs, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.001, bevelSize: 0.001, bevelSegments: 1 }); bg.rotateY(-Math.PI / 2); bg.translate(0.003, 0, 0);
  const blade = new THREE.Mesh(bg, M.blade); blade.position.set(0, -0.14, 0.045); boot.add(part(blade, 'лезвия'));
  return boot;
}

export async function buildHelena(url) {
  const gltf = await new GLTFLoader().loadAsync(url);
  const src = gltf.scene; src.updateMatrixWorld(true);
  const meshes = []; src.traverse(o => { if (o.isMesh) meshes.push(o); });
  // запекаем мировые матрицы в геометрию
  const parts = meshes.map((m, i) => { const g = m.geometry.clone(); g.applyMatrix4(m.matrixWorld); return { i, g, mat: m.material, name: (Array.isArray(m.material) ? m.material[0].name : m.material.name) || m.name }; });
  const box = new THREE.Box3(); parts.forEach(p => { p.g.computeBoundingBox(); box.union(p.g.boundingBox); });
  const kind = (n) => /shoes/.test(n) ? 'shoes' : /\.007_/.test(n) ? 'feet' : /hair/.test(n) ? 'hair' : /dress/.test(n) ? 'dress' : /nyx_top/.test(n) ? 'top' : /face|eyelash|eyeshadow/.test(n) ? 'face' : /\.005_/.test(n) ? 'legs' : 'body';
  parts.forEach(p => p.kind = kind(p.name));
  const pts = (k, f) => { const out = []; parts.filter(p => p.kind === k).forEach(p => { const a = p.g.attributes.position; for (let i = 0; i < a.count; i += 3) { const v = V(a.getX(i), a.getY(i), a.getZ(i)); if (!f || f(v)) out.push(v); } }); return out; };
  const centroid = (arr) => arr.reduce((s, v) => s.add(v), V(0, 0, 0)).divideScalar(Math.max(1, arr.length));
  const minY = box.min.y, maxY = box.max.y, H = maxY - minY;
  // суставы
  const feet = pts('feet'); const cx = centroid(feet).x;
  const footL = feet.filter(v => v.x < cx), footR = feet.filter(v => v.x >= cx);
  const topOf = (arr) => Math.max(...arr.map(v => v.y));
  const ankY = Math.min(topOf(footL), topOf(footR)) - 0.025;
  const ankL = centroid(footL.filter(v => v.y > ankY - 0.03)); ankL.y = ankY;
  const ankR = centroid(footR.filter(v => v.y > ankY - 0.03)); ankR.y = ankY;
  const legs = pts('legs');
  const slice = (arr, y, w = 0.025) => arr.filter(v => Math.abs(v.y - y) < w);
  const hipY = minY + 0.515 * H;
  const legAt = (y, side) => { const s = slice(legs, y).filter(v => side < 0 ? v.x < cx : v.x >= cx); return centroid(s); };
  const kneeY = lerpN(ankY, hipY, 0.5);
  const kneeL = legAt(kneeY, -1), kneeR = legAt(kneeY, 1);
  const hipL = legAt(hipY - 0.06, -1), hipR = legAt(hipY - 0.06, 1); hipL.y = hipR.y = hipY;
  const body = pts('body');
  const shY = minY + 0.815 * H;
  const torso = slice(body, shY - 0.05).filter(v => Math.abs(v.x - cx) < 0.25);
  const tW = Math.max(...torso.map(v => Math.abs(v.x - cx)));
  const shL = V(cx - Math.min(0.17, tW * 0.85), shY, centroid(torso).z), shR = V(cx + Math.min(0.17, tW * 0.85), shY, centroid(torso).z);
  const handL = body.filter(v => v.x < box.min.x + 0.12), handR = body.filter(v => v.x > box.max.x - 0.12);
  const wrL = centroid(handL.filter(v => v.x > box.min.x + 0.08)), wrR = centroid(handR.filter(v => v.x < box.max.x - 0.08));
  const tipL = centroid(handL.filter(v => v.x < box.min.x + 0.03)), tipR = centroid(handR.filter(v => v.x > box.max.x - 0.03));
  const elL = shL.clone().lerp(wrL, 0.5).add(V(0, 0, -0.015)), elR = shR.clone().lerp(wrR, 0.5).add(V(0, 0, -0.015));
  const pelvis = V(cx, hipY + 0.04, (hipL.z + hipR.z) / 2), spine = V(cx, lerpN(hipY, shY, 0.45), pelvis.z), chest = V(cx, shY - 0.1, shL.z);
  const neck = V(cx, shY + 0.06, shL.z - 0.01), head = V(cx, shY + 0.14, shL.z), top = V(cx, maxY, shL.z);
  const toeL = ankL.clone().add(V(0, -0.08, 0.12)), toeR = ankR.clone().add(V(0, -0.08, 0.12));
  function lerpN(a, b, t) { return a + (b - a) * t; }

  // кости (без поворотов: оси совпадают с миром, повороты считаем как в прошлой девочке)
  const J = {}; const bones = []; const segs = [];
  const mk = (name, pos, parent, end, side = 0) => { const b = new THREE.Bone(); b.name = name; const pw = parent ? parent.userData.w : V(0, 0, 0); b.position.copy(pos.clone().sub(pw)); b.userData.w = pos.clone(); if (parent) parent.add(b); J[name] = b; bones.push(b); segs.push({ a: pos, b: end, side, name }); return b; };
  const root = mk('root', V(cx, minY, pelvis.z), null, V(cx, minY + 0.01, pelvis.z)); segs.pop();
  mk('pelvis', pelvis, root, spine);
  mk('spine', spine, J.pelvis, chest);
  mk('chest', chest, J.spine, neck);
  mk('neck', neck, J.chest, head);
  mk('head', head, J.neck, top);
  for (const [L, s, sh, el, wr, tip, hp, kn, an, to] of [['l', -1, shL, elL, wrL, tipL, hipL, kneeL, ankL, toeL], ['r', 1, shR, elR, wrR, tipR, hipR, kneeR, ankR, toeR]]) {
    mk(L + 'Shoulder', sh, J.chest, el, s); mk(L + 'Elbow', el, J[L + 'Shoulder'], wr, s); mk(L + 'Hand', wr, J[L + 'Elbow'], tip, s);
    mk(L + 'Hip', hp, J.pelvis, kn, s); mk(L + 'Knee', kn, J[L + 'Hip'], an, s); mk(L + 'Ankle', an, J[L + 'Knee'], to, s);
  }
  const bi = Object.fromEntries(bones.map((b, i) => [b.name, i]));

  const girl = new THREE.Group(); girl.name = 'girl'; girl.userData.vz = 'Девочка';
  const inner = new THREE.Group(); girl.add(inner);
  inner.add(root); girl.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones); // обратные матрицы — из позы покоя
  const armReach = (v, s) => s < 0 ? v.x < shL.x + 0.03 : v.x > shR.x - 0.03;
  const partName = { face: 'лицо', hair: 'волосы', dress: 'платье', top: 'платье', body: 'кожа', legs: 'кожа' };
  for (const p of parts) {
    if (p.kind === 'shoes' || p.kind === 'feet') continue;
    const a = p.g.attributes.position, n = a.count;
    const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    const v = V(0, 0, 0);
    for (let i = 0; i < n; i++) {
      v.set(a.getX(i), a.getY(i), a.getZ(i));
      let cand = [];
      if (p.kind === 'face') cand = [['head', 1]];
      else if (p.kind === 'hair') { const t = Math.max(0, Math.min(1, (v.y - (shY - 0.12)) / 0.2)); cand = [['head', 0.05 + t], ['neck', 0.3 * (1 - t)], ['chest', (1 - t)]]; }
      else {
        const ws = [];
        for (const s of segs) {
          if (s.side !== 0) {
            const arm = /Shoulder|Elbow|Hand/.test(s.name);
            if (arm && !armReach(v, s.side)) continue;
            if (!arm && (s.side < 0 ? v.x > cx + 0.02 : v.x < cx - 0.02)) continue;
            if (!arm && v.y > hipY + 0.06) continue;
          } else if (v.y < hipY - 0.1 && s.name !== 'pelvis') continue;
          const d = segDist(v, s.a, s.b) + 0.004; ws.push([s.name, 1 / Math.pow(d, 4)]);
        }
        ws.sort((x, y) => y[1] - x[1]); cand = ws.slice(0, 3);
        if (p.kind === 'dress' && v.y < hipY) { const k = Math.max(0, Math.min(1, (hipY - v.y) / 0.2)); const tot = cand.reduce((s, c) => s + c[1], 0); cand = cand.map(([nm, w]) => [nm, w / tot * (1 - 0.55 * (1 - k * 0.4))]); cand.push(['pelvis', 0.55 * (1 - k * 0.4)]); }
      }
      // свести одинаковые и оставить 4
      const m = new Map(); cand.forEach(([nm, w]) => m.set(nm, (m.get(nm) || 0) + w));
      const arr = [...m.entries()].sort((x, y) => y[1] - x[1]).slice(0, 4); const tot = arr.reduce((s, c) => s + c[1], 0) || 1;
      arr.forEach(([nm, w], k) => { si[i * 4 + k] = bi[nm]; sw[i * 4 + k] = w / tot; });
    }
    p.g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
    p.g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    const mats = Array.isArray(p.mat) ? p.mat : [p.mat];
    mats.forEach(mt => { if (p.kind === 'hair') { mt.alphaTest = 0.4; mt.transparent = false; } if (mt.map) mt.map.anisotropy = 4; });
    const sm = new THREE.SkinnedMesh(p.g, p.mat); sm.castShadow = true; sm.receiveShadow = true; sm.frustumCulled = false;
    sm.userData.vzPart = partName[p.kind] || 'кожа';
    sm.bind(skeleton, new THREE.Matrix4()); inner.add(sm);
  }
  // коньки на щиколотках
  const M = {
    boot: new THREE.MeshPhysicalMaterial({ color: 0xf7f4ef, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
    blade: new THREE.MeshStandardMaterial({ color: 0xdfe4ea, metalness: 1, roughness: 0.15 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xe2b85c, metalness: 1, roughness: 0.25 }),
    fur: new THREE.MeshPhysicalMaterial({ color: 0xf6f3ee, roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.7 }),
  };
  for (const L of ['l', 'r']) { const sk = buildSkate(M); J[L + 'Ankle'].add(sk); J[L + 'Boot'] = sk; }
  // земля: низ лезвия на y = 0
  inner.position.set(-cx, -(ankY - 0.14), -pelvis.z); // кости в координатах модели: низ лезвия на y = 0

  // ---- позы (те же параметры, что у прошлой девочки) ----
  const restAbd = { l: Math.atan2(Math.abs(wrL.x - shL.x), shL.y - wrL.y), r: Math.atan2(Math.abs(wrR.x - shR.x), shR.y - wrR.y) };
  const Lt = (hipL.distanceTo(kneeL) + hipR.distanceTo(kneeR)) / 2, Ls = (kneeL.distanceTo(ankL) + kneeR.distanceTo(ankR)) / 2;
  girl.userData.J = J;
  girl.userData.pose = (p) => {
    const lean = p.lean ?? 0.18;
    J.pelvis.rotation.set(lean * 0.4, p.twist ?? 0, (p.roll ?? 0) * 0.6);
    J.spine.rotation.set(lean * 0.3, -(p.twist ?? 0) * 0.3, -(p.roll ?? 0) * 0.15);
    J.chest.rotation.set(lean * 0.2, -(p.twist ?? 0) * 0.3, -(p.roll ?? 0) * 0.15);
    J.neck.rotation.set(-lean * 0.3, (p.look ?? 0) * 0.35, 0);
    J.head.rotation.set(-lean * 0.4 + (p.lookDown ?? 0), (p.look ?? 0) * 0.65, (p.roll ?? 0) * -0.3);
    let supportBend = 0;
    for (const [L, s, push] of [['l', -1, p.lPush ?? 0], ['r', 1, p.rPush ?? 0]]) {
      const bend = (p.knee ?? 0.32) * (1 - push);
      J[L + 'Hip'].rotation.set(-bend * 0.9 - lean * 0.4 + push * 0.55, -s * push * 0.35, s * (push * 0.3));
      J[L + 'Knee'].rotation.set(bend * 1.6 + push * 0.05, 0, 0);
      J[L + 'Ankle'].rotation.set(-bend * 0.7 + push * 0.25 + lean * 0.4, s * push * 0.4, -s * push * 0.15);
      if (push < 0.5) supportBend = Math.max(supportBend, bend);
    }
    const th = supportBend * 0.9 + lean * 0.4, kn = supportBend * 1.6;
    J.pelvis.position.y = J.pelvis.userData.restY + (Lt * Math.cos(th) + Ls * Math.cos(kn - th) - (Lt + Ls)) + (p.bob ?? 0);
    const sp = p.armSpread ?? 0.42;
    for (const [L, s, sw] of [['l', -1, p.lArm ?? 0], ['r', 1, p.rArm ?? 0]]) {
      J[L + 'Shoulder'].rotation.set(-0.25 - sw, 0, s * (0.15 + sp) - s * restAbd[L]);
      J[L + 'Elbow'].rotation.set(-0.45 - sw * 0.3, 0, s * 0.1);
      J[L + 'Hand'].rotation.set(0, 0, s * 0.15);
    }
  };
  J.pelvis.userData.restY = J.pelvis.position.y;
  girl.userData.pose({});
  girl.userData.height = maxY - ankY + 0.14;
  return girl;
}
