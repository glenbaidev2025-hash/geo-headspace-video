import React from 'react';
import {FONT_EN} from '../theme';
import {VoiceTimeline} from '../lib/voice';
import {cueAt, LifeSometimesHard, LshAudio, LshConfig, lshFrames} from './life-sometimes-hard';
import timeline from '../../public/audio/en01-life-sometimes-hard/timeline.json';

// Life gets hard sometimes — English version of zh01 (ElevenLabs George). Cue times are word timings within each segment.
const tl = timeline as VoiceTimeline;
const c = (id: string, t: number) => cueAt(tl, id, t);
const s06 = tl.segments.find((s) => s.id === 'S06')!;
export const EN01_FRAMES = lshFrames(tl);

const cfg: LshConfig = {
  tl,
  musicSrc: 'audio/en01-life-sometimes-hard/music.wav',
  cues: {
    tagLeft: c('S01', 1.34), tagRight: c('S01', 4.78), nod: c('S01', 1.76), hops: [c('S01', 3.5), c('S01', 4.3), c('S01', 4.95)],
    jibian: c('S02', 2.48), mori: c('S02', 3.42), meteors: [c('S02', 2.7), c('S02', 3.1), c('S02', 3.6), c('S02', 4.1)], zhong: c('S03', 2.46),
    p2: c('S05', 0), p3: c('S06', 0), lineEnd: c('S06', s06.duration_s),
  },
  text: {
    font: FONT_EN, tagLeft: 'Always right', tagRight: 'Moving forward', tagSize: 46, tagCharW: 25,
    arcs: [
      {outer: 'THE MATURE', inner: "DON'T DWELL ON THE PAST"},
      {outer: 'THE WISE', inner: "DON'T FRET ABOUT THE PRESENT"},
      {outer: 'THE OPEN-HEARTED', inner: "DON'T WORRY ABOUT THE FUTURE"},
    ],
    arcSize: 48, arcSpacing: 5.6,
    bannerTag: 'For anyone feeling worn out',
    banner: {
      mainSize: 62,
      hook: ['Even if the world ends', 'what would you do tonight?'],
      turn: ['Even if the world ends', "I'd still plant lotuses"],
      heal: ['Three things to let go', 'Past · Present · Future'],
      end: ['Life gets hard sometimes', 'Plant your lotuses anyway'],
    },
    subSize: 50, subMaxWidth: 920,
    subs: [
      {at: 0, text: 'The pessimist is always right.', hl: 'always right'},
      {at: c('S01', 2.88), text: 'The optimist is always moving forward.', hl: 'moving forward'},
      {at: c('S02', 0), text: "There's a beautiful saying in Buddhism:"},
      {at: c('S02', 2.48), text: 'even if the world ends tomorrow,', hl: 'the world ends'},
      {at: c('S03', 0), text: "tonight, I'll still fill my garden with lotus flowers.", hl: 'lotus flowers'},
    ],
  },
};

export const En01LifeSometimesHard: React.FC<{audio?: LshAudio}> = ({audio}) => <LifeSometimesHard cfg={cfg} audio={audio} />;
