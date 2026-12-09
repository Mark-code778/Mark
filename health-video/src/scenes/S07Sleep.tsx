import React from 'react';
import {interpolate, useCurrentFrame, Easing, Img, staticFile, random} from 'remotion';
import {Fill, Glass, Reveal, clamp, ease, useSpring} from '../ui';
import {IMoon, IBattery, IClock, IPhone, ILaptop} from '../icons';

// Scene 7 — 49.93s..60.4s (local 0..314). local = (t - 49.93) * 30
const INDIGO = '#7D7AFF';

const STARS = Array.from({length: 90}).map((_, i) => ({
  x: random(`sx${i}`) * 1280, y: random(`sy${i}`) * 720, r: 0.6 + random(`sr${i}`) * 1.4, ph: random(`sp${i}`) * 100,
}));

// path animation helper: interpolate between keyframed positions
const track = (f: number, keys: [number, number][]) => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f0, v0] = keys[i - 1], [f1, v1] = keys[i];
    if (f >= f0) v = v0 + (v1 - v0) * interpolate(f, [f0, f1], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  }
  return v;
};

const Obj: React.FC<{src: string; x: number; y: number; w: number; op: number; blur?: number; rot?: number; glow?: string; style?: React.CSSProperties}> =
  ({src, x, y, w, op, blur = 0, rot = 0, glow, style}) => (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `translate(-50%,-50%) rotate(${rot}deg)`, opacity: op, filter: `blur(${blur}px)`, ...style}}>
      <Img src={staticFile(`img/${src}.png`)} style={{width: '100%', filter: `drop-shadow(0 0 ${glow ? 50 : 0}px ${glow || 'transparent'}) drop-shadow(0 26px 26px rgba(0,0,0,0.7))`}}/>
    </div>
  );

const Card: React.FC<{t: string; sub?: string; I: any; c: string; at: number; out?: number; children?: React.ReactNode}> = ({t, sub, I, c, at, out, children}) => (
  <Reveal at={at} dy={36} blur={12} scale={0.93} out={out} outDur={14}>
    <Glass dark style={{width: 430, padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 16}}>
      <div style={{width: 50, height: 50, flex: 'none', borderRadius: 14, background: `linear-gradient(145deg, ${c}, ${c}AA)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 8px 22px ${c}55`}}>
        <I size={27} color="#fff" w={2}/>
      </div>
      <div style={{flex: 1}}>
        <div style={{fontSize: 23, fontWeight: 600, color: '#F5F5F7', letterSpacing: -0.4, whiteSpace: 'nowrap'}}>{t}</div>
        {sub && <div style={{marginTop: 4, fontSize: 17, fontWeight: 500, color: '#98989D'}}>{sub}</div>}
        {children}
      </div>
    </Glass>
  </Reveal>
);

