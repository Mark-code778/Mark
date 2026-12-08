import React from 'react';
type P = {size?: number; color?: string; w?: number};
const S: React.FC<P & {children: React.ReactNode}> = ({size = 28, color = '#fff', w = 1.8, children}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);
export const IBook = (p: P) => <S {...p}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20"/></S>;
export const IBag = (p: P) => <S {...p}><rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8.5 7V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V7M3 12.5h18"/></S>;
export const IStar = (p: P) => <S {...p}><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></S>;
export const ISmile = (p: P) => <S {...p}><circle cx="12" cy="12" r="9"/><path d="M8 14.5c1 1.4 2.3 2 4 2s3-.6 4-2"/><path d="M9 9.5h.01M15 9.5h.01" strokeWidth={2.6}/></S>;
export const IRepeat = (p: P) => <S {...p}><path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/></S>;
export const ILeaf = (p: P) => <S {...p}><path d="M5 19c0-9 6-14 15-15-1 9-6 15-15 15z"/><path d="M5 19l7-7"/></S>;
export const ISign = (p: P) => <S {...p}><path d="M12 3v18M5 6h11l3 2.5L16 11H5zM19 13H8l-3 2.5L8 18h11z"/></S>;
export const IPerson = (p: P) => <S {...p}><circle cx="12" cy="7" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></S>;
