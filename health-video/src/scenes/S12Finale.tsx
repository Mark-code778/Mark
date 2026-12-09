import React from 'react';
import {interpolate, useCurrentFrame, Easing} from 'remotion';
import {Fill, Reveal, clamp, ease, useSpring} from '../ui';
import {IMed, IApple, IRun, IMoon, IDrop, IHand, ISmile} from '../icons';
import {Heart3D} from './S01Intro';

// Scene 12 — 105.0s..116.5s (local 0..345). local = (t - 105) * 30
const RED = '#FF375F';
const MINT = '#30D158';
const TEAL = '#64D2FF';
const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const SICK = 2;

const Day: React.FC<{d: string; i: number; f: number}> = ({d, i, f}) => {
  const pIn = interpolate(f, [56 + i * 3, 72 + i * 3], [0, 1], {...clamp, easing: ease});
  const sick = interpolate(f, [92, 104], [0, 1], clamp) * (1 - interpolate(f, [140, 150], [0, 1], clamp));
  const g = interpolate(f, [143 + i * 4, 153 + i * 4], [0, 1], {...clamp, easing: ease});
  const isSick = i === SICK;
  const bg = g > 0 ? `rgba(48,209,88,${0.10 + g * 0.18})` : isSick && sick > 0 ? `rgba(255,55,95,${0.08 + sick * 0.2})` : 'rgba(255,255,255,0.06)';
  const bc = g > 0 ? `rgba(48,209,88,${0.25 + g * 0.5})` : isSick && sick > 0 ? `rgba(255,55,95,${0.3 + sick * 0.5})` : 'rgba(255,255,255,0.12)';
  return (
    <div style={{width: 96, height: 118, borderRadius: 22, background: bg, border: `1.5px solid ${bc}`, backdropFilter: 'blur(20px)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '16px 0 18px',
      opacity: pIn, transform: `translateY(${(1 - pIn) * 30}px) scale(${1 + (isSick ? sick * 0.08 : 0) + g * 0.04 * Math.exp(-((f - 150 - i * 4) ** 2) / 40)})`,
      boxShadow: g > 0 ? `0 0 ${24 * g}px rgba(48,209,88,0.35)` : isSick && sick > 0 ? `0 0 ${26 * sick}px rgba(255,55,95,0.45)` : '0 12px 30px rgba(0,0,0,0.4)'}}>
      <div style={{fontSize: 20, fontWeight: 600, color: g > 0.5 ? '#F5F5F7' : '#86868B'}}>{d}</div>
      <div style={{position: 'relative', width: 40, height: 40}}>
        {isSick && <div style={{position: 'absolute', inset: 0, opacity: sick, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <IMed size={34} color={RED} w={2}/></div>}
        <svg viewBox="0 0 40 40" width={40} height={40} style={{position: 'absolute', inset: 0, opacity: g > 0.02 ? 1 : 0}}>
          <circle cx={20} cy={20} r={17} fill={MINT} opacity={g}/>
          <path d="M12 20.5 L18 26.5 L28.5 14.5" fill="none" stroke="#fff" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={26} strokeDashoffset={26 * (1 - g)}/>
        </svg>
      </div>
    </div>
  );
};

const HABITS = [
  {I: IApple, c: MINT}, {I: IRun, c: '#FF9F0A'}, {I: IMoon, c: '#5E5CE6'}, {I: IDrop, c: TEAL}, {I: IHand, c: '#0A84FF'}, {I: ISmile, c: '#FF6482'},
];

export const S12Finale: React.FC = () => {
  const f = useCurrentFrame();
  const enter = interpolate(f, [0, 16], [0, 1], {...clamp, easing: ease});
  const fadeOut = interpolate(f, [318, 345], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const cam = interpolate(f, [0, 345], [1.0, 1.05], clamp);
  const p1out = interpolate(f, [166, 184], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const hs = useSpring(178, 14);
  const ph = (f - 178) % 34;
  const beat = f < 178 ? 0 : Math.max(Math.exp(-((ph - 2) ** 2) / 6), 0.6 * Math.exp(-((ph - 9) ** 2) / 6));
  const warm = interpolate(f, [175, 220], [0, 1], clamp);

  return (
    <Fill style={{background: '#000', overflow: 'hidden', opacity: enter * (1 - fadeOut),
      transform: `scale(${(1.06 - 0.06 * enter) * cam})`, filter: `blur(${(1 - enter) * 12 + fadeOut * 6}px)`}}>
      <Fill style={{transform: `translateX(${-f * 0.12}px)`, opacity: 1 - warm * 0.6, background:
        `radial-gradient(45% 55% at 50% 70%, rgba(48,209,88,0.13), transparent 70%), radial-gradient(35% 45% at 20% 20%, rgba(100,210,255,0.10), transparent 70%)`}}/>
      <Fill style={{opacity: warm, background: `radial-gradient(40% 50% at 50% 34%, rgba(255,45,85,0.22), transparent 70%)`}}/>

      {/* phase 1–2: week */}
      <div style={{opacity: 1 - p1out, filter: `blur(${p1out * 12}px)`, transform: `scale(${1 - p1out * 0.05})`}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center'}}>
          <Reveal at={0} dy={20} blur={10}>
            <div style={{fontSize: 30, fontWeight: 600, color: '#86868B'}}>Помните</div>
          </Reveal>
          <div style={{position: 'relative', height: 160}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 10}}>
              <Reveal at={18} dy={26} blur={14} out={112} outDur={12}>
                <div style={{fontSize: 64, fontWeight: 700, color: '#F5F5F7', letterSpacing: -2.4, lineHeight: 1.08}}>Здоровье — не только</div>
              </Reveal>
              <Reveal at={74} dy={26} blur={14} out={114} outDur={12}>
                <div style={{fontSize: 64, fontWeight: 700, letterSpacing: -2.4, lineHeight: 1.08,
                  background: `linear-gradient(90deg, #FF8FA6, ${RED})`, WebkitBackgroundClip: 'text', color: 'transparent'}}>во время болезни</div>
              </Reveal>
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 10}}>
              <Reveal at={120} dy={26} blur={14}>
                <div style={{fontSize: 64, fontWeight: 700, color: '#F5F5F7', letterSpacing: -2.4, lineHeight: 1.08}}>Заботься о нём</div>
              </Reveal>
              <Reveal at={140} dy={26} blur={14}>
                <div style={{fontSize: 64, fontWeight: 700, letterSpacing: -2.4, lineHeight: 1.08,
                  background: `linear-gradient(90deg, ${TEAL}, ${MINT})`, WebkitBackgroundClip: 'text', color: 'transparent'}}>каждый день</div>
              </Reveal>
            </div>
          </div>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 430, display: 'flex', justifyContent: 'center', gap: 14}}>
          {DAYS.map((d, i) => <Day key={d} d={d} i={i} f={f}/>)}
        </div>
      </div>

      {/* phase 3: responsibility */}
      <div style={{position: 'absolute', left: 640, top: 205, transform: `translate(-50%,-50%) scale(${0.3 + 0.7 * hs})`, opacity: Math.min(1, hs * 1.5)}}>
        <Heart3D size={170} beat={beat}/>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center'}}>
        <Reveal at={180} dy={26} blur={14}>
          <div style={{fontSize: 44, fontWeight: 700, color: '#F5F5F7', letterSpacing: -1.6}}>Ответственность за своё здоровье</div>
        </Reveal>
        <Reveal at={226} dy={30} blur={14}>
          <div style={{marginTop: 8, fontSize: 60, fontWeight: 800, letterSpacing: -2.4, lineHeight: 1.1,
            background: `linear-gradient(90deg, #FF8FA6, ${RED} 40%, #FF9F0A)`, WebkitBackgroundClip: 'text', color: 'transparent'}}>начинается с простых поступков</div>
        </Reveal>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 545, display: 'flex', justifyContent: 'center', gap: 18}}>
        {HABITS.map(({I, c}, i) => (
          <Reveal key={i} at={250 + i * 5} dy={24} blur={10} scale={0.8}>
            <div style={{width: 64, height: 64, borderRadius: 18, background: `linear-gradient(145deg, ${c}, ${c}AA)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 10px 26px ${c}55`}}>
              <I size={34} color="#fff" w={2}/>
            </div>
          </Reveal>
        ))}
      </div>
    </Fill>
  );
};
