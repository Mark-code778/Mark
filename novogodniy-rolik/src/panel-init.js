// Подключение сцены к панели правок vizavi.academy
import * as THREE from 'three';
import { createScene } from './scene.js';

export async function initPanel({ fontData, audio, systemFonts, girlUrl } = {}) {
  const S = await createScene({ base: './', fontData, systemFonts, girlUrl });
  document.body.appendChild(S.renderer.domElement);
  const st = S.st;
  const knob = (name, key, min = 0, max = 2.5, step = 0.05) => ({ name, type: 'range', min, max, step, get: () => st[key], set: (v) => { st[key] = v; } });
  S.setQuality(4); S.renderFrame(0);
  window.vizaviScene = {
    title: 'С новым наступающим!',
    fps: S.FPS, frames: S.FRAMES, width: S.W, height: S.H,
    canvas: S.renderer.domElement, three: THREE, scene: S.scene, camera: S.camera,
    renderFrame: S.renderFrame, setQuality: S.setQuality, aimCamera: S.aimCamera, saveQuality: 24,
    sceneKnobs: [
      knob('Яркость кадра', 'exposure', 0.4, 2),
      knob('Размытие фона', 'dof', 0, 3),
      knob('Свечение бликов', 'bloom', 0, 3),
      knob('Виньетка', 'vignette', 0, 2),
      knob('Зерно', 'grain', 0, 3),
      knob('Туман', 'fog', 0, 3),
      knob('Снегопад', 'snowfall', 0, 1, 0.05),
      knob('Закат', 'sunset', 0, 2.5),
      knob('Тепло финала', 'warmth', 0, 2),
      knob('Блеск льда', 'iceShine', 0, 1.8),
      knob('Фонари', 'lamps', 0, 3),
    ],
    shots: [
      { name: 'Сцена 1: по снегу', from: 0, to: 90, knobs: [knob('Снегопад', 'snowfall', 0, 1, 0.05)] },
      { name: 'Сцена 2: на льду', from: 91, to: 125, knobs: [knob('Блеск льда', 'iceShine', 0, 1.8)] },
      { name: 'Сцена 3: ёлка загорается', from: 126, to: 228, knobs: [knob('Гирлянда', 'treeLights', 0, 3)] },
      { name: 'Сцена 4: звезда и поздравление', from: 229, to: 299, knobs: [knob('Звезда', 'starGlow', 0, 3), knob('Тепло финала', 'warmth', 0, 2)] },
    ],
    audio: audio || [
      { name: 'Музыка', src: './zvuk/panel/music.wav' },
      { name: 'Атмосфера', src: './zvuk/panel/ambience.wav' },
      { name: 'Эффекты', src: './zvuk/panel/effects.wav' },
    ],
  };
  window.sceneReady = true;
  return S;
}
