import React from 'react';
import {interpolate, useCurrentFrame, Easing} from 'remotion';
import {Fill, Glass, Reveal, clamp, ease} from '../ui';
import {FONT} from '../fonts';
import {IRepeat, ILeaf, ISign} from '../icons';

// Scene 3 — 11.87s..22.1s (local 0..308). Local frame = (t - 11.87) * 30
const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export const S03You: React.FC = () => {
  const f = useCurrentFrame();
  const enter = interpolate(f, [0, 16], [0, 1], {...clamp, easing: ease});
  const exit = interpolate(f, [296, 308], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const cam = interpolate(f, [0, 308], [1.0, 1.06], clamp);

  // Part A: "Ты." (0..118), then leaves toward the camera
  const aOut = interpolate(f, [108, 126], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const tyIn = interpolate(f, [26, 56], [0, 1], {...clamp, easing: ease});
  const ring = interpolate(f, [50, 100], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});

  const cards = [
    {t: 'Привычки', d: 'Что мы делаем снова и снова', I: IRepeat, c: '#30D158', at: 180},
    {t: 'Образ жизни', d: 'Как мы проводим своё время', I: ILeaf, c: '#FF9F0A', at: 201},
    {t: 'Решения', d: 'Выбор, который делаем сами', I: ISign, c: '#0A84FF', at: 229},
  ];
  const dayStart = 276;

  return (
    <Fill style={{background: '#000', overflow: 'hidden', opacity: enter * (1 - exit),
      transform: `scale(${(1.06 - 0.06 * enter) * cam + exit * 0.1})`, filter: `blur(${(1 - enter) * 12 + exit * 10}px)`}}>
      {/* ambient glow — shifts from warm (A) to cool (B) */}
      <Fill style={{transform: `translateX(${-f * 0.2}px)`, background:
        `radial-gradient(45% 55% at 50% ${48 - aOut * 30}%, rgba(48,209,88,${0.22 * (1 - aOut)}), transparent 70%),
         radial-gradient(50% 50% at 30% 70%, rgba(10,132,255,${0.08 + 0.16 * aOut}), transparent 70%),
         radial-gradient(40% 45% at 80% 30%, rgba(191,90,242,${0.08 + 0.12 * aOut}), transparent 70%)`}}/>

      {/* ---------- Part A ---------- */}
      <Fill style={{opacity: 1 - aOut, transform: `scale(${1 + aOut * 0.35})`, filter: `blur(${aOut * 12}px)`}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center'}}>
          <Reveal at={3} dy={16}>
            <div style={{fontSize: 26, fontWeight: 600, color: '#86868B'}}>В первую очередь — каждый человек</div>
          </Reveal>
        </div>
        {/* halo ring drawing around "Ты." */}
        <svg width={1280} height={720} style={{position: 'absolute', left: 0, top: 0}}>
          <defs>
            <linearGradient id="ringg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#30D158"/><stop offset="0.5" stopColor="#64D2FF"/><stop offset="1" stopColor="#0A84FF"/>
            </linearGradient>
          </defs>
          <circle cx={640} cy={370} r={150} fill="none" stroke="url(#ringg)" strokeWidth={6} strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 150} strokeDashoffset={2 * Math.PI * 150 * (1 - ring)}
            transform="rotate(-90 640 370)" style={{filter: 'drop-shadow(0 0 14px rgba(100,210,255,0.7))'}}/>
          <circle cx={640} cy={370} r={150} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={6}/>
        </svg>
        <div style={{position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center',
          opacity: tyIn, transform: `scale(${0.7 + 0.3 * tyIn})`, filter: `blur(${(1 - tyIn) * 18}px)`}}>
          <div style={{fontSize: 150, fontWeight: 800, letterSpacing: -6, lineHeight: 1,
            background: 'linear-gradient(180deg,#FFFFFF 30%,#8E8E93)', WebkitBackgroundClip: 'text', color: 'transparent'}}>Ты.</div>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center'}}>
          <Reveal at={62} dy={20}>
            <div style={{fontSize: 34, fontWeight: 600, color: '#F5F5F7', letterSpacing: -0.6}}>
              Заботишься о себе <span style={{color: '#30D158'}}>самостоятельно</span>
            </div>
          </Reveal>
        </div>
      </Fill>

      {/* ---------- Part B ---------- */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center', fontFamily: FONT}}>
        <Reveal at={124} dy={22}>
          <div style={{fontSize: 26, fontWeight: 600, color: '#86868B'}}>Наше самочувствие</div>
        </Reveal>
        <Reveal at={136} dy={34} blur={14}>
          <div style={{marginTop: 10, fontSize: 66, fontWeight: 700, color: '#F5F5F7', letterSpacing: -2.4}}>
            зависит <span style={{background: 'linear-gradient(90deg,#30D158,#64D2FF,#0A84FF)', WebkitBackgroundClip: 'text', color: 'transparent'}}>от нас</span>
          </div>
        </Reveal>
      </div>

      <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', gap: 26}}>
        {cards.map(({t, d, I, c, at}, i) => {
          // gentle parallax drift per card depth
          const drift = Math.sin((f + i * 20) / 40) * 4;
          return (
            <Reveal key={t} at={at} dy={70} blur={16} scale={0.88}>
              <div style={{transform: `translateY(${drift}px)`}}>
                <Glass dark style={{width: 300, padding: '28px 28px 30px', position: 'relative', overflow: 'hidden'}}>
                  <div style={{position: 'absolute', right: -40, top: -40, width: 160, height: 160, borderRadius: '50%',
                    background: `radial-gradient(circle, ${c}40, transparent 70%)`}}/>
                  <div style={{width: 58, height: 58, borderRadius: 16, background: `linear-gradient(145deg, ${c}, ${c}AA)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 10px 26px ${c}66`}}>
                    <I size={30} color="#fff" w={2}/>
                  </div>
                  <div style={{marginTop: 26, fontSize: 32, fontWeight: 700, color: '#F5F5F7', letterSpacing: -0.8}}>{t}</div>
                  <div style={{marginTop: 8, fontSize: 19, fontWeight: 500, color: '#98989D'}}>{d}</div>
                </Glass>
              </div>
            </Reveal>
          );
        })}
      </div>

      {/* "каждый день" — week strip lights up */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 590, display: 'flex', justifyContent: 'center'}}>
        <Reveal at={dayStart - 6} dy={30} scale={0.92}>
          <Glass dark style={{padding: '14px 22px', display: 'flex', alignItems: 'center', gap: 18, borderRadius: 999}}>
            <div style={{fontSize: 20, fontWeight: 600, color: '#F5F5F7', marginRight: 6}}>Каждый день</div>
            {DAYS.map((d, i) => {
              const on = interpolate(f, [dayStart + i * 3, dayStart + i * 3 + 8], [0, 1], clamp);
              return (
                <div key={d} style={{width: 38, height: 38, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14, fontWeight: 600, color: on > 0.5 ? '#000' : '#8E8E93',
                  background: `rgba(48,209,88,${on})`, border: '1px solid rgba(255,255,255,0.15)',
                  boxShadow: `0 0 ${on * 16}px rgba(48,209,88,0.7)`, transform: `scale(${1 + Math.sin(on * Math.PI) * 0.15})`}}>{d}</div>
              );
            })}
          </Glass>
        </Reveal>
      </div>
    </Fill>
  );
};
