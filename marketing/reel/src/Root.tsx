import React from 'react';
import { Composition } from 'remotion';
import { Reel, TOTAL } from './Reel';
export const Root: React.FC = () => (
  <Composition id="Reel" component={Reel} width={1080} height={1920} fps={30} durationInFrames={TOTAL} />
);
