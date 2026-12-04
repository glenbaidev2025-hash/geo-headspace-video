import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';

/** One-shot sound effect from public/sfx/<name>.wav (see scripts/synth_sfx.py), starting at global frame `at`. */
export const Sfx: React.FC<{name: 'pop' | 'whoosh' | 'chime' | 'thud' | 'pluck'; at: number; volume?: number}> = ({name, at, volume = 0.4}) => (
  <Sequence from={Math.max(0, at)} durationInFrames={50}>
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);