export const S07Sleep: React.FC = () => {
  const f = useCurrentFrame();
  const enter = interpolate(f, [0, 16], [0, 1], {...clamp, easing: ease});
  const exit = interpolate(f, [302, 314], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const cam = interpolate(f, [0, 314], [1.0, 1.05], clamp);
  const tUp = interpolate(f, [56, 84], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});

  // moon: big hero -> top-right corner
  const moonIn = interpolate(f, [4, 44], [0, 1], {...clamp, easing: ease});
  const mx = track(f, [[0, 940], [160, 940], [196, 1150]]);
  const my = track(f, [[0, 360], [160, 330], [196, 130]]) + (1 - moonIn) * 120;
  const mw = track(f, [[0, 380], [160, 400], [196, 190]]);
  // mask: in at "отдыхает", out at "режим дня"
  const maskIn = interpolate(f, [80, 108], [0, 1], {...clamp, easing: ease});
  const maskOut = interpolate(f, [158, 180], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  // alarm clock
  const clk = useSpring(184, 14);
  const cx = track(f, [[0, 900], [212, 900], [240, 760]]);
  const cw = track(f, [[0, 270], [212, 270], [240, 200]]);
  const ring = f > 189 && f < 212 ? Math.sin(f * 2.2) * 5 : 0; // alarm "rings"
  // phone: bright -> dims -> off
  const ph = useSpring(214, 15);
  const dim = interpolate(f, [246, 286], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const energy = interpolate(f, [122, 150], [0.18, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});

  return (
    <Fill style={{background: '#000', overflow: 'hidden', opacity: enter * (1 - exit),
      transform: `scale(${(1.06 - 0.06 * enter) * cam + exit * 0.1})`, filter: `blur(${(1 - enter) * 12 + exit * 10}px)`}}>
      {/* night sky */}
      <Fill style={{background: `radial-gradient(60% 70% at 72% 40%, rgba(88,86,214,0.30), transparent 70%),
        radial-gradient(40% 50% at 10% 90%, rgba(48,40,140,0.25), transparent 70%)`}}/>
      <svg width={1280} height={720} style={{position: 'absolute', inset: 0, transform: `translateX(${-f * 0.08}px)`}}>
        {STARS.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff"
            opacity={(0.25 + 0.6 * (0.5 + 0.5 * Math.sin((f + s.ph * 10) / 18))) * interpolate(f, [i % 20, i % 20 + 30], [0, 1], clamp)}/>
        ))}
      </svg>

      {/* moon */}
      <Obj src="moon" x={mx - f * 0.05} y={my + Math.sin(f / 40) * 5} w={mw} op={moonIn} blur={(1 - moonIn) * 14}
        rot={f * 0.08} glow="rgba(200,210,255,0.35)"/>
      {/* sleep mask */}
      <Obj src="mask" x={790 - maskOut * 200} y={545 + Math.sin(f / 26) * 8 + (1 - maskIn) * 80} w={250} op={maskIn * (1 - maskOut)}
        blur={(1 - maskIn) * 12 + maskOut * 10} rot={-8 + Math.sin(f / 50) * 4}/>
      {/* alarm clock */}
      <Obj src="alarm" x={cx} y={400 + (1 - clk) * 90 + Math.sin(f / 30) * 5} w={cw} op={Math.min(1, clk * 1.3)}
        rot={ring} blur={(1 - Math.min(1, clk)) * 10} style={{transform: `translate(-50%,-50%) rotate(${ring}deg) scale(${0.6 + 0.4 * clk})`}}/>
      {/* phone with dimming screen */}
      <div style={{position: 'absolute', left: 1010, top: 410 + (1 - ph) * 120, width: 175,
        transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * ph}) rotate(${6 + Math.sin(f / 40) * 2}deg)`, opacity: Math.min(1, ph * 1.3)}}>
        <div style={{position: 'absolute', inset: '-20%', borderRadius: '30%', background: 'radial-gradient(closest-side, rgba(140,170,255,0.55), transparent)',
          opacity: 1 - dim, filter: 'blur(10px)'}}/>
        <Img src={staticFile('img/phone.png')} style={{position: 'relative', width: '100%',
          filter: `brightness(${1.15 - dim * 0.85}) drop-shadow(0 26px 26px rgba(0,0,0,0.7))`}}/>
      </div>

      {/* title */}
      <div style={{position: 'absolute', left: 90, top: 200 - tUp * 135, transform: `scale(${1 - tUp * 0.3})`, transformOrigin: '0 0'}}>
        <Reveal at={2} dy={30} blur={16}>
          <div style={{fontSize: 150, fontWeight: 800, lineHeight: 0.9, letterSpacing: -6,
            background: `linear-gradient(180deg, ${INDIGO}, #2E2A8F)`, WebkitBackgroundClip: 'text', color: 'transparent'}}>03</div>
        </Reveal>
        <Reveal at={20} dy={30} blur={14}>
          <div style={{marginTop: 14, fontSize: 64, fontWeight: 700, color: '#F5F5F7', letterSpacing: -2.4, lineHeight: 1.02}}>
            Полноценный<br/>сон
          </div>
        </Reveal>
      </div>

      {/* left column */}
      <div style={{position: 'absolute', left: 90, top: 300, display: 'flex', flexDirection: 'column', gap: 14}}>
        <Card t="Организм отдыхает" I={IMoon} c={INDIGO} at={84} out={160}/>
        <Card t="Восстанавливает силы" I={IBattery} c="#30D158" at={120} out={163}>
          <div style={{marginTop: 10, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.1)', overflow: 'hidden'}}>
            <div style={{height: '100%', width: `${energy * 100}%`, borderRadius: 4, background: 'linear-gradient(90deg,#30D158,#A6FF6B)',
              boxShadow: '0 0 10px #30D158'}}/>
          </div>
        </Card>
      </div>
      <div style={{position: 'absolute', left: 90, top: 300, display: 'flex', flexDirection: 'column', gap: 14}}>
        <Card t="Режим дня" sub="Ложиться и вставать в одно время" I={IClock} c="#FF9F0A" at={186}/>
        <Card t="Не засиживаться допоздна" I={IPhone} c="#FF453A" at={216}>
          <div style={{marginTop: 10, display: 'flex', gap: 8}}>
            {[{t: 'Телефон', I: IPhone, at: 246}, {t: 'Компьютер', I: ILaptop, at: 268}].map(({t, I, at}) => {
              const s = interpolate(f, [at, at + 14], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
              return (
                <div key={t} style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 6, padding: '5px 11px', borderRadius: 999,
                  border: '1px solid rgba(255,255,255,0.14)', color: `rgba(245,245,247,${1 - s * 0.5})`, fontSize: 15, fontWeight: 600}}>
                  <I size={16} color="#F5F5F7" w={2}/>{t}
                  <div style={{position: 'absolute', left: 6, top: '50%', height: 2, width: `${s * 88}%`, background: '#FF453A', boxShadow: '0 0 6px #FF453A'}}/>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </Fill>
  );
};
