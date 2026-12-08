import React from 'react';
import {interpolate, useCurrentFrame, Easing} from 'remotion';
import {Fill, Reveal, clamp, ease} from '../ui';
import {FONT} from '../fonts';

// Scene 2 — 8.6s..11.95s (local frames 0..100)
export const S02Question: React.FC = () => {
  const f = useCurrentFrame();
  // entrance: scene scales in from a soft blur (dark-to-dark transition from scene 1)
  const enter = interpolate(f, [0, 18], [0, 1], {...clamp, easing: ease});
  const cam = interpolate(f, [0, 100], [1.0, 1.05], clamp);
  // 3D question mark: rises, rotates in Y, floats
  const qIn = interpolate(f, [4, 40], [0, 1], {...clamp, easing: ease});
  const rotY = interpolate(f, [4, 100], [-55, 18], {...clamp, easing: Easing.out(Easing.cubic)});
  const float = Math.sin(f / 14) * 8;
  // exit: everything pulls toward camera and fades (into dark scene 3)
  const exit = interpolate(f, [90, 102], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});

  return (
    <Fill style={{background: '#000', overflow: 'hidden', opacity: enter * (1 - exit),
      transform: `scale(${(1.08 - 0.08 * enter) * cam + exit * 0.12})`, filter: `blur(${(1 - enter) * 14 + exit * 10}px)`}}>
      {/* soft depth orbs (parallax: slower than foreground) */}
      <Fill style={{transform: `translateX(${-f * 0.25}px)`}}>
        <div style={{position: 'absolute', left: 760, top: 60, width: 520, height: 520, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,55,95,0.30), transparent 65%)', filter: 'blur(20px)'}}/>
        <div style={{position: 'absolute', left: 980, top: 380, width: 380, height: 380, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(94,92,230,0.30), transparent 65%)', filter: 'blur(20px)'}}/>
      </Fill>

      {/* Left: typography */}
      <div style={{position: 'absolute', left: 110, top: 205, fontFamily: FONT}}>
        <Reveal at={10} dy={18}>
          <div style={{fontSize: 26, fontWeight: 600, color: '#86868B', letterSpacing: -0.2}}>Задумывались ли вы?</div>
        </Reveal>
        <Reveal at={44} dy={36} blur={14}>
          <div style={{marginTop: 18, fontSize: 84, fontWeight: 700, color: '#F5F5F7', letterSpacing: -3.2, lineHeight: 1.02}}>Кто отвечает</div>
        </Reveal>
        <Reveal at={64} dy={36} blur={14}>
          <div style={{fontSize: 84, fontWeight: 700, letterSpacing: -3.2, lineHeight: 1.08,
            background: 'linear-gradient(90deg,#FF375F,#BF5AF2 60%,#5E5CE6)', WebkitBackgroundClip: 'text', color: 'transparent'}}>
            за наше здоровье?
          </div>
        </Reveal>
      </div>

      {/* Right: 3D glass question mark */}
      <div style={{position: 'absolute', left: 1010, top: 360 + float + (1 - qIn) * 120, transform: 'translate(-50%,-50%)', perspective: 900, opacity: qIn}}>
        {/* shadow on floor */}
        <div style={{position: 'absolute', left: '50%', top: 395, width: 200 - float * 2, height: 34, transform: 'translateX(-50%)',
          borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(191,90,242,0.45), transparent)', filter: 'blur(6px)'}}/>
        <div style={{transform: `rotateY(${rotY}deg) rotateZ(${-6 + float * 0.3}deg)`, transformStyle: 'preserve-3d', position: 'relative'}}>
          {/* extruded depth layers */}
          {Array.from({length: 14}).map((_, i) => (
            <div key={i} style={{position: 'absolute', inset: 0, transform: `translateZ(${-i * 2.2}px)`, fontFamily: FONT, fontSize: 380,
              fontWeight: 800, lineHeight: 1, color: `rgb(${150 - i * 7},${20},${80 - i * 3})`, textAlign: 'center'}}>?</div>
          ))}
          <div style={{position: 'relative', fontFamily: FONT, fontSize: 380, fontWeight: 800, lineHeight: 1, textAlign: 'center',
            background: 'linear-gradient(150deg,#FFB3C4 0%,#FF375F 38%,#BF5AF2 75%,#6E5CE6 100%)', WebkitBackgroundClip: 'text', color: 'transparent',
            filter: 'drop-shadow(0 0 50px rgba(255,55,95,0.45)) drop-shadow(0 30px 40px rgba(0,0,0,0.6))'}}>?</div>
          {/* specular sweep */}
          <div style={{position: 'absolute', inset: 0, fontFamily: FONT, fontSize: 380, fontWeight: 800, lineHeight: 1, textAlign: 'center',
            background: `linear-gradient(105deg, transparent ${interpolate(f, [20, 90], [-20, 90], clamp)}%, rgba(255,255,255,0.75) ${interpolate(f, [20, 90], [-10, 100], clamp)}%, transparent ${interpolate(f, [20, 90], [0, 110], clamp)}%)`,
            WebkitBackgroundClip: 'text', color: 'transparent'}}>?</div>
        </div>
      </div>
    </Fill>
  );
};
