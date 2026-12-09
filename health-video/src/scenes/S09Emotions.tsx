import React from 'react';
import {interpolate, useCurrentFrame, Easing, Img, staticFile} from 'remotion';
import {Fill, Glass, Reveal, clamp, ease, useSpring} from '../ui';
import {IHeadphones, IChat, IGuitar, IPeople} from '../icons';

// Scene 9 — 71.9s..85.6s (local 0..411). local = (t - 71.9) * 30
const PINK = '#FF6482';
const DEEP = '#FF2D55';

type Obj = {src: string; x: number; y: number; w: number; at: number; rot: number; depth: number; dir: [number, number]};
const OBJS: Obj[] = [
  {src: 'headphones', x: 1000, y: 225, w: 235, at: 146, rot: -8, depth: 0.8, dir: [-0.5, -1]},
  {src: 'guitar', x: 1185, y: 375, w: 165, at: 219, rot: 10, depth: 0.6, dir: [1, 0.2]},
];

const FloatObj: React.FC<{o: Obj}> = ({o}) => {
  const f = useCurrentFrame();
  const sp = useSpring(o.at, 14);
  const pIn = interpolate(f, [o.at, o.at + 18], [0, 1], clamp);
  const out = interpolate(f, [250, 276], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const float = Math.sin((f + o.at) / 28) * 8 * o.depth;
  return (
    <div style={{position: 'absolute', left: o.x - f * 0.1 * o.depth + out * o.dir[0] * 420, top: o.y + float + (1 - sp) * 80 + out * o.dir[1] * 300,
      width: o.w, transform: `translate(-50%,-50%) scale(${(0.5 + 0.5 * sp) * (1 + out * 0.3)}) rotate(${o.rot + Math.sin(f / 50) * 3}deg)`,
      opacity: pIn * (1 - out), filter: `blur(${(1 - pIn) * 12 + out * 10}px)`}}>
      <Img src={staticFile(`img/${o.src}.png`)} style={{width: '100%', filter: 'drop-shadow(0 26px 26px rgba(0,0,0,0.75))'}}/>
    </div>
  );
};

// iMessage-style bubbles for "общение с близкими"
const MSGS = [
  {t: 'Как дела? 🙂', me: false, at: 168},
  {t: 'Всё отлично!', me: true, at: 180},
  {t: '❤️', me: false, at: 192},
];
const Chat: React.FC<{f: number}> = ({f}) => {
  const out = interpolate(f, [248, 272], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  return (
    <div style={{position: 'absolute', left: 660, top: 400, width: 310, display: 'flex', flexDirection: 'column', gap: 14,
      transform: `translate(${-f * 0.08 - out * 200}px, ${Math.sin(f / 30) * 5 + out * 80}px)`, opacity: 1 - out, filter: `blur(${out * 10}px)`}}>
      {MSGS.map((m, i) => {
        const p = interpolate(f, [m.at, m.at + 14], [0, 1], {...clamp, easing: ease});
        return (
          <div key={i} style={{alignSelf: m.me ? 'flex-end' : 'flex-start', padding: '14px 22px', borderRadius: 26,
            borderBottomRightRadius: m.me ? 7 : 26, borderBottomLeftRadius: m.me ? 26 : 7,
            background: m.me ? 'linear-gradient(180deg, #3D9BFF, #0A84FF)' : 'rgba(255,255,255,0.12)',
            border: m.me ? 'none' : '1px solid rgba(255,255,255,0.12)', backdropFilter: 'blur(20px)',
            color: '#fff', fontSize: 28, fontWeight: 500, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(0,0,0,0.45)',
            opacity: p, transform: `translateY(${(1 - p) * 24}px) scale(${0.85 + 0.15 * p})`, transformOrigin: m.me ? '100% 100%' : '0 100%'}}>
            {m.t}
          </div>
        );
      })}
    </div>
  );
};

// glowing breathing heart with soft rings
const Heart: React.FC<{f: number; x: number; y: number; size: number; at: number; out?: number}> = ({f, x, y, size, at, out}) => {
  const sp = useSpring(at, 13);
  const o = out === undefined ? 0 : interpolate(f, [out, out + 22], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const breath = 1 + Math.sin((f - at) / 14) * 0.04;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${(0.4 + 0.6 * sp) * breath * (1 + o * 0.4)})`,
      opacity: Math.min(1, sp * 1.4) * (1 - o), filter: `blur(${o * 14}px)`}}>
      {[0, 1, 2].map((k) => {
        const ph = ((f - at) / 70 + k / 3) % 1;
        return <div key={k} style={{position: 'absolute', left: 0, top: 0, width: size * (1 + ph * 1.4), height: size * (1 + ph * 1.4),
          transform: 'translate(-50%,-50%)', borderRadius: '50%', border: `1.5px solid rgba(255,100,130,${0.45 * (1 - ph)})`}}/>;
      })}
      <svg viewBox="0 0 100 92" width={size} style={{position: 'absolute', left: -size / 2, top: -size * 0.46, overflow: 'visible',
        filter: `drop-shadow(0 0 ${36 + Math.sin((f - at) / 14) * 12}px rgba(255,45,85,0.75))`}}>
        <defs>
          <linearGradient id={`hg${at}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFB3C1"/><stop offset="0.45" stopColor={PINK}/><stop offset="1" stopColor="#C2003A"/>
          </linearGradient>
          <linearGradient id={`hl${at}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.5"/><stop offset="0.55" stopColor="#fff" stopOpacity="0"/>
          </linearGradient>
        </defs>
        <path d="M50 88 C20 66 2 48 2 28 C2 12 14 2 28 2 C38 2 46 8 50 16 C54 8 62 2 72 2 C86 2 98 12 98 28 C98 48 80 66 50 88 Z" fill={`url(#hg${at})`}/>
        <path d="M50 88 C20 66 2 48 2 28 C2 12 14 2 28 2 C38 2 46 8 50 16 C54 8 62 2 72 2 C86 2 98 12 98 28 C98 48 80 66 50 88 Z" fill={`url(#hl${at})`}/>
      </svg>
    </div>
  );
};

const Card: React.FC<{t: string; I: any; c: string; at: number; out?: number; w?: number}> = ({t, I, c, at, out, w = 400}) => (
  <Reveal at={at} dy={36} blur={12} scale={0.93} out={out} outDur={14}>
    <Glass dark style={{width: w, height: 82, padding: '0 20px', display: 'flex', alignItems: 'center', gap: 16}}>
      <div style={{width: 50, height: 50, flex: 'none', borderRadius: 14, background: `linear-gradient(145deg, ${c}, ${c}AA)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 8px 22px ${c}55`}}>
        <I size={28} color="#fff" w={2}/>
      </div>
      <div style={{fontSize: 23, fontWeight: 600, color: '#F5F5F7', letterSpacing: -0.4, whiteSpace: 'nowrap'}}>{t}</div>
    </Glass>
  </Reveal>
);

export const S09Emotions: React.FC = () => {
  const f = useCurrentFrame();
  const enter = interpolate(f, [0, 16], [0, 1], {...clamp, easing: ease});
  const exit = interpolate(f, [399, 411], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const cam = interpolate(f, [0, 411], [1.0, 1.05], clamp);
  const tUp = interpolate(f, [100, 128], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});

  return (
    <Fill style={{background: '#000', overflow: 'hidden', opacity: enter * (1 - exit),
      transform: `scale(${(1.06 - 0.06 * enter) * cam + exit * 0.1})`, filter: `blur(${(1 - enter) * 12 + exit * 10}px)`}}>
      <Fill style={{transform: `translateX(${-f * 0.15}px)`, background:
        `radial-gradient(45% 60% at 74% 50%, rgba(255,45,85,0.20), transparent 70%),
         radial-gradient(35% 45% at 15% 20%, rgba(255,100,130,0.10), transparent 70%)`}}/>

      {/* intro heart, then support heart */}
      <Heart f={f} x={960} y={370} size={240} at={50} out={128}/>
      {OBJS.map((o) => <FloatObj key={o.src} o={o}/>)}
      <Chat f={f}/>
      <Heart f={f} x={980} y={360} size={210} at={286}/>

      {/* title */}
      <div style={{position: 'absolute', left: 90, top: 200 - tUp * 135, transform: `scale(${1 - tUp * 0.3})`, transformOrigin: '0 0'}}>
        <Reveal at={2} dy={30} blur={16}>
          <div style={{fontSize: 150, fontWeight: 800, lineHeight: 0.9, letterSpacing: -6,
            background: `linear-gradient(180deg, ${PINK}, #A8002E)`, WebkitBackgroundClip: 'text', color: 'transparent'}}>05</div>
        </Reveal>
        <Reveal at={50} dy={30} blur={14}>
          <div style={{marginTop: 14, fontSize: 64, fontWeight: 700, color: '#F5F5F7', letterSpacing: -2.4, lineHeight: 1.02}}>
            Эмоциональное<br/>состояние
          </div>
        </Reveal>
      </div>

      {/* what helps */}
      <div style={{position: 'absolute', left: 90, top: 300, display: 'flex', flexDirection: 'column', gap: 14}}>
        <Reveal at={110} dy={16} out={244} outDur={12}>
          <div style={{fontSize: 22, fontWeight: 600, color: '#86868B', marginBottom: 2}}>Нужно время для</div>
        </Reveal>
        <Card t="Отдыха" I={IHeadphones} c="#BF5AF2" at={146} out={246}/>
        <Card t="Общения с близкими" I={IChat} c="#0A84FF" at={166} out={249}/>
        <Card t="Любимых дел" I={IGuitar} c={DEEP} at={219} out={252}/>
      </div>

      {/* help message */}
      <div style={{position: 'absolute', left: 90, top: 300}}>
        <Reveal at={270} dy={20}>
          <div style={{fontSize: 24, fontWeight: 600, color: '#86868B'}}>Если что-то беспокоит</div>
        </Reveal>
        <Reveal at={314} dy={34} blur={14}>
          <div style={{marginTop: 10, fontSize: 56, fontWeight: 700, color: '#F5F5F7', letterSpacing: -2, lineHeight: 1.05}}>
            Не бойся<br/><span style={{background: `linear-gradient(90deg, ${PINK}, ${DEEP})`, WebkitBackgroundClip: 'text', color: 'transparent'}}>просить о помощи</span>
          </div>
        </Reveal>
        <div style={{marginTop: 28}}>
          <Card t="Родители и взрослые рядом" I={IPeople} c="#FF9F0A" at={362} w={440}/>
        </div>
      </div>
    </Fill>
  );
};
