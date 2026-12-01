// Часы фильма – это голос. Всё на экране привязано к файлу слов src/voice/words.json
// ([{w, s, e}] в секундах, его делает tools/voice/assemble.py из меток времени ElevenLabs).
//   SS(i) / SE(i)   начало / конец предложения i (предложение кончается словом, которое оканчивается на . ! ? …)
//   w(i, 'начало')  начало первого слова, которое начинается с этих букв, поиск с предложения i и дальше
//   w(i, 'начало', k) k-е такое слово (k = 0 – первое)
//   END_T           последнее слово + TAIL секунд (картинка держится чуть дольше голоса)
// Буквы «ё» и «е» считаются одной буквой: якорь 'трёх' найдёт и «трех».
// tools/film_sound.py делит предложения и ищет слова по тем же правилам, поэтому звук и картинка совпадают.
import WORDS_RAW from './voice/words.json';

export const FPS = 25;
export type Wd = {w: string; s: number; e: number; b?: string};
export const WORDS = WORDS_RAW as Wd[];

const END = /[.!?…]["»”')\]]*$/;
type Sent = {i: number; s: number; e: number; a: number; b: number};
export const SENTS: Sent[] = (() => {
  const out: Sent[] = [];
  let a = 0;
  WORDS.forEach((x, j) => {
    if (END.test(x.w) || j === WORDS.length - 1) {
      out.push({i: out.length, s: WORDS[a].s, e: x.e, a, b: j});
      a = j + 1;
    }
  });
  return out;
})();
const sent = (i: number) => {
  const s = SENTS[i];
  if (!s) throw new Error(`предложения ${i} нет: в голосе ${SENTS.length} предложений (src/voice/words.json)`);
  return s;
};
export const SS = (i: number) => sent(i).s;
export const SE = (i: number) => sent(i).e;

export const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/[’`]/g, "'").replace(/[^\p{L}\p{N}'-]/gu, '');
const sentOfWord = (j: number) => SENTS.findIndex((x) => x.a <= j && j <= x.b);
const warned = new Set<string>();
export const w = (i: number, prefix: string, k = 0): number => {
  const q = norm(prefix);
  let n = 0;
  for (let j = 0; j < WORDS.length; j++) {
    const x = WORDS[j];
    if (x.s >= SS(i) - 1e-3 && norm(x.w).startsWith(q)) {
      if (n === k) {
        const at = sentOfWord(j);
        if (at - i > 2 && !warned.has(`${i}|${q}|${k}`)) {
          warned.add(`${i}|${q}|${k}`);
          console.warn(`слово «${q}» искали с предложения ${i}, а нашлось только в предложении ${at}: проверь якорь`);
        }
        return x.s;
      }
      n++;
    }
  }
  throw new Error(`слово «${q}» (№${k}) не найдено с предложения ${i} и дальше (src/voice/words.json)`);
};

export const TAIL = 3.4;
export const LAST = SENTS.length - 1;
export const END_T = SE(LAST) + TAIL;
export const fr = (s: number) => Math.round(s * FPS);
