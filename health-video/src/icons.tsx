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
export const IApple = (p: P) => <S {...p}><path d="M12 7c-1.5-1.2-5-1.6-6.6.9C3.6 10.8 5 16 7.2 18.8c1.3 1.6 2.6 2 4.8 1.1 2.2.9 3.5.5 4.8-1.1C19 16 20.4 10.8 18.6 7.9 17 5.4 13.5 5.8 12 7z"/><path d="M12 7c0-2 1-3.5 3-4"/></S>;
export const IRun = (p: P) => <S {...p}><circle cx="14" cy="4" r="2"/><path d="M8 21l3-6 3 2v5M6 12l3-4 4 1 3 3h3M11 15l1.5-5"/></S>;
export const IMoon = (p: P) => <S {...p}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></S>;
export const IDrop = (p: P) => <S {...p}><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/></S>;
export const IHeartS = (p: P) => <S {...p}><path d="M12 20s-7-4.4-9-9C1.6 7.6 4 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8C20 4.5 22.4 7.6 21 11c-2 4.6-9 9-9 9z"/></S>;
export const IMed = (p: P) => <S {...p}><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/></S>;
export const ICarrot = (p: P) => <S {...p}><path d="M16 8c-1.5-1.5-4-1.2-5.5.4L3 20.5l.5.5 11.5-7.3c1.6-1.5 2.4-4.1 1-5.7z"/><path d="M16 8l4-4M16 8c1.2-1.8 3.2-2.4 5-2M16 8c1.8-1.2 2.4-3.2 2-5"/><path d="M8 14l1.5 1.5M11 12l1.2 1.2"/></S>;
export const IMilk = (p: P) => <S {...p}><path d="M8 2h8v3l2 3v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V8l2-3z"/><path d="M6 12h12"/></S>;
export const IWheat = (p: P) => <S {...p}><path d="M12 22V8"/><path d="M12 8c-2-1-3-3-3-5 2 0 3 2 3 5zM12 8c2-1 3-3 3-5-2 0-3 2-3 5zM12 13c-2.5-.5-4-2-4.5-4 2.5 0 4 1.5 4.5 4zM12 13c2.5-.5 4-2 4.5-4-2.5 0-4 1.5-4.5 4zM12 18c-2.5-.5-4-2-4.5-4 2.5 0 4 1.5 4.5 4zM12 18c2.5-.5 4-2 4.5-4-2.5 0-4 1.5-4.5 4z"/></S>;
export const IClock = (p: P) => <S {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></S>;
export const IShoe = (p: P) => <S {...p}><path d="M3 16v-5l4-1 2-4 3 1-1 3c2 1 4 1.5 6 1.5 2.5 0 4 1.5 4 3.5v1z"/><path d="M3 16h19v2H3z"/></S>;
export const IDumbbell = (p: P) => <S {...p}><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></S>;
export const IBall = (p: P) => <S {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7.5l3.5 2.5-1.3 4h-4.4L8.5 10zM12 7.5V3.2M15.5 10l4-1.5M14.2 14l2.5 3.5M9.8 14l-2.5 3.5M8.5 10l-4-1.5"/></S>;
export const IShield = (p: P) => <S {...p}><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></S>;
