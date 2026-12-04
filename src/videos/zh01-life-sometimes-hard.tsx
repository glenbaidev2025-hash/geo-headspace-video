import React from 'react';
import {FONT} from '../theme';
import {LEAD_IN_S, VoiceTimeline} from '../lib/voice';
import {LifeSometimesHard, LshAudio, LshConfig, lshFrames} from './life-sometimes-hard';
import timeline from '../../public/audio/zh01-life-sometimes-hard/timeline.json';

// 生活偶尔很难 — 抖音/视频号 9:16，用户自录中文口播（timeline 与原录音一致，所以直接用录音里的秒数）。
const tl = timeline as VoiceTimeline;
const at = (t: number) => Math.round((LEAD_IN_S + t) * 30);
export const ZH01_FRAMES = lshFrames(tl);

const cfg: LshConfig = {
  tl,
  musicSrc: 'audio/zh01-life-sometimes-hard/music.wav',
  cues: {
    tagLeft: at(0.54), tagRight: at(1.9), nod: at(1.0), hops: [at(1.34) + 4, at(1.74), at(2.1)],
    jibian: at(4.4), mori: at(5.34), meteors: [at(4.6), at(5.0), at(5.4), at(5.8)], zhong: at(7.54),
    p2: at(10.07), p3: at(11.54), lineEnd: at(13.45),
  },
  text: {
    font: FONT, tagLeft: '永远正确', tagRight: '总在进步', tagSize: 56, tagCharW: 58,
    arcs: [{inner: '成熟的人不问过去'}, {inner: '睿智的人不问现在'}, {inner: '豁达的人不问未来'}], arcSize: 80, arcSpacing: 12.5,
    bannerTag: '给最近有点累的你',
    banner: {hook: ['就算明天是末日', '今晚你会做什么？'], turn: ['就算明天是末日', '今夜也要种满莲花'], heal: ['三个“不问”', '过去 · 现在 · 未来'], end: ['生活偶尔很难', '也要在园中种满莲花']},
    subSize: 60,
    subs: [
      {at: 0, text: '悲观者永远正确', hl: '永远正确'},
      {at: at(1.34), text: '乐观者总是在进步', hl: '总是在进步'},
      {at: at(2.66), text: '佛教里边有一句话说得特别好'},
      {at: at(4.34), text: '即便明天是世界末日', hl: '世界末日'},
      {at: at(6.12), text: '今夜我也要在园中种满莲花', hl: '种满莲花'},
    ],
  },
};

/** `music={false}` = voice + SFX only (kept for the earlier render command). */
export const Zh01LifeSometimesHard: React.FC<{music?: boolean; audio?: LshAudio}> = ({music = true, audio}) => (
  <LifeSometimesHard cfg={cfg} audio={audio ?? (music ? 'full' : 'sfx')} />
);
