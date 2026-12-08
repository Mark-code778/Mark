import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {FONT} from './fonts';

export const ease = Easing.bezier(0.22, 1, 0.36, 1); // Apple-like ease-out
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** progress 0..1 starting at `start` frame for `dur` frames */
export const useProg = (start: number, dur = 24) => {
  const f = useCurrentFrame();
  return interpolate(f, [start, start + dur], [0, 1], {...clamp, easing: ease});
};

/** Fade + slide + de-blur reveal */
export const Reveal: React.FC<{
  at: number; dur?: number; dy?: number; dx?: number; blur?: number; scale?: number;
  out?: number; outDur?: number; style?: React.CSSProperties; children: React.ReactNode;
}> = ({at, dur = 26, dy = 30, dx = 0, blur = 12, scale = 1, out, outDur = 16, style, children}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + dur], [0, 1], {...clamp, easing: ease});
  const o = out === undefined ? 1 : interpolate(f, [out, out + outDur], [1, 0], {...clamp, easing: Easing.in(Easing.cubic)});
  const s = scale + (1 - scale) * p;
  return (
    <div style={{
      opacity: p * o,
      transform: `translate(${dx * (1 - p)}px, ${dy * (1 - p) - (1 - o) * 14}px) scale(${s})`,
      filter: `blur(${blur * (1 - p) + (1 - o) * 8}px)`,
      ...style,
    }}>{children}</div>
  );
};

export const Glass: React.FC<{dark?: boolean; style?: React.CSSProperties; children: React.ReactNode}> = ({dark, style, children}) => (
  <div style={{
    background: dark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.62)',
    border: dark ? '1px solid rgba(255,255,255,0.14)' : '1px solid rgba(255,255,255,0.9)',
    backdropFilter: 'blur(24px) saturate(180%)',
    WebkitBackdropFilter: 'blur(24px) saturate(180%)',
    borderRadius: 22,
    boxShadow: dark
      ? '0 20px 50px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.12)'
      : '0 18px 45px rgba(20,30,60,0.12), inset 0 1px 0 rgba(255,255,255,1)',
    fontFamily: FONT,
    ...style,
  }}>{children}</div>
);

export const Fill: React.FC<{style?: React.CSSProperties; children?: React.ReactNode}> = ({style, children}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: FONT, ...style}}>{children}</div>
);

export const useSpring = (at: number, damping = 18) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - at, fps, config: {damping, mass: 0.9, stiffness: 110}});
};
