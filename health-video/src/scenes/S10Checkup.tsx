import React from 'react';
import {interpolate, useCurrentFrame, Easing, Img, staticFile} from 'remotion';
import {Fill, Glass, Reveal, clamp, ease, useSpring} from '../ui';
import {IMed, IShield} from '../icons';

// Scene 10 — 85.6s..93.45s (local 0..236). local = (t - 85.6) * 30
const TEAL = '#64D2FF';
const MINT = '#30D158';
const ORANGE = '#FF9F0A';

// ECG line across the right half, one irregular beat at GX
const Y0 = 400, GX = 1010;
const BEATS = [690, 810, 930, 1130, 1250];
const beat = (b: number) =>
  `L${b - 30},${Y0} Q${b - 22},${Y0 - 10} ${b - 14},${Y0} L${b - 6},${Y0} L${b - 2},${Y0 + 10} L${b + 4},${Y0 - 62} L${b + 10},${Y0 + 22} L${b + 16},${Y0} Q${b + 30},${Y0 - 14} ${b + 44},${Y0}`;
const BASE = `M600,${Y0} ` + BEATS.map((b) => (b > GX ? '' : beat(b))).join(' ') + ` L${GX - 22},${Y0} M${GX + 22},${Y0} ` +
  BEATS.filter((b) => b > GX).map(beat).join(' ') + ` L1300,${Y0}`;
const GLITCH = `M${GX - 22},${Y0} L${GX - 14},${Y0 - 30} L${GX - 8},${Y0 + 20} L${GX - 2},${Y0 - 44} L${GX + 4},${Y0 + 32} L${GX + 10},${Y0 - 18} L${GX + 16},${Y0 + 8} L${GX + 22},${Y0}`;

const Ecg: React.FC<{f: number; found: number; draw: number; glow?: boolean}> = ({f, found, draw, glow = true}) => {
  const gc = found > 0 ? `rgb(${255},${Math.round(255 - (255 - 159) * found)},${Math.round(255 - 245 * found)})` : '#fff';
  return (
    <svg width={1280} height={720} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible',
      WebkitMaskImage: glow ? 'linear-gradient(90deg, transparent 600px, #000 690px, #000 1220px, transparent 1280px)' : undefined}}>
      <path d={BASE} fill="none" stroke={MINT} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round"
        pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw}
        style={{filter: glow ? `drop-shadow(0 0 8px ${MINT})` : undefined}}/>
      <path d={GLITCH} fill="none" stroke={gc} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round"
        opacity={interpolate(draw, [0.55, 0.62], [0, 1], clamp)}
        style={{filter: glow ? `drop-shadow(0 0 ${8 + found * 10}px ${found > 0 ? ORANGE : MINT})` : undefined}}/>
    </svg>
  );
};

// magnifier.png is 725x478; inner lens centre ≈ (170,160), radius ≈ 128
const MW = 430, MS = MW / 725, LCX = 170 * MS, LCY = 160 * MS, LR = 124 * MS, ZOOM = 1.9;

const Magnifier: React.FC<{f: number; found: number; draw: number}> = ({f, found, draw}) => {
  const sp = useSpring(140, 15);
  const pIn = interpolate(f, [140, 156], [0, 1], clamp);
  const move = interpolate(f, [142, 186], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const out = interpolate(f, [222, 236], [0, 1], clamp);
  const lx = 720 + (GX - 720) * move + Math.sin(f / 7) * 4 * (1 - move);
  const ly = Y0 - 12 + Math.sin(f / 18) * 5 + (1 - sp) * 120;
  return (
    <div style={{position: 'absolute', left: lx - LCX, top: ly - LCY, width: MW, opacity: pIn * (1 - out),
      filter: `blur(${(1 - pIn) * 10}px)`, transform: `scale(${0.7 + 0.3 * sp})`, transformOrigin: `${LCX}px ${LCY}px`}}>
      <Img src={staticFile('img/magnifier.png')} style={{width: '100%', filter: 'drop-shadow(0 30px 30px rgba(0,0,0,0.8))'}}/>
      {/* magnified view inside the lens */}
      <div style={{position: 'absolute', left: LCX - LR, top: LCY - LR, width: LR * 2, height: LR * 2, borderRadius: '50%', overflow: 'hidden',
        background: 'radial-gradient(circle at 40% 35%, rgba(40,48,56,0.92), rgba(8,10,14,0.96))',
        boxShadow: 'inset 0 0 18px rgba(0,0,0,0.9), inset 0 0 2px rgba(255,255,255,0.4)'}}>
        <div style={{position: 'absolute', left: LR - lx, top: LR - ly, width: 1280, height: 720,
          transform: `scale(${ZOOM})`, transformOrigin: `${lx}px ${ly}px`}}>
          <Ecg f={f} found={found} draw={draw} glow={false}/>
        </div>
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%',
          background: 'linear-gradient(140deg, rgba(255,255,255,0.22), rgba(255,255,255,0) 40%)'}}/>
      </div>
    </div>
  );
};

