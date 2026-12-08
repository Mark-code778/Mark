import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';
const weights = [300, 400, 500, 600, 700, 800];
export const fontsReady = Promise.all(
  weights.flatMap((w) => [
    loadFont({family: 'SF', url: staticFile(`fonts/inter-cyrillic-${w}-normal.woff2`), weight: String(w), unicodeRange: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'}),
    loadFont({family: 'SF', url: staticFile(`fonts/inter-latin-${w}-normal.woff2`), weight: String(w)}),
  ])
);
export const FONT = "'SF', -apple-system, 'Helvetica Neue', sans-serif";
