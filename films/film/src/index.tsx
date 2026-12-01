import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Film} from './film/film';
import {END_T, FPS, fr} from './timing';

const Root: React.FC = () => (
  <Composition id="Film" component={Film} width={1920} height={1080} fps={FPS} durationInFrames={fr(END_T)} />
);
registerRoot(Root);
