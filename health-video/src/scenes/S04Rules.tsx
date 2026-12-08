import React from 'react';
import {interpolate, useCurrentFrame, Easing} from 'remotion';
import {Fill, Reveal, clamp, ease, useSpring} from '../ui';
import {IApple, IRun, IMoon, IDrop, IHeartS, IMed} from '../icons';

// Scene 4 — 22.07s..26.2s (local 0..124). local = (t-22.07)*30
export const RULES = [
  {t: 'Питание', I: IApple, c1: '#4CD964', c2: '#1FA347'},
  {t: 'Активность', I: IRun, c1: '#FFB340', c2: '#FF7A00'},
  {t: 'Сон', I: IMoon, c1: '#7D7AFF', c2: '#4B3FD6'},
  {t: 'Гигиена', I: IDrop, c1: '#70D7FF', c2: '#0A84FF'},
  {t: 'Эмоции', I: IHeartS, c1: '#FF7AB6', c2: '#FF2D78'},
  {t: 'Врачи', I: IMed, c1: '#FF6961', c2: '#D70015'},
];

const Icon: React.FC<{i: number; at: number; mag: number}> = ({i, at, mag}) => {
  const sp = useSpring(at, 13);
  const {t, I, c1, c2} = RULES[i];
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
      transform: `translateY(${(1 - sp) * 90 - mag * 18}px) scale(${(0.4 + 0.6 * sp) * (1 + mag * 0.22)})`, opacity: Math.min(1, sp * 1.4),
      transformOrigin: '50% 100%'}}>
      <div style={{width: 110, height: 110, borderRadius: 26, background: `linear-gradient(160deg, ${c1}, ${c2})`, position: 'relative', overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: `0 18px 40px ${c2}66, inset 0 1px 0 rgba(255,255,255,0.45)`}}>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,0.28), transparent 50%)'}}/>
        <I size={58} color="#fff" w={1.9}/>
      </div>
      <div style={{fontSize: 20, fontWeight: 600, color: '#E5E5EA', opacity: sp}}>{t}</div>
    </div>
  );
};

export const S04Rules: React.FC = () => {
  const f = useCurrentFrame();
  const enter = interpolate(f, [0, 14], [0, 1], {...clamp, easing: ease});
  const cam = interpolate(f, [0, 124], [1.0, 1.04], clamp);
  // dock magnification wave travelling left -> right
  const wave = interpolate(f, [70, 104], [-1, 6], clamp);
  // exit: zoom into first icon (Питание) -> scene 5
  const zoom = interpolate(f, [108, 126], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const dockX = 640, gap = 150, x0 = dockX - gap * 2.5;
  const fx = x0, fy = 430; // focus point = first icon center

  return (
    <Fill style={{background: '#000', overflow: 'hidden', opacity: enter}}>
      <Fill style={{background: 'radial-gradient(70% 50% at 50% 75%, rgba(94,92,230,0.20), transparent 70%), radial-gradient(40% 40% at 20% 20%, rgba(48,209,88,0.10), transparent 70%)'}}/>
      <Fill style={{transformOrigin: `${fx}px ${fy}px`, transform: `scale(${cam * (1 + zoom * 6)})`, filter: `blur(${zoom * 6}px)`, opacity: 1 - zoom * 0.2}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', opacity: 1 - zoom}}>
          <Reveal at={2} dy={16}>
            <div style={{fontSize: 26, fontWeight: 600, color: '#86868B'}}>Чтобы сохранить здоровье</div>
          </Reveal>
          <Reveal at={30} dy={34} blur={14}>
            <div style={{marginTop: 12, fontSize: 72, fontWeight: 700, letterSpacing: -2.8, color: '#F5F5F7'}}>
              Несколько <span style={{background: 'linear-gradient(90deg,#4CD964,#70D7FF,#7D7AFF,#FF7AB6)', WebkitBackgroundClip: 'text', color: 'transparent'}}>важных правил</span>
            </div>
          </Reveal>
        </div>
        {/* dock shelf */}
        <Reveal at={36} dy={40} blur={10} style={{position: 'absolute', left: 140, top: 360, width: 1000, height: 175}}>
          <div style={{width: '100%', height: '100%', borderRadius: 36, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
            backdropFilter: 'blur(24px)', boxShadow: '0 30px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.10)'}}/>
        </Reveal>
        {RULES.map((_, i) => {
          const mag = Math.max(0, 1 - Math.abs(wave - i) / 1.3);
          return (
            <div key={i} style={{position: 'absolute', left: x0 + i * gap, top: 378, transform: 'translateX(-50%)'}}>
              <Icon i={i} at={44 + i * 6} mag={mag}/>
            </div>
          );
        })}
        {/* reflection glow on floor */}
        <div style={{position: 'absolute', left: 240, right: 240, top: 560, height: 40, borderRadius: '50%',
          background: 'radial-gradient(closest-side, rgba(125,122,255,0.25), transparent)', filter: 'blur(10px)', opacity: interpolate(f, [40, 70], [0, 1], clamp)}}/>
      </Fill>
      {/* green flash bridging into scene 5 */}
      <Fill style={{background: 'radial-gradient(circle at 50% 50%, #1FA347, #04140A 70%)', opacity: interpolate(f, [114, 124], [0, 0.9], clamp)}}/>
    </Fill>
  );
};
