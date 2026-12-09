import React from 'react';
import {Composition, Audio, staticFile, Sequence, continueRender, delayRender} from 'remotion';
import {fontsReady} from './fonts';
import {S01Intro} from './scenes/S01Intro';
import {S02Question} from './scenes/S02Question';
import {S03You} from './scenes/S03You';
import {S04Rules} from './scenes/S04Rules';
import {S05Food} from './scenes/S05Food';
import {S06Activity} from './scenes/S06Activity';
import {S07Sleep} from './scenes/S07Sleep';
import {S08Hygiene} from './scenes/S08Hygiene';
import {S09Emotions} from './scenes/S09Emotions';
import {S10Checkup} from './scenes/S10Checkup';
import {S11Factors} from './scenes/S11Factors';
import {S12Finale} from './scenes/S12Finale';
import {S13Credits} from './scenes/S13Credits';
import {S12bSchool} from './scenes/S12bSchool';
import {Sfx} from './Sfx';

const h = delayRender('fonts');
fontsReady.then(() => continueRender(h));

export const FPS = 30;
export const Video: React.FC = () => (
  <>
    <Sequence from={0} durationInFrames={262}><S01Intro/></Sequence>
    <Sequence from={256} durationInFrames={104}><S02Question/></Sequence>
    <Sequence from={356} durationInFrames={308}><S03You/></Sequence>
    <Sequence from={662} durationInFrames={126}><S04Rules/></Sequence>
    <Sequence from={786} durationInFrames={342}><S05Food/></Sequence>
    <Sequence from={1128} durationInFrames={370}><S06Activity/></Sequence>
    <Sequence from={1498} durationInFrames={314}><S07Sleep/></Sequence>
    <Sequence from={1812} durationInFrames={345}><S08Hygiene/></Sequence>
    <Sequence from={2157} durationInFrames={411}><S09Emotions/></Sequence>
    <Sequence from={2568} durationInFrames={236}><S10Checkup/></Sequence>
    <Sequence from={2804} durationInFrames={346}><S11Factors/></Sequence>
    <Sequence from={3150} durationInFrames={345}><S12Finale/></Sequence>
    <Sequence from={3495} durationInFrames={120}><S12bSchool/></Sequence>
    <Sequence from={3615} durationInFrames={150}><S13Credits/></Sequence>
    <Sfx/>
    <Audio src={staticFile('voice.mp3')}/>
  </>
);

export const Root: React.FC = () => (
  <>
    <Composition id="Health" component={Video} durationInFrames={3765} fps={FPS} width={1280} height={720}/>
    <Composition id="S02" component={S02Question} durationInFrames={104} fps={FPS} width={1280} height={720}/>
    <Composition id="S03" component={S03You} durationInFrames={308} fps={FPS} width={1280} height={720}/>
    <Composition id="S04" component={S04Rules} durationInFrames={126} fps={FPS} width={1280} height={720}/>
    <Composition id="S05" component={S05Food} durationInFrames={342} fps={FPS} width={1280} height={720}/>
    <Composition id="S06" component={S06Activity} durationInFrames={370} fps={FPS} width={1280} height={720}/>
    <Composition id="S07" component={S07Sleep} durationInFrames={314} fps={FPS} width={1280} height={720}/>
    <Composition id="S08" component={S08Hygiene} durationInFrames={345} fps={FPS} width={1280} height={720}/>
    <Composition id="S09" component={S09Emotions} durationInFrames={411} fps={FPS} width={1280} height={720}/>
    <Composition id="S10" component={S10Checkup} durationInFrames={236} fps={FPS} width={1280} height={720}/>
    <Composition id="S11" component={S11Factors} durationInFrames={346} fps={FPS} width={1280} height={720}/>
    <Composition id="S12" component={S12Finale} durationInFrames={345} fps={FPS} width={1280} height={720}/>
    <Composition id="S13" component={S13Credits} durationInFrames={150} fps={FPS} width={1280} height={720}/>
    <Composition id="S12b" component={S12bSchool} durationInFrames={120} fps={FPS} width={1280} height={720}/>
    <Composition id="S01" component={S01Intro} durationInFrames={262} fps={FPS} width={1280} height={720}/>
  </>
);
