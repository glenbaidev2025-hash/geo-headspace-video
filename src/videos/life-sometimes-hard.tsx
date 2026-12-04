import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, interpolateColors, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Character, Shape} from '../Character';
import {Expression} from '../Face';
import {C} from '../theme';
import {LEAD_IN_S, sceneWindow, timelineFrames, VoiceTimeline, VoiceTrack} from '../lib/voice';
import {ArcText} from '../lib/ArcText';
import {TopBanner} from '../lib/TopBanner';
import {ZhChunk, ZhSubs} from '../lib/ZhSubs';
import {Sfx} from '../lib/Sfx';
import {blinkAt, breathe, landing, pulse} from '../lib/motion';
import {LilyPad, Lotus, Meteor, RainCloud, Star} from '../props/Nature';
/**
 * 生活偶尔很难 / Life gets hard sometimes — shared scenes for every language version.
 * Each version passes its voice timeline, cue frames (global) and on-screen text; see zh01-/en01- files.
 */
const FPS = 30;
const W = 1080;
const H = 1920;

export type LshText = {
  tagLeft: string;
  tagRight: string;
  tagSize: number; // px
  tagCharW: number; // px per char, for the pill width
  font: string;
  /** One entry per healing line (S04, S05, S06). `outer` goes on an extra, larger arc above `inner`. */
  arcs: {inner: string; outer?: string}[];
  arcSize: number;
  arcSpacing: number; // degrees per glyph
  bannerTag: string;
  banner: {hook: [string, string]; turn: [string, string]; heal: [string, string]; end: [string, string]; mainSize?: number};
  subs: ZhChunk[];
  subSize: number;
  subMaxWidth?: number;
};

export type LshCues = {
  tagLeft: number; // global frames
  tagRight: number;
  nod: number;
  hops: [number, number, number];
  jibian: number; // "even if"
  mori: number; // "the world ends"
  meteors: [number, number, number, number];
  zhong: number; // "lotus"
  p2: number; // S05 starts
  p3: number; // S06 starts
  lineEnd: number; // end of S06
};

export type LshConfig = {tl: VoiceTimeline; cues: LshCues; text: LshText; musicSrc?: string};

const windows = (tl: VoiceTimeline) => ({
  S1: sceneWindow(tl, FPS, ['S01']),
  S2: sceneWindow(tl, FPS, ['S02']),
  S3: sceneWindow(tl, FPS, ['S03']),
  S4: sceneWindow(tl, FPS, ['S04', 'S05', 'S06']),
});
/** Global frame of `t` seconds into segment `id`. */
export const cueAt = (tl: VoiceTimeline, id: string, t: number) => {
  const s = tl.segments.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown segment ${id}`);
  return Math.round((LEAD_IN_S + s.start_s + t) * FPS);
};
export const lshFrames = (tl: VoiceTimeline) => timelineFrames(tl, FPS);

const GROUND = 1300;
const NIGHT_GROUND = '#160640';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// ---------- small shared bits ----------
const Tag: React.FC<{x: number; y: number; text: string; k: number; bg: string; fg: string; icon: 'check' | 'up'; size: number; charW: number; font: string}> = ({x, y, text, k, bg, fg, icon, size, charW, font}) => {
  if (k <= 0.001) return null;
  const w = text.length * charW + 130;
  const h = 96;
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) rotate(${(1 - Math.min(1, k)) * -8})`}>
      <rect x={-w / 2 + 8} y={-h / 2 + 8} width={w} height={h} rx={h / 2} fill="rgba(0,0,0,0.25)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={bg} />
      <circle cx={-w / 2 + 52} cy={0} r={30} fill={fg} />
      {icon === 'check' ? (
        <path d={`M ${-w / 2 + 38} 0 L ${-w / 2 + 49} 12 L ${-w / 2 + 67} -12`} stroke={bg} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      ) : (
        <path d={`M ${-w / 2 + 52} 15 L ${-w / 2 + 52} -14 M ${-w / 2 + 40} -2 L ${-w / 2 + 52} -15 L ${-w / 2 + 64} -2`} stroke={bg} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      )}
      <text x={-w / 2 + 96} y={4} dominantBaseline="middle" fontFamily={font} fontWeight={900} fontSize={size} fill={fg}>{text}</text>
    </g>
  );
};

