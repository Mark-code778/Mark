import React from 'react';
import {interpolate, useCurrentFrame, Easing, Img, staticFile} from 'remotion';
import {Fill, Glass, Reveal, clamp, ease, useSpring} from '../ui';
import {IShoe, IDumbbell, IBall, IShield, ISmile} from '../icons';

// Scene 6 — 37.6s..49.93s (local 0..370). local = (t - 37.6) * 30
const ORANGE = '#FF9F0A';
const RING = [
  {c1: '#FA114F', c2: '#FF6482', r: 150}, // move
  {c1: '#7AE52A', c2: '#C2FF5C', r: 112}, // exercise
  {c1: '#00C7E5', c2: '#6CF3FF', r: 74},  // stand
];
const CX = 930, CY = 370, SW = 32;

const ease3 = (f: number, keys: [number, number][]) => {
  // piecewise eased progress from [frame, value] keys
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f0, v0] = keys[i - 1], [f1, v1] = keys[i];
    if (f >= f0) v = v0 + (v1 - v0) * interpolate(f, [f0, f1], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  }
  return v;
};

const Rings: React.FC<{f: number}> = ({f}) => {
  const prog = [
    ease3(f, [[18, 0], [60, 0.32], [185, 0.32], [215, 0.72], [326, 0.72], [350, 1]]),
    ease3(f, [[24, 0], [64, 0.22], [209, 0.22], [240, 0.7], [330, 0.7], [354, 1]]),
    ease3(f, [[30, 0], [68, 0.28], [243, 0.28], [272, 0.8], [334, 0.8], [358, 1]]),
  ];
  const done = interpolate(f, [350, 362], [0, 1], clamp);
  return (
    <svg width={1280} height={720} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <defs>
        {RING.map((r, i) => (
          <linearGradient key={i} id={`rg${i}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={r.c1}/><stop offset="1" stopColor={r.c2}/>
          </linearGradient>
        ))}
      </defs>
      {RING.map((r, i) => {
        const C = 2 * Math.PI * r.r;
        const p = prog[i];
        const ang = -90 + 360 * p;
        const ex = CX + r.r * Math.cos((ang * Math.PI) / 180), ey = CY + r.r * Math.sin((ang * Math.PI) / 180);
        return (
          <g key={i}>
            <circle cx={CX} cy={CY} r={r.r} fill="none" stroke={r.c1} strokeOpacity={0.18} strokeWidth={SW}/>
            <circle cx={CX} cy={CY} r={r.r} fill="none" stroke={`url(#rg${i})`} strokeWidth={SW} strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - p)} transform={`rotate(-90 ${CX} ${CY})`}
              style={{filter: `drop-shadow(0 0 ${8 + done * 18}px ${r.c1}${done > 0 ? 'cc' : '88'})`}}/>
            {p > 0.01 && p < 0.995 && <circle cx={ex} cy={ey} r={SW / 2 - 1} fill={r.c2} style={{filter: 'drop-shadow(0 0 4px rgba(0,0,0,0.6))'}}/>}
          </g>
        );
      })}
    </svg>
  );
};

type Obj = {src: string; x: number; y: number; w: number; at: number; rot: number; depth: number};
const OBJS: Obj[] = [
  {src: 'sneakers', x: 710, y: 605, w: 220, at: 185, rot: -6, depth: 0.9},
  {src: 'dumbbell', x: 1140, y: 160, w: 230, at: 209, rot: -18, depth: 0.7},
  {src: 'ball', x: 1150, y: 575, w: 170, at: 243, rot: 0, depth: 1},
];
const FloatObj: React.FC<{o: Obj}> = ({o}) => {
  const f = useCurrentFrame();
  const sp = useSpring(o.at, 14);
  const pIn = interpolate(f, [o.at, o.at + 20], [0, 1], clamp);
  const float = Math.sin((f + o.at) / 26) * 8 * o.depth;
  const spin = o.src === 'ball' ? (f - o.at) * 0.6 : Math.sin(f / 50) * 4;
  return (
    <div style={{position: 'absolute', left: o.x - f * 0.1 * o.depth, top: o.y + float + (1 - sp) * 80, width: o.w,
      transform: `translate(-50%,-50%) scale(${0.5 + 0.5 * sp}) rotate(${o.rot + spin}deg)`,
      opacity: pIn, filter: `blur(${(1 - pIn) * 12}px)`}}>
      <Img src={staticFile(`img/${o.src}.png`)} style={{width: '100%', filter: 'drop-shadow(0 26px 26px rgba(0,0,0,0.75))'}}/>
    </div>
  );
};

const Card: React.FC<{t: string; I: any; c: string; at: number; out?: number; big?: boolean}> = ({t, I, c, at, out, big}) => (
  <Reveal at={at} dy={36} blur={12} scale={0.93} out={out} outDur={14}>
    <Glass dark style={{height: big ? 92 : 78, width: big ? 410 : 360, padding: '0 20px', display: 'flex', alignItems: 'center', gap: 16}}>
      <div style={{width: big ? 52 : 46, height: big ? 52 : 46, flex: 'none', borderRadius: 14, background: `linear-gradient(145deg, ${c}, ${c}AA)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 8px 22px ${c}55`}}>
        <I size={big ? 28 : 26} color="#fff" w={2}/>
      </div>
      <div style={{fontSize: big ? 24 : 22, fontWeight: 600, color: '#F5F5F7', letterSpacing: -0.4, whiteSpace: 'nowrap'}}>{t}</div>
    </Glass>
  </Reveal>
);

export const S06Activity: React.FC = () => {
  const f = useCurrentFrame();
  const enter = interpolate(f, [0, 16], [0, 1], {...clamp, easing: ease});
  const exit = interpolate(f, [358, 370], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const cam = interpolate(f, [0, 370], [1.0, 1.05], clamp);
  const tUp = interpolate(f, [150, 178], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const ringsIn = interpolate(f, [6, 36], [0, 1], {...clamp, easing: ease});
  const strike = interpolate(f, [116, 134], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});

  return (
    <Fill style={{background: '#000', overflow: 'hidden', opacity: enter * (1 - exit),
      transform: `scale(${(1.06 - 0.06 * enter) * cam + exit * 0.1})`, filter: `blur(${(1 - enter) * 12 + exit * 10}px)`}}>
      <Fill style={{transform: `translateX(${-f * 0.15}px)`, background:
        `radial-gradient(40% 55% at 73% 50%, rgba(250,17,79,0.16), transparent 70%),
         radial-gradient(35% 45% at 20% 25%, rgba(255,159,10,0.12), transparent 70%),
         radial-gradient(30% 40% at 90% 85%, rgba(0,199,229,0.10), transparent 70%)`}}/>

      {/* activity rings */}
      <div style={{position: 'absolute', inset: 0, opacity: ringsIn, transformOrigin: `${CX}px ${CY}px`,
        transform: `scale(${0.85 + 0.15 * ringsIn}) rotate(${(1 - ringsIn) * -30}deg)`}}>
        <Rings f={f}/>
      </div>
      {OBJS.map((o) => <FloatObj key={o.src} o={o}/>)}

      {/* title */}
      <div style={{position: 'absolute', left: 90, top: 190 - tUp * 125, transform: `scale(${1 - tUp * 0.3})`, transformOrigin: '0 0'}}>
        <Reveal at={2} dy={30} blur={16}>
          <div style={{fontSize: 150, fontWeight: 800, lineHeight: 0.9, letterSpacing: -6,
            background: `linear-gradient(180deg, ${ORANGE}, #8A4B00)`, WebkitBackgroundClip: 'text', color: 'transparent'}}>02</div>
        </Reveal>
        <Reveal at={18} dy={30} blur={14}>
          <div style={{marginTop: 14, fontSize: 64, fontWeight: 700, color: '#F5F5F7', letterSpacing: -2.4, lineHeight: 1.02}}>
            Физическая<br/>активность
          </div>
        </Reveal>
      </div>

      {/* "не обязательно профессиональный спорт" */}
      <div style={{position: 'absolute', left: 90, top: 520}}>
        <Reveal at={70} dy={26} out={150} outDur={14}>
          <div style={{fontSize: 22, fontWeight: 600, color: '#86868B'}}>Не обязательно</div>
          <div style={{position: 'relative', display: 'inline-block', marginTop: 6, fontSize: 36, fontWeight: 700,
            color: `rgba(245,245,247,${1 - strike * 0.55})`, letterSpacing: -1}}>
            Профессиональный спорт
            <div style={{position: 'absolute', left: -4, top: '54%', height: 4, borderRadius: 2, width: `${strike * 104}%`,
              background: '#FF453A', boxShadow: '0 0 10px #FF453A'}}/>
          </div>
        </Reveal>
      </div>

      {/* activities */}
      <div style={{position: 'absolute', left: 90, top: 300, display: 'flex', flexDirection: 'column', gap: 14}}>
        <Card t="Прогулка" I={IShoe} c="#FA114F" at={185} out={262}/>
        <Card t="Утренняя зарядка" I={IDumbbell} c="#7AE52A" at={209} out={265}/>
        <Card t="Подвижные игры" I={IBall} c="#00C7E5" at={243} out={268}/>
      </div>
      {/* benefits */}
      <div style={{position: 'absolute', left: 90, top: 330, display: 'flex', flexDirection: 'column', gap: 16}}>
        <Reveal at={282} dy={0} dx={-40} blur={12}>
          <div style={{fontSize: 22, fontWeight: 600, color: '#86868B', marginBottom: 2}}>Помогают</div>
        </Reveal>
        <Card t="Укреплять организм" I={IShield} c={ORANGE} at={290} big/>
        <Card t="Улучшать настроение" I={ISmile} c="#FFD60A" at={326} big/>
      </div>
    </Fill>
  );
};
