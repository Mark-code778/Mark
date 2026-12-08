import React from 'react';
import {Composition, Audio, staticFile, Sequence, continueRender, delayRender} from 'remotion';
import {fontsReady} from './fonts';
import {S01Intro} from './scenes/S01Intro';

const h = delayRender('fonts');
fontsReady.then(() => continueRender(h));

export const FPS = 30;
export const Video: React.FC = () => (
  <>
    <Sequence from={0} durationInFrames={262}><S01Intro/></Sequence>
    <Audio src={staticFile('voice.mp3')}/>
  </>
);

export const Root: React.FC = () => (
  <>
    <Composition id="Health" component={Video} durationInFrames={Math.ceil(116 * FPS)} fps={FPS} width={1280} height={720}/>
    <Composition id="S01" component={S01Intro} durationInFrames={262} fps={FPS} width={1280} height={720}/>
  </>
);
