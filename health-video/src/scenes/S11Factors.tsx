import React from 'react';
import {interpolate, useCurrentFrame, Easing} from 'remotion';
import {Fill, Glass, Reveal, clamp, ease, useSpring} from '../ui';
import {IDna, IGlobe, IDots, IHeartS, IPerson} from '../icons';

// Scene 11 — 93.47s..105.0s (local 0..346). local = (t - 93.47) * 30
const VIOLET = '#BF5AF2';
const TEAL = '#64D2FF';
const MINT = '#30D158';
const CX = 640, CY = 380;

type Sat = {t: string; I: any; c: string; at: number; x: number; y: number};
const SATS: Sat[] = [
  {t: 'Наследственность', I: IDna, c: VIOLET, at: 118, x: 250, y: 300},
  {t: 'Окружающая среда', I: IGlobe, c: TEAL, at: 146, x: 1030, y: 300},
  {t: 'Другие факторы', I: IDots, c: '#FF9F0A', at: 186, x: 640, y: 600},
];

const Satellite: React.FC<{s: Sat; f: number; i: number}> = ({s, f, i}) => {
  const sp = useSpring(s.at, 15);
  const pIn = interpolate(f, [s.at, s.at + 16], [0, 1], clamp);
  const out = interpolate(f, [212 + i * 3, 236 + i * 3], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const dx = s.x - CX, dy = s.y - CY;
  const x = s.x + Math.sin((f + i * 40) / 34) * 6 + out * dx * 0.6;
  const y = s.y + Math.cos((f + i * 40) / 30) * 6 + (1 - sp) * 40 + out * dy * 0.6;
  const ddx = x - CX, ddy = y - CY, dl = Math.hypot(ddx, ddy), ux = ddx / dl, uy = ddy / dl;
  const hw = s.t.length * 6.6 + 60, tt = Math.min(hw / Math.max(Math.abs(ddx), 1e-3), 50 / Math.max(Math.abs(ddy), 1e-3));
  const ex = ddx * tt, ey = ddy * tt;
  const line = interpolate(f, [s.at - 6, s.at + 14], [0, 1], {...clamp, easing: ease});
  return (
    <>
      <svg width={1280} height={720} style={{position: 'absolute', left: 0, top: 0, opacity: (1 - out) * 0.9}}>
        <defs>
          <linearGradient id={`ln${i}`} gradientUnits="userSpaceOnUse" x1={CX} y1={CY} x2={x} y2={y}>
            <stop offset="0" stopColor="#fff" stopOpacity="0.05"/><stop offset="1" stopColor={s.c} stopOpacity="0.8"/>
          </linearGradient>
        </defs>
        <line x1={CX + ux * 112} y1={CY + uy * 112} x2={CX + ux * 112 + (x - ex - CX - ux * 112) * line} y2={CY + uy * 112 + (y - ey - CY - uy * 112) * line} stroke={`url(#ln${i})`} strokeWidth={2} strokeDasharray="2 8" strokeLinecap="round"/>
      </svg>
      <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${(0.8 + 0.2 * sp) * (1 - out * 0.2)})`,
        opacity: pIn * (1 - out), filter: `blur(${(1 - pIn) * 12 + out * 10}px)`}}>
        <Glass dark style={{height: 82, padding: '0 24px 0 18px', display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap'}}>
          <div style={{width: 50, height: 50, flex: 'none', borderRadius: 14, background: `linear-gradient(145deg, ${s.c}, ${s.c}AA)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 8px 22px ${s.c}55`}}>
            <s.I size={28} color="#fff" w={2}/>
          </div>
          <div style={{fontSize: 24, fontWeight: 600, color: '#F5F5F7', letterSpacing: -0.4}}>{s.t}</div>
        </Glass>
      </div>
    </>
  );
};

const Core: React.FC<{f: number}> = ({f}) => {
  const sp = useSpring(84, 14);
  // phase 3: move down a bit and fill the ring
  const mv = interpolate(f, [214, 250], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const fill = interpolate(f, [286, 330], [0, 0.86], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const y = CY + mv * 80;
  const R = 92 + mv * 8;
  const C = 2 * Math.PI * R;
  const breath = 1 + Math.sin(f / 16) * 0.015;
  const icon = interpolate(f, [228, 248], [0, 1], clamp);
  return (
    <div style={{position: 'absolute', left: CX, top: y, transform: `translate(-50%,-50%) scale(${(0.4 + 0.6 * sp) * breath})`, opacity: Math.min(1, sp * 1.4)}}>
      <div style={{position: 'absolute', left: -R * 2, top: -R * 2, width: R * 4, height: R * 4, borderRadius: '50%',
        background: `radial-gradient(circle, rgba(48,209,88,${0.10 + fill * 0.25}), transparent 62%)`}}/>
      <svg width={R * 2 + 40} height={R * 2 + 40} style={{position: 'absolute', left: -R - 20, top: -R - 20, overflow: 'visible'}}>
        <defs>
          <linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={TEAL}/><stop offset="1" stopColor={MINT}/></linearGradient>
        </defs>
        <circle cx={R + 20} cy={R + 20} r={R} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.12)" strokeWidth={14}/>
        <circle cx={R + 20} cy={R + 20} r={R} fill="none" stroke="url(#cg)" strokeWidth={14} strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - fill)} transform={`rotate(-90 ${R + 20} ${R + 20})`}
          opacity={fill > 0.005 ? 1 : 0} style={{filter: `drop-shadow(0 0 12px ${MINT})`}}/>
      </svg>
      {/* label: "Здоровье" -> person/heart */}
      <div style={{position: 'absolute', left: 0, top: 0, transform: 'translate(-50%,-50%)', fontSize: 26, fontWeight: 700, color: '#F5F5F7',
        letterSpacing: -0.5, opacity: 1 - icon, whiteSpace: 'nowrap'}}>Здоровье</div>
      <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * icon})`, opacity: icon,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
        <div style={{position: 'relative', width: 90, height: 90}}>
          <div style={{position: 'absolute', left: 6, top: 4}}><IPerson size={72} color="#fff" w={1.6}/></div>
          <div style={{position: 'absolute', right: -6, bottom: -2, transform: `scale(${1 + Math.max(0, Math.sin(f / 9)) * 0.12 * (fill > 0.5 ? 1 : 0)})`,
            filter: fill > 0.5 ? 'drop-shadow(0 0 8px #FF375F)' : undefined}}>
            <IHeartS size={36} color={fill > 0.5 ? '#FF375F' : 'rgba(255,255,255,0.45)'} w={2.2}/>
          </div>
        </div>
      </div>
    </div>
  );
};

