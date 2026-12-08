import React from 'react';
import {interpolate, useCurrentFrame, Easing} from 'remotion';
import {Fill, Glass, Reveal, clamp, ease} from '../ui';
import {IBook, IBag, IStar, ISmile} from '../icons';

const HEART = 'M50 88 C20 66 6 50 6 32 C6 18 17 8 30 8 C39 8 46 13 50 20 C54 13 61 8 70 8 C83 8 94 18 94 32 C94 50 80 66 50 88 Z';

export const Heart3D: React.FC<{size: number; beat: number}> = ({size, beat}) => (
  <svg width={size} height={size} viewBox="0 0 100 96" style={{overflow: 'visible', transform: `scale(${1 + beat * 0.06})`,
    filter: `drop-shadow(0 0 ${30 + beat * 30}px rgba(255,45,85,${0.45 + beat * 0.25})) drop-shadow(0 24px 30px rgba(0,0,0,0.6))`}}>
    <defs>
      <linearGradient id="hg" x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0" stopColor="#FF8FA6"/><stop offset="0.45" stopColor="#FF2D55"/><stop offset="1" stopColor="#B0002E"/>
      </linearGradient>
      <radialGradient id="hl" cx="0.32" cy="0.22" r="0.45">
        <stop offset="0" stopColor="#fff" stopOpacity="0.75"/><stop offset="1" stopColor="#fff" stopOpacity="0"/>
      </radialGradient>
      <linearGradient id="rim" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.6"/><stop offset="0.5" stopColor="#fff" stopOpacity="0"/>
      </linearGradient>
    </defs>
    <path d={HEART} fill="url(#hg)"/>
    <path d={HEART} fill="url(#hl)"/>
    <path d={HEART} fill="none" stroke="url(#rim)" strokeWidth="1.2"/>
  </svg>
);

const ECG = 'M0 60 H330 L350 60 L362 30 L378 95 L392 10 L408 78 L420 60 H460 L470 52 L482 60 H1280';

export const S01Intro: React.FC = () => {
  const f = useCurrentFrame();
  // camera push-in
  const cam = interpolate(f, [0, 258], [1.0, 1.07], clamp);
  // heartbeat: lub-dub every 30 frames
  const ph = f % 34;
  const beat = Math.max(Math.exp(-((ph - 2) ** 2) / 6), 0.6 * Math.exp(-((ph - 9) ** 2) / 6));
  const heartIn = interpolate(f, [0, 30], [0, 1], {...clamp, easing: ease});
  // move hero up at ~3.6s (108f)
  const up = interpolate(f, [100, 130], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const ecgDraw = interpolate(f, [6, 70], [1600, 0], {...clamp, easing: Easing.inOut(Easing.quad)});
  const pills = [
    {t: 'Учиться', I: IBook, at: 124, c: '#5AC8FA'},
    {t: 'Работать', I: IBag, at: 146, c: '#FFD60A'},
    {t: 'Любимые дела', I: IStar, at: 168, c: '#BF5AF2'},
    {t: 'Радоваться жизни', I: ISmile, at: 205, c: '#30D158'},
  ];
  return (
    <Fill style={{background: '#000', overflow: 'hidden'}}>
      {/* aurora */}
      <Fill style={{
        background: `radial-gradient(60% 55% at ${50 + Math.sin(f / 60) * 6}% ${46 - up * 8}%, rgba(255,45,85,0.28), transparent 70%),
                     radial-gradient(45% 50% at ${22 + Math.cos(f / 70) * 5}% 80%, rgba(94,92,230,0.22), transparent 70%),
                     radial-gradient(40% 45% at 82% 18%, rgba(255,159,10,0.10), transparent 70%)`,
      }}/>
      <Fill style={{transform: `scale(${cam})`}}>
        {/* ECG line */}
        <svg width={1280} height={120} viewBox="0 0 1280 120" style={{position: 'absolute', left: 0, top: 250 - up * 150, opacity: 0.55 * (1 - up * 0.6)}}>
          <path d={ECG} fill="none" stroke="#FF375F" strokeWidth={2} strokeDasharray={1600} strokeDashoffset={ecgDraw}
            style={{filter: 'drop-shadow(0 0 6px #FF375F)'}}/>
        </svg>
        {/* Heart */}
        <div style={{position: 'absolute', left: 640, top: 300 - up * 165, transform: `translate(-50%,-50%) scale(${(0.6 + 0.4 * heartIn) * (1 - up * 0.42)})`, opacity: heartIn}}>
          <Heart3D size={170} beat={heartIn >= 1 ? beat : 0}/>
        </div>
        {/* Title */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 410 - up * 190, textAlign: 'center', transform: `scale(${1 - up * 0.18})`}}>
          <Reveal at={14} dy={40} blur={16}>
            <div style={{fontSize: 104, fontWeight: 700, letterSpacing: -4, lineHeight: 1,
              background: 'linear-gradient(180deg,#FFFFFF 30%,#9A9AA2 100%)', WebkitBackgroundClip: 'text', color: 'transparent'}}>
              Здоровье.
            </div>
          </Reveal>
          <Reveal at={40} dy={20} out={98} outDur={14}>
            <div style={{marginTop: 22, fontSize: 28, fontWeight: 500, color: '#A1A1A6', letterSpacing: -0.3}}>
              Главная ценность в жизни <span style={{color: '#FF375F'}}>каждого</span>
            </div>
          </Reveal>
        </div>
        {/* pills */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 418, display: 'flex', justifyContent: 'center', gap: 22}}>
          {pills.map(({t, I, at, c}) => (
            <Reveal key={t} at={at} dy={50} blur={14} scale={0.9}>
              <Glass dark style={{padding: '22px 26px', minWidth: 190, display: 'flex', flexDirection: 'column', gap: 18}}>
                <div style={{width: 52, height: 52, borderRadius: 15, background: `linear-gradient(145deg, ${c}, ${c}99)`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: `0 8px 22px ${c}55`}}>
                  <I size={28} color="#fff" w={2}/>
                </div>
                <div style={{fontSize: 24, fontWeight: 600, color: '#F5F5F7', letterSpacing: -0.4}}>{t}</div>
              </Glass>
            </Reveal>
          ))}
        </div>
      </Fill>
    </Fill>
  );
};
