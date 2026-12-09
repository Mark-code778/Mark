import React from 'react';
import {interpolate, useCurrentFrame, Easing, Img, staticFile} from 'remotion';
import {Fill, Reveal, clamp, ease} from '../ui';

// Scene 12b — school signature on a blurred background (local 0..120)
const BLOBS = [
  {src: 'apple', x: 170, y: 160, w: 260}, {src: 'sneakers', x: 1080, y: 140, w: 330}, {src: 'moon', x: 640, y: 80, w: 220},
  {src: 'guitar', x: 1150, y: 520, w: 170}, {src: 'headphones', x: 180, y: 560, w: 260}, {src: 'soap', x: 470, y: 650, w: 240},
  {src: 'ball', x: 840, y: 650, w: 200}, {src: 'stethoscope', x: 380, y: 330, w: 180}, {src: 'alarm', x: 930, y: 330, w: 200},
];

export const S12bSchool: React.FC = () => {
  const f = useCurrentFrame();
  const enter = interpolate(f, [0, 22], [0, 1], {...clamp, easing: ease});
  const exit = interpolate(f, [104, 120], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const cam = interpolate(f, [0, 120], [1.08, 1.0], clamp);
  return (
    <Fill style={{background: '#000', overflow: 'hidden', opacity: enter * (1 - exit)}}>
      {/* blurred background */}
      <Fill style={{transform: `scale(${cam})`, filter: 'blur(26px) saturate(1.5) brightness(1.25)', opacity: 1}}>
        <Fill style={{background:
          `radial-gradient(40% 50% at 20% 30%, rgba(255,45,85,0.6), transparent 70%),
           radial-gradient(40% 50% at 80% 25%, rgba(10,132,255,0.6), transparent 70%),
           radial-gradient(45% 55% at 50% 85%, rgba(48,209,88,0.5), transparent 70%),
           radial-gradient(30% 40% at 85% 80%, rgba(191,90,242,0.55), transparent 70%)`}}/>
        {BLOBS.map((b, i) => (
          <Img key={b.src} src={staticFile(`img/${b.src}.png`)} style={{position: 'absolute', left: b.x + Math.sin((f + i * 30) / 40) * 20,
            top: b.y + Math.cos((f + i * 25) / 45) * 16, width: b.w, transform: 'translate(-50%,-50%)'}}/>
        ))}
      </Fill>
      <Fill style={{background: 'radial-gradient(60% 60% at 50% 50%, rgba(0,0,0,0.15), rgba(0,0,0,0.5))'}}/>

      {/* glass plate with text */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Reveal at={8} dy={30} blur={16} scale={0.95}>
          <div style={{padding: '48px 72px', borderRadius: 36, textAlign: 'center', background: 'rgba(255,255,255,0.07)',
            border: '1px solid rgba(255,255,255,0.16)', backdropFilter: 'blur(30px)',
            boxShadow: '0 40px 80px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.18)'}}>
            <Reveal at={16} dy={18} blur={10}>
              <div style={{fontSize: 30, fontWeight: 600, color: 'rgba(245,245,247,0.7)', letterSpacing: -0.4}}>Рекомендации от</div>
            </Reveal>
            <Reveal at={24} dy={24} blur={12}>
              <div style={{marginTop: 6, fontSize: 92, fontWeight: 800, letterSpacing: -3.5, lineHeight: 1.05,
                background: 'linear-gradient(90deg, #FF8FA6, #FF375F 35%, #BF5AF2 70%, #64D2FF)', WebkitBackgroundClip: 'text', color: 'transparent'}}>11 «А»</div>
            </Reveal>
            <Reveal at={34} dy={20} blur={10}>
              <div style={{marginTop: 10, fontSize: 40, fontWeight: 700, color: '#F5F5F7', letterSpacing: -1.2}}>МБУ «Школа 80»</div>
            </Reveal>
          </div>
        </Reveal>
      </div>
    </Fill>
  );
};
