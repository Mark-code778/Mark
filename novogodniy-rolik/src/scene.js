// Сцена ролика «С новым наступающим!»: зимний пруд в синий час, девочка на коньках, нарядная ёлка на льду.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { buildTree, buildGirl, rng, clamp, smooth, smoother } from './heroes.js';
import { buildHelena } from './helena.js';

const FPS = 30, FRAMES = 300, W = 1920, H = 1080;
const lerp = (a, b, t) => a + (b - a) * t;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const noise = new ImprovedNoise();
const n1 = (x, s = 0) => noise.noise(x, s * 7.13, 0.5);

// музыкальные доли (156,6 уд/мин): события стоят на них
const BEAT = 0.382, BEAT0 = 0.36;
export const T = { rise: 1.506, ice: 3.034, orbit: 4.18, flash: 7.618, title: 8.382, titleFull: 9.146 };

// ---------- настройки (1 = как задумано) ----------
export const st = {
  exposure: 1, fog: 1, snowfall: 1, treeLights: 1, starGlow: 1, sunset: 1, bloom: 1, dof: 1, vignette: 1, grain: 1,
  iceShine: 1, lamps: 1, warmth: 1,
  text: 'С наступающим\nНовым годом!', font: 'Lobster', size: 1,
};

export async function createScene(opts = {}) {
  const base = opts.base || './';
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.width = '100%'; renderer.domElement.style.height = 'auto';

  const scene = new THREE.Scene();
  const FOG = new THREE.Color(0x56638f);
  scene.fog = new THREE.FogExp2(FOG, 0.016);

  // ---------- небо ----------
  const sunDir = V(-0.5, 0.06, -0.86).normalize();
  const skyU = { sunDir: { value: sunDir }, sunset: { value: 1 }, warm: { value: 0 }, time: { value: 0 } };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize((modelMatrix*vec4(position,1.)).xyz - cameraPosition); gl_Position = projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `uniform vec3 sunDir; uniform float sunset, warm, time; varying vec3 vDir;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164)))*43758.5453); }
      void main(){ vec3 d = normalize(vDir); float y = d.y;
        vec3 zen = vec3(0.025,0.045,0.12), mid = vec3(0.12,0.17,0.34), hor = vec3(0.34,0.38,0.55);
        vec3 c = mix(hor, mid, smoothstep(0.0,0.25,y)); c = mix(c, zen, smoothstep(0.2,0.8,y));
        float s = max(dot(normalize(vec3(d.x,0.,d.z)), normalize(vec3(sunDir.x,0.,sunDir.z))),0.);
        float band = exp(-max(y,0.)*9.) * pow(s, 3.);
        c += sunset*band*vec3(1.1,0.48,0.24)*0.75*smoothstep(-0.01,0.05,y) + sunset*exp(-max(y,0.)*4.)*pow(s,8.)*vec3(0.9,0.35,0.35)*0.5;
        c = mix(c, c*vec3(1.08,0.98,0.9), warm*0.4);
        // звёзды
        vec3 q = floor(d*420.); float st = step(0.9965, h(q)) * smoothstep(0.12,0.5,y);
        c += st * (0.5 + 0.5*sin(time*3. + h(q+1.)*30.)) * vec3(0.8,0.85,1.0) * 0.9;
        // луна
        vec3 md = normalize(vec3(0.55,0.42,0.72)); float m = dot(d, md);
        c += smoothstep(0.99955,0.99965,m)*vec3(1.6,1.55,1.4) + pow(max(m,0.),900.)*vec3(0.25,0.28,0.35);
        if (y < 0.) c = mix(c, hor*0.8, smoothstep(0.,-0.1,y));
        gl_FragColor = vec4(c,1.); }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), skyMat); sky.userData.vz = 'Небо'; sky.frustumCulled = false; scene.add(sky);

  // окружение для отражений из того же неба + тёплые пятна огней
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), skyMat.clone()));
  envScene.children[0].material.uniforms = { sunDir: { value: sunDir }, sunset: { value: 1 }, warm: { value: 0 }, time: { value: 0 } };
  const snowFloor = new THREE.Mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: 0x6a7698 })); snowFloor.rotation.x = -Math.PI / 2; snowFloor.position.y = -1; envScene.add(snowFloor);
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.8, 0.8), side: THREE.DoubleSide })); const a = i / 6 * Math.PI * 2; b.position.set(Math.cos(a) * 6, 0.5, Math.sin(a) * 6); b.lookAt(0, 0.5, 0); envScene.add(b); }
  scene.environment = pmrem.fromScene(envScene, 0.02).texture; scene.environmentIntensity = 0.55;

  // ---------- свет ----------
  const hemi = new THREE.HemisphereLight(0x7d93cc, 0x2c3352, 0.75); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xff9a6a, 1.5); sun.position.copy(sunDir).multiplyScalar(60);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 140 }); sun.shadow.radius = 3;
  scene.add(sun); scene.add(sun.target);
  const moon = new THREE.DirectionalLight(0x9db5ff, 0.45); moon.position.set(35, 30, 45); scene.add(moon);

  // ---------- снег и лёд ----------
  const RINK = 7.2, POND = 26;
  const segDist = (x, z, ax, az, bx, bz) => { const vx = bx - ax, vz = bz - az; const t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)); return Math.hypot(x - ax - vx * t, z - az - vz * t); };
  const snowH = (x, z) => {
    const r = Math.hypot(x, z);
    const drift = (n1(x * 0.22, z * 0.22) * 0.5 + 0.5) * 0.16 + Math.max(0, n1(x * 0.07 + 3, z * 0.09)) * 0.45;
    const bank = smooth(POND - 1, POND + 3, r) * (0.55 + 0.6 * (n1(x * 0.05, z * 0.05) * 0.5 + 0.5));
    const hills = smooth(30, 70, r) * (2 + 6 * (n1(x * 0.02 + 9, z * 0.02) * 0.5 + 0.5));
    const onIce = smooth(RINK - 0.15, RINK + 0.45, r);
    const track = smooth(0.5, 1.8, segDist(x, z, -2.8, 21, 1.2, 7.0));
    return (drift * 0.45 * track * onIce + bank + hills) - (1 - onIce) * 0.05 + 0.015 * onIce;
  };
  const sg = new THREE.PlaneGeometry(240, 240, 360, 360); sg.rotateX(-Math.PI / 2);
  { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const r = Math.hypot(x, z); const k = r < 30 ? 1 : 1; p.setY(i, snowH(x * k, z * k)); } sg.computeVertexNormals(); }
  const snowNorm = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); const img = g.createImageData(512, 512); const r = rng(77);
    const hgt = new Float32Array(512 * 512); for (let i = 0; i < hgt.length; i++) hgt[i] = r();
    for (let k = 0; k < 2; k++) { const t = hgt.slice(); for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) { let s = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += t[((y + dy + 512) % 512) * 512 + (x + dx + 512) % 512]; hgt[y * 512 + x] = s / 9; } }
    for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) { const i = y * 512 + x; const dx = hgt[y * 512 + (x + 1) % 512] - hgt[i], dy = hgt[((y + 1) % 512) * 512 + x] - hgt[i];
      img.data[i * 4] = 128 + dx * 900; img.data[i * 4 + 1] = 128 + dy * 900; img.data[i * 4 + 2] = 255; img.data[i * 4 + 3] = 255; }
    g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(70, 70); return t; })();
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xe6ecf7, roughness: 0.82, normalMap: snowNorm, normalScale: new THREE.Vector2(0.6, 0.6) });
  const glitter = { value: 1 };
  snowMat.onBeforeCompile = (sh) => {
    sh.uniforms.glitter = glitter;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP = (modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform float glitter;\nfloat gh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 cell = floor(vWP*vec3(110.,110.,110.)); float r = gh(cell);
          vec3 vd = normalize(cameraPosition - vWP); float tw = gh(cell + floor(vd*14.));
          float dd = length(cameraPosition - vWP); float s = step(0.993, r) * step(0.55, tw) * smoothstep(40., 4., dd) * smoothstep(1.2, 3.5, dd);
          totalEmissiveRadiance += vec3(0.9,0.95,1.0) * s * 2.2 * glitter; }`);
  };
  const snow = new THREE.Mesh(sg, snowMat); snow.receiveShadow = true; snow.userData.vz = 'Снег'; scene.add(snow);

  // лёд: зеркало + матовая плёнка с царапинами
  const mirror = new Reflector(new THREE.CircleGeometry(RINK + 0.35, 96), { textureWidth: 1024, textureHeight: 576, color: 0x9aa7bb, clipBias: 0.003 });
  mirror.rotation.x = -Math.PI / 2; mirror.position.y = 0.0; mirror.userData.vz = 'Лёд'; scene.add(mirror);
  const scratch = (() => { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, 1024, 1024); const r = rng(13);
    g.lineCap = 'round'; for (let i = 0; i < 520; i++) { const x = r() * 1024, y = r() * 1024, a = r() * 6.28, l = 30 + r() * 220, cv = (r() - 0.5) * 0.02; g.strokeStyle = `rgba(${200 + r() * 55 | 0},${200 + r() * 55 | 0},${200 + r() * 55 | 0},${0.15 + r() * 0.35})`; g.lineWidth = 0.6 + r() * 1.4; g.beginPath(); g.moveTo(x, y); let px = x, py = y, aa = a; for (let k = 0; k < 10; k++) { aa += cv * 10; px += Math.cos(aa) * l / 10; py += Math.sin(aa) * l / 10; g.lineTo(px, py); } g.stroke(); }
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.25})`; g.fillRect(r() * 1024, r() * 1024, 2, 2); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6); return t; })();
  const iceMat = new THREE.MeshPhysicalMaterial({ color: 0x9fb6d2, roughness: 0.35, roughnessMap: scratch, metalness: 0, transparent: true, opacity: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3, alphaMap: scratch, depthWrite: false, specularIntensity: 0.25 });
  const iceFilm = new THREE.Mesh(new THREE.CircleGeometry(RINK + 0.35, 96), iceMat); iceFilm.rotation.x = -Math.PI / 2; iceFilm.position.y = 0.004; iceFilm.receiveShadow = true; iceFilm.userData.vz = 'Лёд'; scene.add(iceFilm);

  // ---------- лес ----------
  {
    const parts = [], snowParts = [];
    const jag = (g, amt, sd) => { const p = g.attributes.position, rr = rng(sd); for (let i = 0; i < p.count; i++) { const y = p.getY(i); const x = p.getX(i), z = p.getZ(i); const rad = Math.hypot(x, z); if (rad > 0.01) { const k = 1 + (rr() - 0.5) * amt; p.setX(i, x * k); p.setZ(i, z * k); p.setY(i, y - (rr()) * amt * 0.2); } } g.computeVertexNormals(); return g; };
    for (let k = 0; k < 11; k++) { const r = 1 - k * 0.085, y = 0.08 + k * 0.083; const c = jag(new THREE.ConeGeometry(r * 0.3, 0.2, 16, 2, true), 0.45, k + 1); c.rotateY(k * 0.7); c.translate(0, y, 0); parts.push(c.toNonIndexed ? c : c); const s = jag(new THREE.ConeGeometry(r * 0.24, 0.08, 16, 1, true), 0.5, k + 50); s.rotateY(k * 0.7 + 0.2); s.translate(0, y + 0.07, 0); snowParts.push(s); }
    const merge = (arr) => { const g = new THREE.BufferGeometry(); let pos = [], idx = [], off = 0; for (const a of arr) { const ni = a.index ? a.index.array : null; const p = a.attributes.position.array; pos.push(...p); if (ni) idx.push(...Array.from(ni, v => v + off)); off += p.length / 3; } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    const tg = merge(parts), sg2 = merge(snowParts);
    const N = 320, r = rng(31);
    const tm = new THREE.InstancedMesh(tg, new THREE.MeshStandardMaterial({ color: 0x1d3a2b, roughness: 0.95 }), N);
    const sm = new THREE.InstancedMesh(sg2, new THREE.MeshStandardMaterial({ color: 0xc9d3e6, roughness: 0.9 }), N);
    const o = new THREE.Object3D(); const col = new THREE.Color();
    for (let i = 0; i < N; i++) {
      let x, z, rr; do { const a = r() * Math.PI * 2; rr = 31 + Math.pow(r(), 0.8) * 70; x = Math.cos(a) * rr; z = Math.sin(a) * rr; } while (false);
      const h = 6 + r() * 9 + rr * 0.04; o.position.set(x, snowH(x, z) - 0.3, z); o.rotation.set((r() - 0.5) * 0.05, r() * 6, (r() - 0.5) * 0.05); o.scale.set(h * (0.75 + r() * 0.3), h, h * (0.75 + r() * 0.3)); o.updateMatrix();
      tm.setMatrixAt(i, o.matrix); sm.setMatrixAt(i, o.matrix); col.setHSL(0.38 + r() * 0.05, 0.3, 0.07 + r() * 0.05); tm.setColorAt(i, col);
    }
    tm.castShadow = true; sm.castShadow = true; tm.receiveShadow = sm.receiveShadow = true;
    tm.userData.vz = 'Лес'; sm.userData.vz = 'Лес'; sm.userData.vzPart = 'снег'; tm.userData.vzPart = 'ели'; scene.add(tm, sm);
  }

  // ---------- фонари у пруда ----------
  const lamps = [];
  for (const [x, z, a] of [[-7.4, 7.2, 0.6], [8.6, -5.4, 2.4], [-9.8, -6.5, -0.9]]) {
    const g = new THREE.Group(); g.userData.vz = 'Фонари'; const y0 = snowH(x, z);
    const iron = new THREE.MeshStandardMaterial({ color: 0x1b1d22, metalness: 1, roughness: 0.45 });
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 2.8, 16), iron); post.position.y = 1.4; post.castShadow = true; g.add(post);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.18, 6), iron); cap.position.y = 3.17; g.add(cap);
    const capSnow = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 8, 0, 6.3, 0, 1.2), new THREE.MeshStandardMaterial({ color: 0xe8edf6, roughness: 0.9 })); capSnow.scale.y = 0.45; capSnow.position.y = 3.24; g.add(capSnow);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.32, 6), new THREE.MeshStandardMaterial({ color: 0x221a10, emissive: 0xffa040, emissiveIntensity: 3 })); glass.position.y = 2.95; g.add(glass);
    const frame = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.34, 6, 1, true), new THREE.MeshStandardMaterial({ color: 0x1b1d22, metalness: 1, roughness: 0.4, wireframe: true })); frame.position.y = 2.95; g.add(frame);
    const pl = new THREE.PointLight(0xffa24a, 2.2, 9, 1.8); pl.position.y = 2.9; g.add(pl);
    g.position.set(x, y0 - 0.05, z); g.rotation.y = a; scene.add(g); lamps.push({ glass, pl });
  }

  // ---------- герои ----------
  const tree = buildTree(); scene.add(tree);
  const girl = opts.girlUrl === false ? buildGirl() : await buildHelena(opts.girlUrl || base + 'modeli/helena.glb'); scene.add(girl);
  girl.traverse(o => { if (o.isMesh) { o.castShadow = true; } });

  // путь девочки
  const path = new THREE.CatmullRomCurve3([V(-2.6, 0, 18.5), V(-0.8, 0, 12), V(1.2, 0, 7), V(3.4, 0, 3.0), V(4.2, 0, -0.6), V(2.6, 0, -3.6), V(-0.6, 0, -4.4), V(-3.4, 0, -2.8), V(-4.3, 0, 0.4), V(-4.6, 0, 2.3), V(-4.6, 0, 3.6)], false, 'centripetal');
  const PL = path.getLength();
  const T_STOP = 8.55;
  const speedAt = (t) => t < T.ice ? 4.2 : t < 5.2 ? lerp(4.2, 5.0, smooth(T.ice, 3.6, t)) : lerp(5.0, 0, smooth(5.2, T_STOP, t));
  const groundY = (x, z) => Math.max(0, snowH(x, z));
  const S = []; { let s = 0; for (let i = 0; i <= 1000; i++) { const t = i / 1000 * 10; S.push(s); s += speedAt(t) * 0.01; } }
  const Smax = S[Math.round(T_STOP * 100)];
  const sAt = (t) => { const f = clamp(t / 10) * 1000, i = Math.min(999, Math.floor(f)); return Math.min(1, lerp(S[i], S[i + 1], f - i) / Smax); };
  const girlState = (t) => {
    const u = sAt(t), p = path.getPointAt(u), tan = path.getTangentAt(Math.min(0.999, u));
    const tan2 = path.getTangentAt(Math.min(0.999, u + 0.01));
    const curv = (Math.atan2(tan2.x, tan2.z) - Math.atan2(tan.x, tan.z));
    return { p, tan, heading: Math.atan2(tan.x, tan.z), curv, speed: speedAt(t) * (t < T_STOP ? 1 : 0) };
  };

  // ---------- снегопад ----------
  const flakeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const FL = 9000, flakes = new Float32Array(FL * 3), flakeSeed = []; { const r = rng(55); for (let i = 0; i < FL; i++) flakeSeed.push([r() * 70 - 35, r() * 16, r() * 70 - 30, 0.6 + r() * 0.9, r() * 10, r()]); }
  const flakeGeo = new THREE.BufferGeometry(); flakeGeo.setAttribute('position', new THREE.BufferAttribute(flakes, 3));
  const flakeMat = new THREE.PointsMaterial({ map: flakeTex, size: 0.045, transparent: true, depthWrite: false, color: 0xdfe8ff, opacity: 0.9 });
  const snowfall = new THREE.Points(flakeGeo, flakeMat); snowfall.frustumCulled = false; snowfall.userData.vz = 'Снегопад'; scene.add(snowfall);
  const bigFlakes = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ map: flakeTex, size: 0.11, transparent: true, depthWrite: false, color: 0xeef2ff, opacity: 0.85 }));
  const BF = 700, bigPos = new Float32Array(BF * 3); bigFlakes.geometry.setAttribute('position', new THREE.BufferAttribute(bigPos, 3)); bigFlakes.frustumCulled = false; bigFlakes.userData.vz = 'Снегопад'; scene.add(bigFlakes);
  const updateSnow = (t, camPos) => {
    const amt = st.snowfall;
    for (let i = 0; i < FL; i++) { const [x, y, z, v, ph] = flakeSeed[i]; const yy = ((y - v * t * 0.9) % 16 + 16) % 16;
      flakes[i * 3] = x + Math.sin(t * 0.7 + ph) * 0.4 + t * 0.35; flakes[i * 3 + 1] = i < FL * amt ? yy - 0.5 : -50; flakes[i * 3 + 2] = z + Math.cos(t * 0.5 + ph) * 0.3; }
    flakeGeo.attributes.position.needsUpdate = true;
    // крупные хлопья у камеры
    for (let i = 0; i < BF; i++) { const s = flakeSeed[i]; const bx = (s[0] / 70) * 12, by = s[1] / 16 * 6, bz = (s[2] / 70) * 12;
      const yy = ((by - s[3] * t * 0.6) % 6 + 6) % 6 - 3;
      const px = ((bx + Math.sin(t * 0.9 + s[4]) * 0.3 - camPos.x) % 12 + 18) % 12 - 6, pz = ((bz - camPos.z) % 12 + 18) % 12 - 6;
      bigPos[i * 3] = camPos.x + px; bigPos[i * 3 + 1] = i < BF * amt ? camPos.y + yy : -50; bigPos[i * 3 + 2] = camPos.z + pz; }
    bigFlakes.geometry.attributes.position.needsUpdate = true;
  };

  // ---------- снежная пыль и ледяная крошка из-под коньков ----------
  const SPRAY = 2600; const sprayPos = new Float32Array(SPRAY * 3);
  const sprayGeo = new THREE.BufferGeometry(); sprayGeo.setAttribute('position', new THREE.BufferAttribute(sprayPos, 3));
  const spray = new THREE.Points(sprayGeo, new THREE.PointsMaterial({ map: flakeTex, size: 0.035, transparent: true, depthWrite: false, color: 0xf2f6ff, opacity: 0.85 }));
  spray.frustumCulled = false; spray.userData.vz = 'Снежная пыль'; scene.add(spray);
  const emitters = []; // {t, pos, dir}
  { const r = rng(91); for (let k = 0; k < 40; k++) { // каждый толчок — на долю
      const te = BEAT0 + k * BEAT; if (te > T_STOP - 0.2) break; const side = k % 2 ? 1 : -1; emitters.push({ te, side, strength: te < T.ice ? 1 : 0.45 }); } }
  const sprayRnd = []; { const r = rng(92); for (let i = 0; i < SPRAY; i++) sprayRnd.push([r(), r(), r(), r(), r()]); }
  const updateSpray = (t) => {
    const per = Math.floor(SPRAY / emitters.length);
    emitters.forEach((e, ei) => {
      const gs = girlState(e.te); const right = V(Math.cos(gs.heading), 0, -Math.sin(gs.heading));
      const origin = gs.p.clone().addScaledVector(right, e.side * 0.16).addScaledVector(gs.tan, -0.15);
      for (let k = 0; k < per; k++) { const i = ei * per + k, rr = sprayRnd[i]; const dt = t - e.te - rr[4] * 0.08; const life = 0.5 + rr[3] * 0.7;
        if (dt < 0 || dt > life) { sprayPos[i * 3 + 1] = -50; continue; }
        const sp = (1.2 + rr[0] * 2.2) * e.strength; const ang = (rr[1] - 0.5) * 1.6;
        const dir = right.clone().multiplyScalar(e.side * Math.cos(ang) * 0.8).addScaledVector(gs.tan, -0.6 + Math.sin(ang) * 0.4);
        const drag = (1 - Math.exp(-dt * 3)) / 3;
        sprayPos[i * 3] = origin.x + dir.x * sp * drag; sprayPos[i * 3 + 2] = origin.z + dir.z * sp * drag;
        sprayPos[i * 3 + 1] = Math.max(0.01, 0.02 + (0.9 + rr[2] * 1.6) * e.strength * drag - 1.2 * dt * dt); }
    });
    sprayGeo.attributes.position.needsUpdate = true;
  };

  // ---------- искры звезды → надпись ----------
  const SPK = 1400, spkPos = new Float32Array(SPK * 3), spkCol = new Float32Array(SPK * 3);
  const spkGeo = new THREE.BufferGeometry(); spkGeo.setAttribute('position', new THREE.BufferAttribute(spkPos, 3)); spkGeo.setAttribute('color', new THREE.BufferAttribute(spkCol, 3));
  const sparks = new THREE.Points(spkGeo, new THREE.PointsMaterial({ map: flakeTex, size: 0.05, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: true }));
  sparks.frustumCulled = false; sparks.userData.vz = 'Искры'; scene.add(sparks);
  const spkRnd = []; { const r = rng(17); for (let i = 0; i < SPK; i++) { const u = r() * 2 - 1, a = r() * 6.283; const s = Math.sqrt(1 - u * u); spkRnd.push([V(s * Math.cos(a), u, s * Math.sin(a)), 0.8 + r() * 2.6, r(), r()]); } }
  let textTargets = [];

  // ---------- надпись ----------
  const fonts = {};
  const fontFiles = { 'Lobster': 'Lobster.ttf', 'Marck Script': 'MarckScript.ttf', 'Pacifico': 'Pacifico.ttf', 'Yeseva One': 'YesevaOne.ttf', 'Prata': 'Prata.ttf' };
  const fontData = opts.fontData || {};
  const loadFont = async (name) => {
    if (fonts[name]) return fonts[name];
    let buf = fontData[name]; if (typeof buf === 'string') buf = await (await fetch(buf)).arrayBuffer();
    if (!buf) buf = await (await fetch(base + 'fonts/' + fontFiles[name])).arrayBuffer();
    fonts[name] = new Font(new TTFLoader().parse(buf)); return fonts[name]; };
  const addFont = (name, data) => { fonts[name] = new Font(new TTFLoader().parse(data)); };
  const title = new THREE.Group(); title.userData.vz = 'Надпись'; scene.add(title);
  const titleMat = new THREE.MeshPhysicalMaterial({ color: 0xf1c66a, metalness: 1, roughness: 0.2, emissive: 0xffb050, emissiveIntensity: 0, clearcoat: 1, clearcoatRoughness: 0.1, transparent: true, opacity: 0 });
  const titleSide = new THREE.MeshPhysicalMaterial({ color: 0xa8742c, metalness: 1, roughness: 0.32, transparent: true, opacity: 0 });
  let letters = [];
  const rebuild = async () => {
    const font = await loadFont(st.font);
    title.clear(); letters = [];
    const lines = st.text.split('\n'); const size = 0.56 * st.size, lh = size * 1.3;
    const all = [];
    lines.forEach((line, li) => {
      const chars = [...line]; let x = 0; const geos = [];
      for (const ch of chars) { if (ch === ' ') { x += size * 0.32; continue; }
        const g = new TextGeometry(ch, { font, size, depth: size * 0.16, curveSegments: 6, bevelEnabled: true, bevelThickness: size * 0.03, bevelSize: size * 0.018, bevelSegments: 3 });
        g.computeBoundingBox(); const bb = g.boundingBox; const adv = (font.data.glyphs[ch]?.ha ?? (bb.max.x - bb.min.x) / size * font.data.resolution) * size / font.data.resolution;
        geos.push({ g, x }); x += adv; }
      const width = x;
      geos.forEach(({ g, x: gx }) => { const m = new THREE.Mesh(g, [titleMat, titleSide]); m.position.set(gx - width / 2, -li * lh + (lines.length - 1) * lh / 2, 0); m.castShadow = false; title.add(m); all.push(m); });
    });
    letters = all;
    // точки на буквах для искр
    textTargets = []; const r = rng(3);
    title.updateMatrixWorld(true);
    for (let i = 0; i < SPK; i++) { const m = letters[i % Math.max(1, letters.length)]; if (!m) break; const p = m.geometry.attributes.position; const k = Math.floor(r() * p.count); const v = V(p.getX(k), p.getY(k), p.getZ(k)).applyMatrix4(m.matrixWorld); textTargets.push({ v, li: letters.indexOf(m) }); }
  };
  title.position.set(0, 1.05, 4.6);
  title.userData.vzKnobs = [
    { name: 'Текст', type: 'text', get: () => st.text, set: (v) => { st.text = v; return rebuild(); } },
    { name: 'Шрифт', type: 'font', options: Object.keys(fontFiles), system: opts.systemFonts === false ? undefined : './fonts/system.json',
      get: () => st.font, set: async (v, data) => { const prev = st.font; try { if (data) addFont(v, data); st.font = v; await rebuild(); } catch (e) { st.font = prev; await rebuild(); throw e; } } },
    { name: 'Размер', type: 'range', min: 0.5, max: 2, step: 0.05, get: () => st.size, set: (v) => { st.size = v; return rebuild(); } },
  ];
  await rebuild();

  // ---------- камера ----------
  const camera = new THREE.PerspectiveCamera(40, W / H, 0.03, 600);
  camera.filmGauge = 36;
  const girlUp = (t, h) => { const g = girlState(t); return g.p.clone().add(V(0, h, 0)); };
  const stages = [
    { from: -1, to: 1.62, f: (t) => { const g = girlState(t); const right = V(Math.cos(g.heading), 0, -Math.sin(g.heading)); const u = smoother(0, 1.6, t);
        return { pos: g.p.clone().addScaledVector(g.tan, -2.5 + u * 0.3).addScaledVector(right, 0.95 + u * 0.15).add(V(0, 0.4 + u * 0.25, 0)), look: g.p.clone().addScaledVector(g.tan, 0.6).add(V(0, 0.8 + u * 0.1, 0)), focal: 24, focus: g.p.clone().add(V(0, 0.5, 0)) }; } },
    { from: 1.3, to: 3.2, f: (t) => { const g = girlState(t); const right = V(Math.cos(g.heading), 0, -Math.sin(g.heading)); const u = smoother(1.3, 3.2, t);
        return { pos: g.p.clone().addScaledVector(right, lerp(1.1, 0.75, u)).addScaledVector(g.tan, lerp(-2.2, -2.7, u)).add(V(0, lerp(0.65, 1.35, u), 0)), look: g.p.clone().add(V(0, 0.85, 0)).lerp(V(0, 2.0, 0), 0.12 + u * 0.3), focal: 28, focus: g.p.clone().add(V(0, 0.9, 0)) }; } },
    { from: 2.85, to: 4.45, f: (t) => { const g = girlState(t); const right = V(Math.cos(g.heading), 0, -Math.sin(g.heading)); const u = smoother(2.85, 4.45, t);
        return { pos: g.p.clone().addScaledVector(g.tan, -2.4 - u * 0.4).addScaledVector(right, 0.55).add(V(0, lerp(0.7, 0.42, u), 0)), look: V(0, lerp(1.6, 2.2, u), 0).lerp(g.p.clone().add(V(0, 0.8, 0)), 0.25), focal: lerp(32, 28, u), focus: g.p.clone().add(V(0, 0.8, 0)).lerp(V(0, 2, 0), u) }; } },
    { from: 4.15, to: 7.95, f: (t) => { const u = smoother(4.15, 7.95, t); const ang = 0.35 + u * Math.PI * 2 * 0.98;
        const rad = 7.2 - 2.4 * Math.sin(Math.PI * clamp(u * 1.15)) + 0.6 * smooth(0.75, 1, u); const hgt = lerp(0.55, 1.6, smooth(0, 0.4, u)) + 2.9 * smooth(0.55, 1, u);
        const ig = igniteAt(t); const ly = lerp(0.9, 4.1, ig);
        return { pos: V(Math.sin(ang) * rad, hgt, Math.cos(ang) * rad), look: V(0, ly + 0.15, 0), focal: lerp(28, 38, Math.sin(Math.PI * u)), focus: V(0, ly, 0).add(V(Math.sin(ang), 0, Math.cos(ang)).multiplyScalar(1.3)) }; } },
    { from: 7.6, to: 11, f: (t) => { const u = smoother(7.6, 9.3, t), d = smooth(9.0, 10.5, t);
        return { pos: V(lerp(0.9, 0.55, u) - d * 0.15, lerp(4.2, 1.85, u), lerp(7.3, 12.6, u) + d * 0.5), look: V(0, lerp(4.1, 2.35, u), 0), focal: lerp(38, 33, u), focus: V(0, 1.6, 2.8).lerp(title.position, smooth(8.4, 9.2, t)) }; } },
  ];
  function igniteAt(t) { return smooth(T.orbit + 0.2, T.flash - 0.15, t); }
  const camAt = (t) => {
    let wsum = 0; const pos = V(0, 0, 0), look = V(0, 0, 0), focus = V(0, 0, 0); let focal = 0;
    for (let i = 0; i < stages.length; i++) { const s = stages[i], nx = stages[i + 1], pv = stages[i - 1];
      let w = 1; if (pv) w *= smoother(s.from, pv.to, t); if (nx) w *= 1 - smoother(nx.from, s.to, t);
      if (t < s.from && !(!pv)) w = 0; if (t > s.to && nx) w = 0; if (w <= 0) continue;
      const c = s.f(t); pos.addScaledVector(c.pos, w); look.addScaledVector(c.look, w); focus.addScaledVector(c.focus, w); focal += c.focal * w; wsum += w; }
    pos.divideScalar(wsum); look.divideScalar(wsum); focus.divideScalar(wsum); focal /= wsum;
    // дыхание оператора + толчок на вспышке
    const sh = Math.exp(-Math.max(0, t - T.flash) * 4) * (t > T.flash ? 1 : 0) * 0.025;
    pos.x += n1(t * 0.6, 1) * 0.04 + n1(t * 9, 4) * sh; pos.y += n1(t * 0.5, 2) * 0.03 + n1(t * 9, 5) * sh;
    const roll = n1(t * 0.4, 3) * 0.012 + (t < T.ice ? -0.05 * smooth(0, 1.2, t) * (1 - smooth(1.2, 3.0, t)) : 0);
    // камера не ниже снега
    pos.y = Math.max(pos.y, snowH(pos.x, pos.z) + 0.18);
    return { pos, look, focal, roll, focus };
  };

  // ---------- постобработка ----------
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }));
  composer.setPixelRatio(1); composer.setSize(W, H); composer.renderToScreen = false;
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.35, 0.55, 1.15); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const accum = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType });
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const addMat = new THREE.ShaderMaterial({ uniforms: { tex: { value: null }, w: { value: 1 } }, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D tex; uniform float w; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tex,vUv).rgb*w, w); }' });
  const finalMat = new THREE.ShaderMaterial({ uniforms: { tex: { value: accum.texture }, frame: { value: 0 }, vig: { value: 1 }, grain: { value: 1 }, warm: { value: 0 }, exposure: { value: 1 } }, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D tex; uniform float frame, vig, grain, warm, exposure; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + frame*0.137)*43758.5453); }
      void main(){ vec3 c = texture2D(tex, vUv).rgb * exposure;
        // цветокоррекция: тени холоднее, света теплее
        float l = dot(c, vec3(0.299,0.587,0.114));
        c = mix(c, c*vec3(0.92,0.98,1.1), (1.-smoothstep(0.,0.45,l))*0.5);
        c = mix(c, c*vec3(1.06,1.0,0.9), smoothstep(0.4,1.,l)*(0.35+warm*0.5));
        vec2 q = vUv - 0.5; c *= 1. - vig*0.42*smoothstep(0.25, 0.95, length(q*vec2(1.25,1.)));
        c += (h(gl_FragCoord.xy) - 0.5) * 0.035 * grain;
        gl_FragColor = vec4(c, 1.); }` });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), addMat); const qScene = new THREE.Scene(); qScene.add(quad);
  let quality = 8;

  // ---------- состояние мира по времени ----------
  const applyWorld = (tw, tr) => {
    // время мира: замедление на вспышке звезды
    const ig = igniteAt(tw);
    const flash = tw > T.flash ? Math.exp(-(tw - T.flash) * 2.2) * smooth(T.flash - 0.02, T.flash + 0.04, tw) : 0;
    tree.userData.update(tw, ig, flash * st.starGlow, st.treeLights);
    // девочка
    const g = girlState(tw);
    girl.position.copy(g.p); girl.position.y = groundY(g.p.x, g.p.z);
    const endFace = smoother(T_STOP - 0.7, T_STOP + 0.3, tw);
    let heading = g.heading; const faceCam = Math.atan2(0.6 - g.p.x, 12.6 - g.p.z);
    heading = heading + (((faceCam - heading + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * endFace;
    girl.rotation.set(0, heading, 0);
    const pushAmp = tw < T.orbit ? 1 : lerp(1, 0.25, smooth(T.orbit, T.orbit + 1.5, tw)) * (1 - endFace);
    const cyc = ((tw - BEAT0) / (BEAT * 2)); const half = ((cyc % 1) + 1) % 1; const leftPhase = Math.floor(cyc) % 2 === 0;
    const bump = smoother(0, 0.45, half) * (1 - smoother(0.62, 1, half));
    const lP = (leftPhase ? bump : 0) * pushAmp, rP = (leftPhase ? 0 : bump) * pushAmp;
    const roll = clamp(-g.curv * g.speed * 1.4, -0.3, 0.3);
    girl.userData.pose({
      lean: lerp(0.22, 0.05, endFace), lPush: lP, rPush: rP, roll: roll + (rP - lP) * 0.06, twist: (lP - rP) * 0.12 - 0.35 * smoother(1.75, 2.15, tr) * (1 - smoother(2.6, 3.0, tr)),
      knee: lerp(0.34, 0.12, endFace), armSpread: lerp(0.45 + 0.15 * Math.max(lP, rP), 0.72, endFace), lArm: lerp(rP * 0.35 - lP * 0.15, 0.3, endFace), rArm: lerp(lP * 0.35 - rP * 0.15, 0.3, endFace),
      look: lerp(-roll * 0.6 + 1.4 * smoother(1.75, 2.15, tr) * (1 - smoother(2.6, 3.0, tr)), 0, endFace), lookDown: lerp(0.05, -0.08, endFace),
      braidX: -0.25 * Math.min(1, g.speed / 4.6) + n1(tw * 2, 7) * 0.08, braidZ: -roll * 1.5 + n1(tw * 1.7, 8) * 0.1, skirtX: -0.05 * Math.min(1, g.speed / 4.6), skirtZ: (lP - rP) * 0.08,
      bob: -0.015 * Math.max(lP, rP),
    });
    // свет и цвет: холод → тепло
    const warm = smooth(T.orbit, T.title, tw) * st.warmth;
    hemi.intensity = 0.75; sun.intensity = 1.5 * st.sunset * lerp(1, 0.7, warm);
    skyU.sunset.value = st.sunset; skyU.warm.value = warm; skyU.time.value = tw;
    finalMat.uniforms.warm.value = warm;
    lamps.forEach(l => { l.pl.intensity = 2.2 * st.lamps; l.glass.material.emissiveIntensity = 3 * st.lamps; });
    scene.fog.density = 0.02 * st.fog;
    glitter.value = 1;
    mirror.material.uniforms.color.value.setRGB(0.48, 0.52, 0.6).multiplyScalar(st.iceShine);
    // надпись
    const tIn = smooth(T.title + 0.25, T.titleFull + 0.1, tr);
    letters.forEach((m, i) => { const k = smoother(T.title + 0.15 + i * 0.03, T.title + 0.7 + i * 0.03, tr); m.scale.setScalar(lerp(0.6, 1, k)); m.rotation.y = (1 - k) * 0.6; m.position.z = (1 - k) * -0.3; });
    titleMat.opacity = titleSide.opacity = tIn; titleMat.emissiveIntensity = (0.55 + 1.8 * Math.exp(-Math.max(0, tr - T.titleFull) * 2)) * tIn;
    title.visible = tIn > 0.001; title.position.y = 1.05 + Math.sin(tr * 1.1) * 0.015;
    // искры: взрыв от звезды (замедленно) → полёт к буквам
    const starPos = V(0, tree.userData.H + 0.2, 0);
    for (let i = 0; i < SPK; i++) {
      const [dir, sp, a, b] = spkRnd[i]; const tg = textTargets[i]?.v ?? title.position;
      const t0 = T.flash; let p;
      if (tw < t0) { spkPos[i * 3 + 1] = -50; continue; }
      const burst = 1 - Math.exp(-(tw - t0) * 1.6); // замедленный разлёт
      const fly = smoother(T.title - 0.1 + a * 0.35, T.title + 0.55 + a * 0.45, tr);
      p = starPos.clone().addScaledVector(dir, sp * burst * 1.1).add(V(0, -0.4 * burst * burst, 0));
      p.lerp(tg, fly);
      const fade = (1 - smooth(T.titleFull - 0.1, T.titleFull + 0.5, tr)) * (b < 0.7 ? 1 : 1 - fly);
      spkPos[i * 3] = p.x; spkPos[i * 3 + 1] = p.y; spkPos[i * 3 + 2] = p.z;
      const br = (2.5 + 4 * Math.exp(-(tw - t0) * 3)) * fade * st.starGlow; spkCol[i * 3] = br; spkCol[i * 3 + 1] = br * 0.72; spkCol[i * 3 + 2] = br * 0.35;
    }
    spkGeo.attributes.position.needsUpdate = true; spkGeo.attributes.color.needsUpdate = true;
    updateSpray(tw);
  };
  // замедление времени мира на вспышке звезды (камера летит дальше)
  const worldTime = (t) => { const a = T.flash + 0.06, b = T.flash + 0.7, k = 0.12; if (t < a) return t; if (t < b) return a + (t - a) * k; return a + (b - a) * k + (t - b) * (1 + (1 - k) * (b - a) / (10.3 - b)); };

  const aimCamera = (n) => {
    const t = n / FPS; const c = camAt(t);
    camera.position.copy(c.pos); camera.up.set(Math.sin(c.roll), Math.cos(c.roll), 0); camera.lookAt(c.look);
    camera.setFocalLength(c.focal); camera.clearViewOffset(); camera.updateProjectionMatrix();
    applyWorld(worldTime(t), t); updateSnow(t, c.pos);
    return c;
  };

  // диск диафрагмы — одинаковый рисунок в каждом кадре
  const disk = (k, N) => { const g = 2.39996323; const r = Math.sqrt((k + 0.5) / N); return [Math.cos(k * g) * r, Math.sin(k * g) * r]; };
  const renderFrame = (n) => {
    const N = Math.max(1, quality | 0);
    renderer.setRenderTarget(accum); renderer.setClearColor(0x000000, 0); renderer.clear();
    const blurK = Math.min(1, N / 24);
    for (let k = 0; k < N; k++) {
      const tt = (n + (N > 1 ? ((k + 0.5) / N) * 0.5 : 0)) / FPS;
      const c = camAt(tt);
      // глубина резкости: смещение по диафрагме, взгляд в точку фокуса
      const [dx, dy] = disk(k, N); const ap = (N > 1 ? 0.012 : 0) * st.dof * blurK * (c.focal / 30);
      camera.position.copy(c.pos); camera.up.set(Math.sin(c.roll), Math.cos(c.roll), 0); camera.lookAt(c.look);
      camera.setFocalLength(c.focal); camera.updateMatrixWorld();
      const fd = c.pos.distanceTo(c.focus); const rightV = V(1, 0, 0).applyQuaternion(camera.quaternion), upV = V(0, 1, 0).applyQuaternion(camera.quaternion);
      const fpoint = c.pos.clone().add(c.look.clone().sub(c.pos).normalize().multiplyScalar(fd));
      camera.position.addScaledVector(rightV, dx * ap).addScaledVector(upV, dy * ap); camera.lookAt(fpoint.clone().add(c.look.clone().sub(fpoint).multiplyScalar(0)));
      // субпиксельный сдвиг
      if (N > 1) camera.setViewOffset(W, H, (disk(k + 7, N)[0]) * 0.5, (disk(k + 7, N)[1]) * 0.5, W, H); else camera.clearViewOffset();
      camera.updateProjectionMatrix();
      applyWorld(worldTime(tt), tt); updateSnow(tt, c.pos);
      renderer.toneMappingExposure = 1.0 * st.exposure;
      bloom.strength = 0.35 * st.bloom;
      composer.render();
      addMat.uniforms.tex.value = composer.readBuffer.texture; addMat.uniforms.w.value = 1 / N;
      renderer.setRenderTarget(accum); renderer.autoClear = false; quad.material = addMat; renderer.render(qScene, quadCam); renderer.autoClear = true;
    }
    camera.clearViewOffset();
    finalMat.uniforms.frame.value = n; finalMat.uniforms.vig.value = st.vignette; finalMat.uniforms.grain.value = st.grain;
    renderer.setRenderTarget(null); quad.material = finalMat; renderer.render(qScene, quadCam);
  };

  return { renderer, scene, camera, renderFrame, aimCamera, setQuality: (q) => { quality = q; }, getQuality: () => quality, st, title, tree, girl, rebuild, addFont, fontFiles, camAt, girlState, T, FPS, FRAMES, W, H };
}