export const S11Factors: React.FC = () => {
  const f = useCurrentFrame();
  const enter = interpolate(f, [0, 16], [0, 1], {...clamp, easing: ease});
  const exit = interpolate(f, [334, 346], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const cam = interpolate(f, [0, 346], [1.0, 1.05], clamp);
  const hue = interpolate(f, [200, 260], [0, 1], clamp);

  return (
    <Fill style={{background: '#000', overflow: 'hidden', opacity: enter * (1 - exit),
      transform: `scale(${(1.06 - 0.06 * enter) * cam + exit * 0.1})`, filter: `blur(${(1 - enter) * 12 + exit * 10}px)`}}>
      <Fill style={{opacity: 1 - hue, background:
        `radial-gradient(40% 55% at 50% 52%, rgba(191,90,242,0.16), transparent 70%), radial-gradient(30% 40% at 85% 30%, rgba(100,210,255,0.10), transparent 70%)`}}/>
      <Fill style={{opacity: hue, background:
        `radial-gradient(40% 55% at 50% 65%, rgba(48,209,88,0.16), transparent 70%), radial-gradient(30% 40% at 15% 25%, rgba(100,210,255,0.10), transparent 70%)`}}/>

      {/* phase 1 statement */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 255, textAlign: 'center'}}>
        <Reveal at={4} dy={30} blur={16} out={70} outDur={14}>
          <div style={{fontSize: 76, fontWeight: 700, color: '#F5F5F7', letterSpacing: -3, lineHeight: 1.05}}>Не всё зависит</div>
        </Reveal>
        <Reveal at={22} dy={30} blur={16} out={73} outDur={14}>
          <div style={{fontSize: 76, fontWeight: 700, letterSpacing: -3, lineHeight: 1.1,
            background: `linear-gradient(90deg, ${VIOLET}, ${TEAL})`, WebkitBackgroundClip: 'text', color: 'transparent'}}>только от нас</div>
        </Reveal>
      </div>

      {/* phase 2 */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 92, textAlign: 'center'}}>
        <Reveal at={84} dy={22} blur={12} out={208} outDur={14}>
          <div style={{fontSize: 44, fontWeight: 700, color: '#F5F5F7', letterSpacing: -1.6}}>На здоровье влияют</div>
        </Reveal>
      </div>
      {SATS.map((s, i) => <Satellite key={s.t} s={s} f={f} i={i}/>)}
      <Core f={f}/>

      {/* phase 3 */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center'}}>
        <Reveal at={220} dy={26} blur={14}>
          <div style={{fontSize: 30, fontWeight: 600, color: '#86868B'}}>Но каждый из нас</div>
        </Reveal>
        <Reveal at={252} dy={30} blur={14}>
          <div style={{marginTop: 6, fontSize: 64, fontWeight: 700, letterSpacing: -2.4, lineHeight: 1.08,
            background: `linear-gradient(90deg, ${TEAL}, ${MINT})`, WebkitBackgroundClip: 'text', color: 'transparent'}}>может сделать многое</div>
        </Reveal>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 604, display: 'flex', justifyContent: 'center'}}>
        <Reveal at={300} dy={24} blur={12}>
          <Glass dark style={{padding: '12px 24px', borderRadius: 999, display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap'}}>
            <div style={{width: 12, height: 12, borderRadius: '50%', background: MINT, boxShadow: `0 0 12px ${MINT}`}}/>
            <div style={{fontSize: 24, fontWeight: 600, color: '#F5F5F7'}}>Хорошее самочувствие</div>
          </Glass>
        </Reveal>
      </div>
    </Fill>
  );
};
