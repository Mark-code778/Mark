import React from 'react';
import {interpolate, useCurrentFrame, Easing, Img, staticFile} from 'remotion';
import {Fill, Glass, Reveal, clamp, ease} from '../ui';
import {ICarrot, IApple, IMilk, IWheat, IClock} from '../icons';

// Scene 5 — 26.2s..37.6s (local 0..342). local = (t - 26.2) * 30
const GREEN = '#30D158';

type Fruit = {src: string; x: number; y: number; w: number; depth: number; at: number; rot: number; dir: number};
const FRUITS: Fruit[] = [
  {src: 'pomegranate', x: 1000, y: 215, w: 205, depth: 0.45, at: 14, rot: -8, dir: 1},
  {src: 'avocado', x: 790, y: 330, w: 150, depth: 0.6, at: 22, rot: -14, dir: -1},
  {src: 'lemon', x: 1170, y: 400, w: 165, depth: 0.55, at: 18, rot: 18, dir: 1},
  {src: 'kiwi', x: 1080, y: 575, w: 150, depth: 0.75, at: 30, rot: 10, dir: 1},
  {src: 'apple', x: 905, y: 470, w: 255, depth: 1, at: 8, rot: 0, dir: -1},
];

const FruitLayer: React.FC<{fr: Fruit}> = ({fr}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [fr.at, fr.at + 34], [0, 1], {...clamp, easing: ease});
  const out = interpolate(f, [276, 300], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const float = Math.sin((f + fr.at * 7) / 32) * 7 * fr.depth;
  const drift = -f * 0.12 * fr.depth; // parallax: near objects move more
  const s = (0.55 + 0.45 * p) * (1 + out * 0.5);
  return (
    <div style={{position: 'absolute', left: fr.x + drift + out * fr.dir * 520, top: fr.y + float + (1 - p) * 60,
      width: fr.w, transform: `translate(-50%,-50%) scale(${s}) rotate(${fr.rot + Math.sin(f / 60) * 3}deg)`,
      opacity: p * (1 - out), filter: `blur(${(1 - p) * 14 + out * 10 + (1 - fr.depth) * 1.2}px)`, zIndex: Math.round(fr.depth * 10)}}>
      <Img src={staticFile(`img/${fr.src}.png`)} style={{width: '100%', filter: 'drop-shadow(0 30px 30px rgba(0,0,0,0.7))'}}/>
    </div>
  );
};

const CARDS = [
  {t: 'Овощи', I: ICarrot, c: '#FF9F0A', at: 97},
  {t: 'Фрукты', I: IApple, c: '#FF453A', at: 118},
  {t: 'Молочные продукты', I: IMilk, c: '#64D2FF', at: 134},
  {t: 'Крупы', I: IWheat, c: '#FFD60A', at: 169},
];

