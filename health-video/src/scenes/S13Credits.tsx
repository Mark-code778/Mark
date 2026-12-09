import React from 'react';
import {interpolate, useCurrentFrame, Easing} from 'remotion';
import {Fill, Glass, Reveal, clamp, ease} from '../ui';

// Scene 13 — credits for CC BY models (local 0..150)
const ITEMS: [string, string][] = [
  ['Glass of Water', 'MysteryPancake'], ['sneakers', 'abazibiz'], ['Dumbbell', 'tadeus'], ['Soccer Ball', 'typhomnt'],
  ['The Moon', 'SebastianSosnowski'], ['Alarm Clock', 'davidbroutian'], ['Phone 17 Pro Max', 'Ranguel'],
  ['BAR OF SOAP', 'c.m.a'], ['Toothbrush', 'charlesmconard'], ['White Towel', 'anezka'],
  ['Headphones Free Model', 'oscar_creativo'], ['Acoustic Guitar', 'Tnkii'], ['Rigged Stethoscope', 'simonpasi96'], ['Magnifying Glass', 're1monsen'],
];

export const S13Credits: React.FC = () => {
  const f = useCurrentFrame();
  const enter = interpolate(f, [0, 20], [0, 1], {...clamp, easing: ease});
  const exit = interpolate(f, [128, 150], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const cam = interpolate(f, [0, 150], [1.0, 1.03], clamp);
  const cols = [ITEMS.slice(0, 7), ITEMS.slice(7)];
  return (
    <Fill style={{background: '#000', overflow: 'hidden', opacity: enter * (1 - exit), transform: `scale(${cam})`}}>
      <Fill style={{background: 'radial-gradient(50% 60% at 50% 45%, rgba(100,210,255,0.08), transparent 70%)'}}/>
      <div style={{position: 'absolute', left: 0, right: 0, top: 64, textAlign: 'center'}}>
        <Reveal at={4} dy={20} blur={10}>
          <div style={{fontSize: 22, fontWeight: 600, color: '#86868B', letterSpacing: 2, textTransform: 'uppercase'}}>В видео использованы 3D-модели</div>
        </Reveal>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', justifyContent: 'center', gap: 28}}>
        {cols.map((col, ci) => (
          <Reveal key={ci} at={12 + ci * 6} dy={26} blur={12}>
            <Glass dark style={{width: 470, padding: '10px 28px', display: 'flex', flexDirection: 'column', gap: 2}}>
              {col.map(([n, a], k) => (
                <div key={n} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', height: 52,
                  borderBottom: k < col.length - 1 ? '1px solid rgba(255,255,255,0.07)' : 'none', whiteSpace: 'nowrap', gap: 16}}>
                  <div style={{fontSize: 21, fontWeight: 600, color: '#F5F5F7'}}>{n}</div>
                  <div style={{fontSize: 19, fontWeight: 500, color: '#64D2FF'}}>{a}</div>
                </div>
              ))}
            </Glass>
          </Reveal>
        ))}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 590, textAlign: 'center'}}>
        <Reveal at={26} dy={16} blur={8}>
          <div style={{fontSize: 18, fontWeight: 500, color: '#86868B', lineHeight: 1.6}}>
            Sketchfab · лицензия CC BY 4.0<br/>Фрукты: Poly Haven · CC0
          </div>
        </Reveal>
      </div>
    </Fill>
  );
};