const Card: React.FC<{t: string; I: any; c: string; at: number; tag?: string}> = ({t, I, c, at, tag}) => (
  <Reveal at={at} dy={36} blur={12} scale={0.93}>
    <Glass dark style={{width: 440, height: 82, padding: '0 20px', display: 'flex', alignItems: 'center', gap: 16}}>
      <div style={{width: 50, height: 50, flex: 'none', borderRadius: 14, background: `linear-gradient(145deg, ${c}, ${c}AA)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 8px 22px ${c}55`}}>
        <I size={28} color="#fff" w={2}/>
      </div>
      <div style={{fontSize: 23, fontWeight: 600, color: '#F5F5F7', letterSpacing: -0.4, whiteSpace: 'nowrap', flex: 1}}>{t}</div>
      {tag && <div style={{fontSize: 16, fontWeight: 600, color: c, padding: '6px 12px', borderRadius: 999, background: `${c}22`, whiteSpace: 'nowrap'}}>{tag}</div>}
    </Glass>
  </Reveal>
);

export const S10Checkup: React.FC = () => {
  const f = useCurrentFrame();
  const enter = interpolate(f, [0, 16], [0, 1], {...clamp, easing: ease});
  const exit = interpolate(f, [224, 236], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const cam = interpolate(f, [0, 236], [1.0, 1.05], clamp);
  const tUp = interpolate(f, [88, 114], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});

  // stethoscope
  const st = useSpring(70, 14);
  const stIn = interpolate(f, [70, 88], [0, 1], clamp);
  const stOut = interpolate(f, [122, 146], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});

  const draw = interpolate(f, [128, 170], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const found = interpolate(f, [184, 196], [0, 1], clamp);
  const ring = interpolate(f, [186, 216], [0, 1], clamp);
  const pill = interpolate(f, [192, 206], [0, 1], {...clamp, easing: ease});

  return (
    <Fill style={{background: '#000', overflow: 'hidden', opacity: enter * (1 - exit),
      transform: `scale(${(1.06 - 0.06 * enter) * cam + exit * 0.1})`, filter: `blur(${(1 - enter) * 12 + exit * 10}px)`}}>
      <Fill style={{transform: `translateX(${-f * 0.15}px)`, background:
        `radial-gradient(45% 60% at 74% 50%, rgba(48,209,88,0.15), transparent 70%),
         radial-gradient(35% 45% at 15% 20%, rgba(100,210,255,0.10), transparent 70%)`}}/>

      {/* stethoscope */}
      <div style={{position: 'absolute', left: 1000 - f * 0.12 + stOut * 360, top: 360 + Math.sin(f / 26) * 8 + (1 - st) * 90 - stOut * 120, width: 290,
        transform: `translate(-50%,-50%) scale(${(0.55 + 0.45 * st) * (1 + stOut * 0.25)}) rotate(${-6 + Math.sin(f / 50) * 3}deg)`,
        opacity: stIn * (1 - stOut), filter: `blur(${(1 - stIn) * 12 + stOut * 10}px)`}}>
        <Img src={staticFile('img/stethoscope.png')} style={{width: '100%', filter: 'drop-shadow(0 26px 26px rgba(0,0,0,0.75))'}}/>
      </div>

      {/* ECG + detection */}
      <Ecg f={f} found={found} draw={draw}/>
      <div style={{position: 'absolute', left: GX, top: Y0, width: 80 + ring * 160, height: 80 + ring * 160, transform: 'translate(-50%,-50%)',
        borderRadius: '50%', border: `2px solid rgba(255,159,10,${ring > 0 ? 0.8 * (1 - ring) : 0})`}}/>
      <Magnifier f={f} found={found} draw={draw}/>
      <div style={{position: 'absolute', left: GX - 120, top: Y0 - 190, opacity: pill, transform: `translateY(${(1 - pill) * 14}px) scale(${0.9 + 0.1 * pill})`}}>
        <Glass dark style={{padding: '10px 18px', borderRadius: 999, display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap'}}>
          <div style={{width: 12, height: 12, borderRadius: '50%', background: ORANGE, boxShadow: `0 0 12px ${ORANGE}`}}/>
          <div style={{fontSize: 20, fontWeight: 600, color: '#F5F5F7'}}>Замечено вовремя</div>
        </Glass>
      </div>

      {/* title */}
      <div style={{position: 'absolute', left: 90, top: 200 - tUp * 135, transform: `scale(${1 - tUp * 0.3})`, transformOrigin: '0 0'}}>
        <Reveal at={2} dy={30} blur={16}>
          <div style={{fontSize: 150, fontWeight: 800, lineHeight: 0.9, letterSpacing: -6,
            background: `linear-gradient(180deg, ${MINT}, #0B6B2A)`, WebkitBackgroundClip: 'text', color: 'transparent'}}>06</div>
        </Reveal>
        <Reveal at={52} dy={30} blur={14}>
          <div style={{marginTop: 14, fontSize: 64, fontWeight: 700, color: '#F5F5F7', letterSpacing: -2.4, lineHeight: 1.02}}>
            Профилактические<br/>осмотры
          </div>
        </Reveal>
      </div>

      <div style={{position: 'absolute', left: 90, top: 300, display: 'flex', flexDirection: 'column', gap: 14}}>
        <Card t="Осмотр у врача" I={IMed} c={TEAL} at={98} tag="раз в год"/>
        <Card t="Вовремя заметить проблемы" I={IShield} c={MINT} at={150}/>
      </div>
    </Fill>
  );
};