export const S05Food: React.FC = () => {
  const f = useCurrentFrame();
  const enter = interpolate(f, [0, 16], [0, 1], {...clamp, easing: ease});
  const exit = interpolate(f, [330, 342], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const cam = interpolate(f, [0, 342], [1.0, 1.05], clamp);
  // title moves up/smaller when cards arrive
  const tUp = interpolate(f, [72, 100], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  // left column leaves for the water moment
  const leftOut = interpolate(f, [272, 292], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  // water glass
  const gIn = interpolate(f, [284, 320], [0, 1], {...clamp, easing: ease});
  const gFloat = Math.sin(f / 22) * 6;

  return (
    <Fill style={{background: '#000', overflow: 'hidden', opacity: 1 - exit,
      transform: `scale(${cam + exit * 0.1})`, filter: `blur(${exit * 10}px)`}}>
      {/* green flash continuing from scene 4, settling into ambient glow */}
      <Fill style={{background: 'radial-gradient(circle at 50% 50%, #1FA347, #04140A 70%)', opacity: 0.9 * (1 - enter)}}/>
      <Fill style={{transform: `translateX(${-f * 0.15}px)`, background:
        `radial-gradient(45% 60% at 75% 50%, rgba(48,209,88,${0.20 * (1 - gIn)}), transparent 70%),
         radial-gradient(40% 50% at 15% 85%, rgba(255,159,10,${0.08 * (1 - gIn)}), transparent 70%),
         radial-gradient(50% 60% at 40% 50%, rgba(10,132,255,${0.26 * gIn}), transparent 70%)`}}/>

      {/* fruits */}
      {FRUITS.map((fr) => <FruitLayer key={fr.src} fr={fr}/>)}

      {/* title block */}
      <div style={{position: 'absolute', left: 90, top: 220 - tUp * 150, opacity: 1 - leftOut,
        transform: `scale(${1 - tUp * 0.3}) translateX(${-leftOut * 60}px)`, transformOrigin: '0 0', filter: `blur(${leftOut * 8}px)`}}>
        <Reveal at={2} dy={30} blur={16}>
          <div style={{fontSize: 150, fontWeight: 800, lineHeight: 0.9, letterSpacing: -6,
            background: `linear-gradient(180deg, ${GREEN}, #0B5F25)`, WebkitBackgroundClip: 'text', color: 'transparent'}}>01</div>
        </Reveal>
        <Reveal at={20} dy={30} blur={14}>
          <div style={{marginTop: 14, fontSize: 64, fontWeight: 700, color: '#F5F5F7', letterSpacing: -2.4, lineHeight: 1.02}}>
            Правильное<br/>питание
          </div>
        </Reveal>
        <Reveal at={46} dy={16} out={70} outDur={12}>
          <div style={{marginTop: 18, fontSize: 24, fontWeight: 500, color: '#98989D'}}>Что нужно нашему организму</div>
        </Reveal>
      </div>

      {/* food group cards 2x2 */}
      <div style={{position: 'absolute', left: 90, top: 300, display: 'grid', gridTemplateColumns: '260px 260px', gap: 18,
        opacity: 1 - leftOut, transform: `translateX(${-leftOut * 80}px)`, filter: `blur(${leftOut * 8}px)`}}>
        {CARDS.map(({t, I, c, at}) => (
          <Reveal key={t} at={at} dy={40} blur={12} scale={0.92}>
            <Glass dark style={{height: 104, padding: '0 20px', display: 'flex', alignItems: 'center', gap: 16}}>
              <div style={{width: 50, height: 50, flex: '0 0 50px', borderRadius: 14, background: `linear-gradient(145deg, ${c}, ${c}AA)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 8px 22px ${c}55`}}>
                <I size={28} color="#fff" w={2}/>
              </div>
              <div style={{fontSize: 22, fontWeight: 600, color: '#F5F5F7', letterSpacing: -0.4, lineHeight: 1.15}}>{t}</div>
            </Glass>
          </Reveal>
        ))}
        {/* "регулярно" wide card */}
        <div style={{gridColumn: '1 / span 2'}}>
          <Reveal at={238} dy={34} blur={12} scale={0.94}>
            <Glass dark style={{height: 84, padding: '0 22px', display: 'flex', alignItems: 'center', gap: 16}}>
              <IClock size={30} color={GREEN} w={2}/>
              <div style={{fontSize: 21, fontWeight: 600, color: '#F5F5F7', whiteSpace: 'nowrap'}}>Питаться регулярно</div>
              <div style={{marginLeft: 'auto', display: 'flex', gap: 8}}>
                {['Завтрак', 'Обед', 'Ужин'].map((m, i) => {
                  const on = interpolate(f, [256 + i * 6, 264 + i * 6], [0, 1], clamp);
                  return <div key={m} style={{padding: '6px 10px', borderRadius: 999, fontSize: 14, fontWeight: 600,
                    color: on > 0.5 ? '#000' : '#8E8E93', background: `rgba(48,209,88,${on})`, border: '1px solid rgba(255,255,255,0.14)'}}>{m}</div>;
                })}
              </div>
            </Glass>
          </Reveal>
        </div>
      </div>

      {/* water moment */}
      <div style={{position: 'absolute', left: 470, top: 372 + gFloat + (1 - gIn) * 140, width: 330,
        transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * gIn})`, opacity: gIn, filter: `blur(${(1 - gIn) * 16}px)`}}>
        <Img src={staticFile('img/water_glass.png')} style={{width: '100%', filter: 'drop-shadow(0 0 40px rgba(64,156,255,0.35))'}}/>
        <div style={{position: 'absolute', left: '15%', right: '15%', bottom: -30, height: 30, borderRadius: '50%',
          background: 'radial-gradient(closest-side, rgba(100,180,255,0.35), transparent)', filter: 'blur(6px)'}}/>
      </div>
      <div style={{position: 'absolute', left: 720, top: 250}}>
        <Reveal at={300} dx={60} dy={0} blur={14}>
          <div style={{fontSize: 24, fontWeight: 600, color: '#64D2FF'}}>Каждый день</div>
          <div style={{marginTop: 8, fontSize: 64, fontWeight: 700, color: '#F5F5F7', letterSpacing: -2.4, lineHeight: 1.02}}>Чистая<br/>вода</div>
        </Reveal>
        <Reveal at={314} dx={60} dy={0} blur={10}>
          <Glass dark style={{marginTop: 26, padding: '16px 22px', display: 'inline-flex', alignItems: 'center', gap: 12, borderRadius: 999}}>
            <div style={{width: 12, height: 12, borderRadius: '50%', background: '#64D2FF', boxShadow: '0 0 12px #64D2FF'}}/>
            <div style={{fontSize: 20, fontWeight: 600, color: '#F5F5F7'}}>Пейте достаточно воды</div>
          </Glass>
        </Reveal>
      </div>
    </Fill>
  );
};