const PushUp: React.FC<{f: number; from: number; dur?: number; color: string}> = ({f, from, dur = 10, color}) => {
  const y = interpolate(f, [from, from + dur], [H, -90], {...clamp, easing: Easing.inOut(Easing.cubic)});
  if (y >= H) return null;
  return <path d={`M -40 ${y + 60} Q ${W / 2} ${y - 60} ${W + 40} ${y + 60} L ${W + 40} ${H + 40} L -40 ${H + 40} Z`} fill={color} />;
};

/** The one protagonist: the pink triangle that climbs the stairs in S01. */
const Hero: React.FC<{x?: number; y: number; size?: number; expression: Expression; squash?: number; look?: {x: number; y: number}; blink?: number; rotate?: number}> = ({x = 540, size = 250, ...p}) => (
  <Character shape="triangle" w={size * 0.95} h={size} color={C.pink} shade={C.pinkShade} x={x} faceSize={size * 0.46} {...p} />
);

const STARS = [
  [120, 640, 22], [330, 720, 14], [610, 600, 18], [880, 700, 24], [980, 900, 14], [200, 930, 16], [760, 980, 12], [450, 860, 12], [60, 1100, 12], [1010, 1140, 16],
] as const;

// ---------- S01: 悲观者永远正确，乐观者总是在进步 ----------
const STEP_W = 105;
const STEPS = [0, 1, 2, 3].map((i) => ({x: 627 + i * STEP_W, top: GROUND - i * 90}));
const Scene1: React.FC<{cfg: LshConfig; from: number}> = ({cfg, from}) => {
  const {cues: q, text: tx} = cfg;
  const HOPS = q.hops.map((g) => g - from);
  const f = useCurrentFrame();
  const {fps, durationInFrames: D} = useVideoConfig();
  // optimist position on the stairs
  let step = 0;
  HOPS.forEach((h, i) => {
    if (f >= h) step = i + 1;
  });
  const hopT = step > 0 ? interpolate(f, [HOPS[step - 1], HOPS[step - 1] + 9], [0, 1], clamp) : 1;
  const prev = STEPS[Math.max(0, step - 1)];
  const cur = STEPS[step];
  const ox = step === 0 ? cur.x : interpolate(hopT, [0, 1], [prev.x, cur.x]);
  const oBottom = step === 0 ? cur.top : interpolate(hopT, [0, 1], [prev.top, cur.top]) - Math.sin(hopT * Math.PI) * 70;
  const OPT = {w: 170, h: 180};
  const optLand = step > 0 && hopT >= 1 ? pulse(f, fps, HOPS[step - 1] + 9, 0.2) : step > 0 ? 0.88 : breathe(f, fps, 4, 0, 0.04);
  const pess = landing(f, fps, 0, 1, GROUND - 120, GROUND - 120);
  const tagL = spring({frame: f - (q.tagLeft - from), fps, config: {damping: 9, stiffness: 200}});
  const tagR = spring({frame: f - (q.tagRight - from), fps, config: {damping: 9, stiffness: 200}});
  const nod = pulse(f, fps, q.nod - from, 0.12);
  return (
    <AbsoluteFill style={{backgroundColor: C.yellow}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {/* left: gloomy */}
        <rect x={0} y={0} width={W / 2} height={H} fill={C.night} />
        <rect x={0} y={GROUND} width={W / 2} height={H - GROUND} fill={NIGHT_GROUND} />
        {/* right: sunny */}
        <circle cx={980} cy={720} r={120 + 6 * Math.sin(f / 8)} fill="#FFE45C" />
        <rect x={W / 2} y={GROUND} width={W / 2} height={H - GROUND} fill={C.yellowShade} />
        {STEPS.slice(1).map((s, i) => (
          <g key={i}>
            <rect x={s.x - STEP_W / 2 + 8} y={s.top + 8} width={STEP_W} height={GROUND - s.top} fill={C.orangeShade} rx={10} />
            <rect x={s.x - STEP_W / 2} y={s.top} width={STEP_W} height={GROUND - s.top + 4} fill={C.orange} rx={10} />
          </g>
        ))}
        <RainCloud x={270} y={760} size={280} t={f} spread={0.75} />
        <Character shape="dome" w={300} h={230} color={C.lightBlue} shade={C.lightBlueShade} x={270} y={pess.y + 5} expression="sad"
          squash={breathe(f, fps, 1.6, 0, 0.02) * nod} blink={blinkAt(f, 70, 20)} />
        <Character shape="triangle" w={OPT.w} h={OPT.h} color={C.pink} shade={C.pinkShade} x={ox} y={oBottom - OPT.h / 2} expression="happy"
          look={{x: 0.7, y: -0.6}} squash={optLand} blink={blinkAt(f, 80, 50)} rotate={step > 0 && hopT < 1 ? 10 * Math.sin(hopT * Math.PI) : 0} />
        <Tag x={270} y={590} text={tx.tagLeft} k={tagL} bg={C.lightGray} fg={C.ink} icon="check" size={tx.tagSize} charW={tx.tagCharW} font={tx.font} />
        <Tag x={790} y={590} text={tx.tagRight} k={tagR} bg={C.ink} fg={C.yellow} icon="up" size={tx.tagSize} charW={tx.tagCharW} font={tx.font} />
        <PushUp f={f} from={D - 10} color={C.night} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- S02: 即便明天是世界末日 ----------
type Crowd = {shape: Shape; x: number; y: number; w: number; h: number; color: string; shade: string; rot: number; expr: Expression};
const CROWD: Crowd[] = [
  {shape: 'roundRect', x: 60, y: 930, w: 280, h: 320, color: C.purple, shade: C.purpleShade, rot: 12, expr: 'strained'},
  {shape: 'capsule', x: 1040, y: 860, w: 230, h: 400, color: C.blue, shade: C.blueShade, rot: -10, expr: 'look'},
  {shape: 'triangle', x: 170, y: 1200, w: 300, h: 290, color: C.green, shade: C.greenShade, rot: -6, expr: 'strained'},
  {shape: 'circle', x: 930, y: 1180, w: 270, h: 270, color: C.orange, shade: C.orangeShade, rot: 0, expr: 'strained'},
  {shape: 'dome', x: 790, y: 640, w: 310, h: 220, color: C.yellow, shade: C.yellowShade, rot: -12, expr: 'strained'},
];

const CrowdLayer: React.FC<{f: number; inAt: number; outAt?: number}> = ({f, inAt, outAt}) => {
  const {fps} = useVideoConfig();
  return (
    <g>
      {CROWD.map((c, i) => {
        const k = spring({frame: f - inAt - i * 2, fps, config: {damping: 9, stiffness: 220}});
        const o = outAt === undefined ? 1 : interpolate(f, [outAt + i, outAt + i + 10], [1, 0], {...clamp, easing: Easing.in(Easing.back(1.4))});
        const s = k * o;
        if (s <= 0.01) return null;
        return (
          <g key={i} transform={`translate(${c.x} ${c.y}) scale(${s}) translate(${-c.x} ${-c.y})`}>
            <Character shape={c.shape} w={c.w} h={c.h} color={c.color} shade={c.shade} x={c.x} y={c.y} rotate={c.rot + 4 * Math.sin(f * 1.3 + i)}
              expression={c.expr} look={{x: Math.sin(f / 4 + i), y: -0.6}} squash={1 + 0.06 * Math.sin(f * 0.9 + i * 2)} />
          </g>
        );
      })}
    </g>
  );
};

const METEOR_X = [180, 880, 300, 800];
const FALL = 14;

const Scene2: React.FC<{cfg: LshConfig; from: number}> = ({cfg, from}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const JB = cfg.cues.jibian - from;
  const MR = cfg.cues.mori - from;
  const METEORS = cfg.cues.meteors.map((land, i) => ({x: METEOR_X[i], land}));
  let shake = 0;
  METEORS.forEach((m) => {
    const d = f - (m.land - from);
    if (d >= 0 && d < 10) shake += 7 * (1 - d / 10) * Math.sin(d * 2.4);
  });
  const sun = interpolate(f, [JB, MR + 12], [0, 560], {...clamp, easing: Easing.out(Easing.cubic)});
  const heroLand = landing(f, fps, 0, 12, GROUND - 125 - 500, GROUND - 125);
  return (
    <AbsoluteFill style={{backgroundColor: C.night}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <g transform={`translate(${shake} ${shake * 0.4})`}>
          {STARS.map(([x, y, s], i) => <Star key={i} x={x} y={y} size={s} tw={0.5 + 0.5 * Math.sin(f / 5 + i * 1.7)} />)}
          <circle cx={540} cy={GROUND} r={sun} fill={C.red} />
          <circle cx={540} cy={GROUND} r={sun * 0.72} fill={C.orange} />
          <rect x={0} y={0} width={W} height={H} fill={C.red} opacity={interpolate(f, [JB, MR], [0, 0.22], clamp)} />
          <rect x={-40} y={GROUND} width={W + 80} height={H - GROUND + 40} fill={NIGHT_GROUND} />
          {METEORS.map((m, i) => {
            const lf = m.land - from;
            if (f < lf - FALL) return null;
            if (f >= lf) {
              const d = f - lf;
              if (d > 14) return null;
              return <ellipse key={i} cx={m.x} cy={GROUND} rx={30 + d * 9} ry={8 + d * 2.4} fill="none" stroke={C.yellow} strokeWidth={10 * (1 - d / 14)} />;
            }
            const p = (f - (lf - FALL)) / FALL;
            return <Meteor key={i} x={m.x + 520 * (1 - p)} y={GROUND - 40 - 1000 * (1 - p)} size={70} angle={180 + 62.5} />;
          })}
          <circle cx={540} cy={GROUND - 110} r={interpolate(f, [JB + 10, MR + 10], [0, 230], {...clamp, easing: Easing.out(Easing.cubic)}) * (1 + 0.03 * Math.sin(f / 6))} fill="#3D2AA0" opacity={0.85} />
          <CrowdLayer f={f} inAt={MR} />
          {/* everything shakes, the hero does not: it glances up once, then closes its eyes and breathes */}
          <g transform={`translate(${-shake} ${-shake * 0.4})`}>
            <Hero y={heroLand.y} expression={f >= JB && f < JB + 14 ? 'look' : 'calm'} look={{x: 0.6, y: -1}}
              squash={f < 20 ? heroLand.squash : breathe(f, fps, 1.6, 0, 0.04)} blink={blinkAt(f, 75, 30)} />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- S03: 今夜我也要在园中种满莲花 ----------
const LOTUSES = [
  {x: 150, y: 1330, s: 190, t: 0.3}, {x: 930, y: 1335, s: 200, t: 0.55}, {x: 330, y: 1395, s: 165, t: 0.8}, {x: 760, y: 1400, s: 175, t: 1.05},
  {x: 50, y: 1430, s: 150, t: 1.3}, {x: 1030, y: 1435, s: 150, t: 1.45}, {x: 450, y: 1445, s: 140, t: 1.55}, {x: 630, y: 1450, s: 140, t: 1.65},
];

const Scene3: React.FC<{cfg: LshConfig; from: number}> = ({cfg, from}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames: D} = useVideoConfig();
  const ZH = cfg.cues.zhong - from;
  const k3 = D / 73;
  const sun = interpolate(f, [0, 18], [560, 0], {...clamp, easing: Easing.in(Easing.cubic)});
  const moon = spring({frame: f - 8, fps, config: {damping: 12, stiffness: 120}});
  const fill = interpolate(f, [D - 12, D], [0, 2300], {...clamp, easing: Easing.in(Easing.cubic)});
  const MOON = {x: 820, y: 720};
  return (
    <AbsoluteFill style={{backgroundColor: C.night}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {STARS.map(([x, y, s], i) => <Star key={i} x={x} y={y} size={s} tw={0.5 + 0.5 * Math.sin(f / 5 + i * 1.7)} />)}
        <circle cx={540} cy={GROUND} r={sun} fill={C.red} />
        <circle cx={MOON.x} cy={MOON.y} r={130 * moon} fill={C.yellowShade} />
        <circle cx={MOON.x - 8} cy={MOON.y - 8} r={120 * moon} fill="#FFE45C" />
        <rect x={-40} y={GROUND} width={W + 80} height={H - GROUND + 40} fill="#2A1680" />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={((f * 2 + i * 300) % 1300) - 200} y={GROUND + 30 + i * 55} width={220} height={14} rx={7} fill="#3D2AA0" />
        ))}
        <CrowdLayer f={f} inAt={-60} outAt={0} />
        {LOTUSES.slice(0, 2).map((l, i) => <LotusPop key={i} f={f} l={{...l, t: l.t * k3}} />)}
        <Hero y={GROUND - 125} expression={f < ZH ? 'calm' : 'happy'} look={{x: 0, y: 0.4}}
          squash={breathe(f, fps) * pulse(f, fps, 10, 0.18) * pulse(f, fps, ZH, 0.1)} blink={blinkAt(f, 70, 20)} />
        {LOTUSES.slice(2).map((l, i) => <LotusPop key={i} f={f} l={{...l, t: l.t * k3}} />)}
        <circle cx={MOON.x} cy={MOON.y} r={fill} fill={C.offWhite} />
      </svg>
    </AbsoluteFill>
  );
};

const LotusPop: React.FC<{f: number; l: {x: number; y: number; s: number; t: number}}> = ({f, l}) => {
  const {fps} = useVideoConfig();
  const t0 = Math.round(l.t * fps);
  const k = spring({frame: f - t0, fps, config: {damping: 9, stiffness: 200}});
  const b = spring({frame: f - t0 - 6, fps, config: {damping: 12, stiffness: 120}});
  return <Lotus x={l.x} y={l.y} size={l.s} scale={k} bloom={b} rotate={3 * Math.sin(f / 10 + l.x)} />;
};

// ---------- S04–S06: 成熟 / 睿智 / 豁达 ----------
const Scene4: React.FC<{cfg: LshConfig; from: number}> = ({cfg, from}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tx = cfg.text;
  const P2 = cfg.cues.p2 - from;
  const P3 = cfg.cues.p3 - from;
  const halo = spring({frame: f - 2, fps, config: {damping: 14, stiffness: 90}});
  const haloColor = interpolateColors(f, [P2 - 4, P2 + 6, P3 - 4, P3 + 6], ['#EFE7DA', '#FFE45C', '#FFE45C', '#B5D2FF']);
  const CX = 540;
  const CY = 1080;
  const HERO_S = 270;
  const heroY = 1235 - HERO_S / 2;
  const land = landing(f, fps, 0, 10, heroY - 400, heroY);
  // phase 1: glance back at the past, then let it go
  const look1 = f < 26 ? {x: -1, y: 0.1} : {x: 0, y: 0};
  const expr: Expression = f < 30 ? 'look' : f < P3 ? 'calm' : f < P3 + 18 ? 'look' : 'happy';
  const look = f >= P3 && f < P3 + 18 ? {x: 0.7, y: -1} : look1;
  const deep = f >= P2 && f < P3 ? breathe(f, fps, 3, 0, 0.05) : breathe(f, fps);
  const arcOut = (end: number) => interpolate(f, [end - 6, end], [1, 0], clamp);
  return (
    <AbsoluteFill style={{backgroundColor: C.offWhite}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <PushUp f={f} from={P2 - 6} color="#FFF4C7" />
        <PushUp f={f} from={P3 - 6} color="#E4EEFF" />
        <circle cx={CX} cy={CY} r={320 * halo} fill={haloColor} />
        {/* the past drifts away */}
        {f < 50 &&
          [
            {shape: 'roundRect' as Shape, x: 160, y: 1010, s: 120},
            {shape: 'triangle' as Shape, x: 120, y: 1190, s: 110},
            {shape: 'capsule' as Shape, x: 250, y: 1120, s: 90},
          ].map((g, i) => (
            <g key={i} opacity={interpolate(f, [8, 44], [0.55, 0], clamp)}>
              <Character shape={g.shape} w={g.s} h={g.s} color={C.lightGray} shade={C.grayShade} x={g.x - f * 2.2} y={g.y} rotate={-f * 0.6} expression="sleepy" />
            </g>
          ))}
        {/* the present: ripples */}
        {f >= P2 &&
          f < P3 + 10 &&
          [0, 14, 28].map((d, i) => {
            const p = ((f - P2 + d) % 42) / 42;
            return <ellipse key={i} cx={CX} cy={1245} rx={240 + p * 260} ry={40 + p * 46} fill="none" stroke={C.yellowShade} strokeWidth={8 * (1 - p)} />;
          })}
        <LilyPad x={CX} y={1245} w={460} scale={spring({frame: f, fps, config: {damping: 12, stiffness: 160}})} />
        {/* the future: lotuses bloom */}
        {[
          {x: 230, y: 1260, s: 180, t: P3 + 14},
          {x: 850, y: 1260, s: 180, t: P3 + 20},
          {x: 110, y: 1330, s: 130, t: P3 + 26},
          {x: 970, y: 1330, s: 130, t: P3 + 30},
        ].map((l, i) => (
          <Lotus key={i} x={l.x} y={l.y} size={l.s} scale={spring({frame: f - l.t, fps, config: {damping: 9, stiffness: 200}})}
            bloom={spring({frame: f - l.t - 6, fps, config: {damping: 12, stiffness: 120}})} rotate={3 * Math.sin(f / 10 + i)} />
        ))}
        <Hero x={CX} y={land.y} size={HERO_S} expression={expr} look={look} squash={(f < 20 ? land.squash : deep) * pulse(f, fps, P3 + 18, 0.12)}
          blink={blinkAt(f, 80, 40)} />
        {[
          {from: -999, to: P2, start: 2, color: C.ink},
          {from: P2 - 2, to: P3, start: P2, color: C.orangeShade},
          {from: P3 - 2, to: 1e9, start: P3, color: C.blue},
        ].map((ph, i) => {
          const a = tx.arcs[i];
          if (f < ph.from || f >= ph.to) return null;
          return (
            <g key={i} opacity={ph.to < 1e9 ? arcOut(ph.to) : 1}>
              {a.outer && <ArcText text={a.outer} cx={CX} cy={CY} r={485} start={ph.start} fontSize={tx.arcSize * 1.15} spacingDeg={tx.arcSpacing * 0.95} color={ph.color} fontFamily={tx.font} />}
              <ArcText text={a.inner} cx={CX} cy={CY} r={400} start={ph.start + (a.outer ? 6 : 0)} fontSize={tx.arcSize} spacingDeg={tx.arcSpacing} color={ph.color} fontFamily={tx.font} stagger={a.outer ? 1 : 2} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Audio modes: 'full' = voice + music + SFX, 'sfx' = voice + SFX, 'voice' = voice only. */
export type LshAudio = 'full' | 'sfx' | 'voice';

export const LifeSometimesHard: React.FC<{cfg: LshConfig; audio?: LshAudio}> = ({cfg, audio = 'full'}) => {
  const {tl, cues: q, text: tx} = cfg;
  const {S1, S2, S3, S4} = windows(tl);
  const sfx = audio !== 'voice';
  const k3 = S3.durationInFrames / 73;
  return (
    <AbsoluteFill style={{backgroundColor: C.offWhite}}>
      <Sequence {...S1}><Scene1 cfg={cfg} from={S1.from} /></Sequence>
      <Sequence {...S2}><Scene2 cfg={cfg} from={S2.from} /></Sequence>
      <Sequence {...S3}><Scene3 cfg={cfg} from={S3.from} /></Sequence>
      <Sequence {...S4}><Scene4 cfg={cfg} from={S4.from} /></Sequence>
      <TopBanner
        tag={tx.bannerTag}
        font={tx.font}
        top={240}
        phases={[
          {from: 0, main: tx.banner.hook[0], sub: tx.banner.hook[1], mainSize: tx.banner.mainSize},
          {from: S3.from, main: tx.banner.turn[0], sub: tx.banner.turn[1], mainSize: tx.banner.mainSize},
          {from: S4.from, main: tx.banner.heal[0], sub: tx.banner.heal[1], mainSize: tx.banner.mainSize},
          {from: q.lineEnd + 4, main: tx.banner.end[0], sub: tx.banner.end[1], mainSize: tx.banner.mainSize},
        ]}
      />
      <ZhSubs top={1500} end={S4.from + 1} chunks={tx.subs} size={tx.subSize} font={tx.font} maxWidth={tx.subMaxWidth} />
      <VoiceTrack tl={tl} fps={FPS} />
      {audio === 'full' && cfg.musicSrc && <Audio src={staticFile(cfg.musicSrc)} volume={0.2} />}
      {sfx && (
        <>
          <Sfx name="pop" at={q.tagLeft} volume={0.35} />
          <Sfx name="pop" at={q.tagRight} volume={0.35} />
          {q.hops.map((h, i) => <Sfx key={i} name="pluck" at={h} volume={0.18} />)}
          <Sfx name="whoosh" at={S2.from - 10} volume={0.35} />
          {q.meteors.map((m, i) => <Sfx key={i} name="thud" at={m} volume={0.45} />)}
          <Sfx name="pop" at={q.mori} volume={0.25} />
          {LOTUSES.map((l, i) => <Sfx key={i} name="pop" at={S3.from + Math.round(l.t * k3 * FPS)} volume={0.2} />)}
          <Sfx name="whoosh" at={S4.from - 12} volume={0.35} />
          <Sfx name="chime" at={S4.from + 2} volume={0.28} />
          <Sfx name="whoosh" at={q.p2 - 6} volume={0.22} />
          <Sfx name="chime" at={q.p2} volume={0.28} />
          <Sfx name="whoosh" at={q.p3 - 6} volume={0.22} />
          <Sfx name="chime" at={q.p3} volume={0.28} />
          {[14, 20, 26, 30].map((d, i) => <Sfx key={i} name="pop" at={q.p3 + d} volume={0.18} />)}
        </>
      )}
    </AbsoluteFill>
  );
};
