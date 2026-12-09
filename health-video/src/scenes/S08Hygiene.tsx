import React from 'react';
import {interpolate, useCurrentFrame, Easing, Img, staticFile, random} from 'remotion';
import {Fill, Glass, Reveal, clamp, ease, useSpring} from '../ui';
import {IHand, ITooth, IShirt} from '../icons';

// Scene 8 — 60.4s..71.9s (local 0..345). local = (t - 60.4) * 30
const BLUE = '#64D2FF';
const DEEP = '#0A84FF';

type Obj = {src: string; x: number; y: number; w: number; at: number; rot: number; depth: number; dir: [number, number]};
const OBJS: Obj[] = [
  {src: 'towel', x: 975, y: 225, w: 330, at: 172, rot: -4, depth: 0.6, dir: [0.4, -1]},
  {src: 'toothbrush', x: 1135, y: 455, w: 250, at: 121, rot: 0, depth: 0.8, dir: [1, 0.3]},
  {src: 'soap', x: 830, y: 500, w: 290, at: 98, rot: -6, depth: 1, dir: [-0.6, 1]},
];

const FloatObj: React.FC<{o: Obj}> = ({o}) => {
  const f = useCurrentFrame();
  const sp = useSpring(o.at, 14);
  const pIn = interpolate(f, [o.at, o.at + 18], [0, 1], clamp);
  const out = interpolate(f, [214, 240], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const float = Math.sin((f + o.at) / 28) * 8 * o.depth;
  return (
    <div style={{position: 'absolute', left: o.x - f * 0.1 * o.depth + out * o.dir[0] * 420, top: o.y + float + (1 - sp) * 80 + out * o.dir[1] * 300,
      width: o.w, transform: `translate(-50%,-50%) scale(${(0.5 + 0.5 * sp) * (1 + out * 0.3)}) rotate(${o.rot + Math.sin(f / 50) * 3}deg)`,
      opacity: pIn * (1 - out), filter: `blur(${(1 - pIn) * 12 + out * 10}px)`}}>
      <Img src={staticFile(`img/${o.src}.png`)} style={{width: '100%', filter: 'drop-shadow(0 26px 26px rgba(0,0,0,0.75))'}}/>
    </div>
  );
};

// iridescent soap bubbles rising after "мыть руки"
const BUBBLES = Array.from({length: 16}).map((_, i) => ({
  x: 700 + random(`bx${i}`) * 520, r: 8 + random(`br${i}`) * 26, sp: 0.6 + random(`bs${i}`) * 1.1, d: random(`bd${i}`) * 90, w: random(`bw${i}`) * 6,
}));
const Bubbles: React.FC<{f: number}> = ({f}) => (
  <>
    {BUBBLES.map((b, i) => {
      const t = f - 100 - b.d;
      if (t < 0) return null;
      const y = 720 + 40 - t * b.sp * 2.2;
      const op = interpolate(t, [0, 12], [0, 1], clamp) * interpolate(f, [214, 236], [1, 0], clamp);
      return (
        <div key={i} style={{position: 'absolute', left: b.x + Math.sin(t / 14 + b.w) * 14, top: y, width: b.r * 2, height: b.r * 2, borderRadius: '50%',
          opacity: op * 0.85,
          background: 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.85), rgba(255,255,255,0) 22%), radial-gradient(circle, rgba(100,210,255,0) 58%, rgba(100,210,255,0.35) 72%, rgba(255,120,220,0.35) 86%, rgba(255,255,255,0.55) 100%)'}}/>
      );
    })}
  </>
);

// microbes that try to approach and get repelled by the shield
const GERMS = Array.from({length: 14}).map((_, i) => {
  const a = (i / 14) * Math.PI * 2 + random(`ga${i}`) * 0.4;
  return {a, r0: 330 + random(`gr${i}`) * 80, r1: 175 + random(`gq${i}`) * 25, s: 14 + random(`gs${i}`) * 12, ph: random(`gp${i}`) * 10};
});
const SX = 930, SY = 370;

const Shield: React.FC<{f: number}> = ({f}) => {
  const sp = useSpring(252, 13);
  const pulse = interpolate(f, [283, 300, 330], [0, 1, 0.3], clamp);
  const check = interpolate(f, [268, 290], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  return (
    <>
      {/* germs */}
      {GERMS.map((g, i) => {
        const approach = interpolate(f, [228, 280], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
        const repel = interpolate(f, [283, 318], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
        const r = g.r0 + (g.r1 - g.r0) * approach + repel * 520;
        const op = interpolate(f, [222 + i, 240 + i], [0, 1], clamp) * (1 - repel);
        const wob = Math.sin(f / 9 + g.ph) * 6;
        return (
          <div key={i} style={{position: 'absolute', left: SX + Math.cos(g.a) * r + wob, top: SY + Math.sin(g.a) * r * 0.85 - wob,
            width: g.s * 2, height: g.s * 2, transform: `translate(-50%,-50%) rotate(${f * 2 + i * 30}deg)`, opacity: op * 0.9}}>
            <svg viewBox="0 0 40 40" width="100%" height="100%">
              {Array.from({length: 8}).map((_, k) => {
                const an = (k / 8) * Math.PI * 2;
                return <line key={k} x1={20 + Math.cos(an) * 11} y1={20 + Math.sin(an) * 11} x2={20 + Math.cos(an) * 18} y2={20 + Math.sin(an) * 18}
                  stroke="#9BE15D" strokeWidth={2.4} strokeLinecap="round"/>;
              })}
              <circle cx={20} cy={20} r={12} fill="url(#germg)"/>
              <defs><radialGradient id="germg" cx="0.35" cy="0.35"><stop offset="0" stopColor="#D4FF8A"/><stop offset="1" stopColor="#3FA34D"/></radialGradient></defs>
            </svg>
          </div>
        );
      })}
      {/* shock ring */}
      <div style={{position: 'absolute', left: SX, top: SY, width: 300 + pulse * 380, height: 300 + pulse * 380, transform: 'translate(-50%,-50%)',
        borderRadius: '50%', border: `2px solid rgba(100,210,255,${0.6 * (1 - Math.abs(pulse - 0.5) * 2) * (pulse > 0 ? 1 : 0)})`,
        boxShadow: `0 0 40px rgba(100,210,255,${0.4 * pulse})`}}/>
      {/* shield */}
      <div style={{position: 'absolute', left: SX, top: SY, width: 250, transform: `translate(-50%,-50%) scale(${0.4 + 0.6 * sp})`,
        opacity: Math.min(1, sp * 1.4)}}>
        <svg viewBox="0 0 100 116" width="100%" style={{overflow: 'visible', filter: `drop-shadow(0 0 ${30 + pulse * 40}px rgba(100,210,255,0.7))`}}>
          <defs>
            <linearGradient id="shg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#9BE8FF"/><stop offset="0.5" stopColor={DEEP}/><stop offset="1" stopColor="#0040A8"/>
            </linearGradient>
            <linearGradient id="shl" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.55"/><stop offset="0.5" stopColor="#fff" stopOpacity="0"/>
            </linearGradient>
          </defs>
          <path d="M50 4 L92 18 V56 C92 84 74 102 50 112 C26 102 8 84 8 56 V18 Z" fill="url(#shg)"/>
          <path d="M50 4 L92 18 V56 C92 84 74 102 50 112 C26 102 8 84 8 56 V18 Z" fill="url(#shl)"/>
          <path d="M50 4 L92 18 V56 C92 84 74 102 50 112 C26 102 8 84 8 56 V18 Z" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.2"/>
          <path d="M30 58 L45 73 L72 44" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={70} strokeDashoffset={70 * (1 - check)} opacity={check > 0.03 ? 1 : 0}/>
        </svg>
      </div>
    </>
  );
};

const Card: React.FC<{t: string; I: any; c: string; at: number; out?: number}> = ({t, I, c, at, out}) => (
  <Reveal at={at} dy={36} blur={12} scale={0.93} out={out} outDur={14}>
    <Glass dark style={{width: 380, height: 82, padding: '0 20px', display: 'flex', alignItems: 'center', gap: 16}}>
      <div style={{width: 50, height: 50, flex: 'none', borderRadius: 14, background: `linear-gradient(145deg, ${c}, ${c}AA)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 8px 22px ${c}55`}}>
        <I size={28} color="#fff" w={2}/>
      </div>
      <div style={{fontSize: 23, fontWeight: 600, color: '#F5F5F7', letterSpacing: -0.4, whiteSpace: 'nowrap'}}>{t}</div>
    </Glass>
  </Reveal>
);

export const S08Hygiene: React.FC = () => {
  const f = useCurrentFrame();
  const enter = interpolate(f, [0, 16], [0, 1], {...clamp, easing: ease});
  const exit = interpolate(f, [333, 345], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const cam = interpolate(f, [0, 345], [1.0, 1.05], clamp);
  const tUp = interpolate(f, [62, 90], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});

  return (
    <Fill style={{background: '#000', overflow: 'hidden', opacity: enter * (1 - exit),
      transform: `scale(${(1.06 - 0.06 * enter) * cam + exit * 0.1})`, filter: `blur(${(1 - enter) * 12 + exit * 10}px)`}}>
      <Fill style={{transform: `translateX(${-f * 0.15}px)`, background:
        `radial-gradient(45% 60% at 74% 50%, rgba(10,132,255,0.22), transparent 70%),
         radial-gradient(35% 45% at 15% 20%, rgba(100,210,255,0.10), transparent 70%)`}}/>

      <Bubbles f={f}/>
      {OBJS.map((o) => <FloatObj key={o.src} o={o}/>)}
      <Shield f={f}/>

      {/* title */}
      <div style={{position: 'absolute', left: 90, top: 200 - tUp * 135, transform: `scale(${1 - tUp * 0.3})`, transformOrigin: '0 0'}}>
        <Reveal at={2} dy={30} blur={16}>
          <div style={{fontSize: 150, fontWeight: 800, lineHeight: 0.9, letterSpacing: -6,
            background: `linear-gradient(180deg, ${BLUE}, #0A4FA8)`, WebkitBackgroundClip: 'text', color: 'transparent'}}>04</div>
        </Reveal>
        <Reveal at={26} dy={30} blur={14}>
          <div style={{marginTop: 14, fontSize: 64, fontWeight: 700, color: '#F5F5F7', letterSpacing: -2.4, lineHeight: 1.02}}>
            Личная<br/>гигиена
          </div>
        </Reveal>
      </div>

      {/* habits */}
      <div style={{position: 'absolute', left: 90, top: 300, display: 'flex', flexDirection: 'column', gap: 14}}>
        <Reveal at={74} dy={16} out={210} outDur={12}>
          <div style={{fontSize: 22, fontWeight: 600, color: '#86868B', marginBottom: 2}}>Регулярно</div>
        </Reveal>
        <Card t="Мыть руки" I={IHand} c={BLUE} at={98} out={212}/>
        <Card t="Чистить зубы" I={ITooth} c="#BF5AF2" at={121} out={215}/>
        <Card t="Чистая одежда и тело" I={IShirt} c="#30D158" at={160} out={218}/>
      </div>

      {/* protection message */}
      <div style={{position: 'absolute', left: 90, top: 330}}>
        <Reveal at={222} dy={20}>
          <div style={{fontSize: 24, fontWeight: 600, color: '#86868B'}}>Простые действия</div>
        </Reveal>
        <Reveal at={252} dy={34} blur={14}>
          <div style={{marginTop: 10, fontSize: 56, fontWeight: 700, color: '#F5F5F7', letterSpacing: -2, lineHeight: 1.05}}>
            защищают<br/><span style={{background: `linear-gradient(90deg, ${BLUE}, ${DEEP})`, WebkitBackgroundClip: 'text', color: 'transparent'}}>от болезней</span>
          </div>
        </Reveal>
      </div>
    </Fill>
  );
};
