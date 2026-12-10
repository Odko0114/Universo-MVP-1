import React from 'react';
import { Composition } from 'remotion';
import { Reel, TOTAL } from './Reel';
import { Doc, DOC_TOTAL } from './Doc';
import { GenreReel, EPISODES, epTotal } from './Genre';
export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} width={1080} height={1920} fps={30} durationInFrames={TOTAL} />
    <Composition id="Doc" component={Doc} width={1080} height={1920} fps={30} durationInFrames={DOC_TOTAL} />
    {EPISODES.map((e) => (
      <Composition key={e.id} id={e.id} component={() => <GenreReel e={e} />} width={1080} height={1920} fps={30} durationInFrames={epTotal(e)} />
    ))}
  </>
);
