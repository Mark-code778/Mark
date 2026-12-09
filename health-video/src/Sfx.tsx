import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';

type Ev = [number, 'whoosh' | 'pop' | 'ding' | 'tick'];
const S = {s01: 0, s03: 356, s05: 786, s06: 1128, s07: 1498, s08: 1812, s09: 2157, s10: 2568, s11: 2804, s12: 3150};
const at = (base: number, fr: number[], k: Ev[1]): Ev[] => fr.map((x) => [base + x, k] as Ev);

const EVENTS: Ev[] = [
  // scene transitions
  ...[256, 356, 662, 786, 1128, 1498, 1812, 2157, 2568, 2804, 3150, 3495, 3615].map((x) => [x - 10, 'whoosh'] as Ev),
  // card / element appearances
  ...at(S.s01, [124, 146, 168, 205], 'pop'),
  ...at(S.s03, [180, 201, 229], 'pop'),
  ...at(S.s05, [97, 118, 134, 169, 238, 300], 'pop'),
  ...at(S.s06, [185, 209, 243, 290, 326], 'pop'),
  ...at(S.s07, [84, 120, 186, 216], 'pop'),
  ...at(S.s08, [98, 121, 160], 'pop'),
  ...at(S.s09, [146, 166, 219, 362], 'pop'),
  ...at(S.s10, [98, 150], 'pop'),
  ...at(S.s11, [118, 146, 186, 300], 'pop'),
  ...at(S.s12, [250], 'pop'),
  // ticks on the week checkmarks
  ...at(S.s12, [0, 1, 2, 3, 4, 5, 6].map((i) => 147 + i * 4), 'tick'),
  // success moments
  ...at(S.s08, [270], 'ding'),
  ...at(S.s10, [186], 'ding'),
  ...at(S.s11, [328], 'ding'),
  ...at(S.s12, [180], 'ding'),
];
const VOL = {whoosh: 0.22, pop: 0.16, ding: 0.18, tick: 0.12};

export const Sfx: React.FC = () => (
  <>
    {EVENTS.map(([f, k], i) => (
      <Sequence key={i} from={f} durationInFrames={45} layout="none">
        <Audio src={staticFile(`sfx/${k}.wav`)} volume={VOL[k]}/>
      </Sequence>
    ))}
  </>
);
