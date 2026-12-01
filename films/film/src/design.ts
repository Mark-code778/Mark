// Кривые движения и несколько констант оформления, которые использует фильм.
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// cubic-bezier(x1, y1, x2, y2), решается методом Ньютона – те же числа, что в CSS
export const bez = (x1: number, y1: number, x2: number, y2: number) => (x: number) => {
  let t = clamp(x);
  for (let i = 0; i < 8; i++) {
    const cx = 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3 - x;
    const d = 3 * x1 * (1 - t) ** 2 + 6 * (x2 - x1) * t * (1 - t) + 3 * (1 - x2) * t * t;
    if (Math.abs(d) < 1e-6) break;
    t = clamp(t - cx / d);
  }
  return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3;
};
// одна кривая на всё: каждое появление, движение камеры и рисование линии идут по ONE
export const ONE = bez(0.35, 0, 0.05, 1);
// ход события, которое начинается в a и длится d секунд
export const ease = (t: number, a: number, d = 0.6, f: (x: number) => number = ONE) => f(clamp((t - a) / d));

export const RED = '#FB0000';                  // обводки от руки, стрелки, маршруты, штамп
export const MONO = 'KitMono, monospace';      // ленты с подписями, строки личного дела, подписи под фото
export const DISP = 'KitUnb, sans-serif';      // штамп
export const SERIF = 'FilmSerif, serif';       // крупные годы, даты, имя героя, финал
