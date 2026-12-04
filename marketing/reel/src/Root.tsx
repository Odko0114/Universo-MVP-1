import React from 'react';
import { Composition } from 'remotion';
import { Reel, sceneFrames } from './Reel';
const total = sceneFrames(30).reduce((a, b) => a + b, 0);
export const Root: React.FC = () => (
  <Composition id="Reel" component={Reel} width={1080} height={1920} fps={30} durationInFrames={total} />
);
