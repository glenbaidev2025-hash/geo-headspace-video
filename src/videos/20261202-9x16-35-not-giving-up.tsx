import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Character} from '../Character';
import {Expression} from '../Face';
import {C, FONT} from '../theme';
import {lineStart, sceneWindow, timelineFrames, VoiceTimeline, VoiceTrack, LEAD_IN_S} from '../lib/voice';
import {TopBanner} from '../lib/TopBanner';
import {ArcText} from '../lib/ArcText';
import {blinkAt, breathe, landing, pulse} from '../lib/motion';
import {Phone, ClockFace} from '../props/Phone';
import {IconBubble, SweatDrop} from '../props/Home';
import {MarkBadge} from '../props/Marks';
import {Battery} from '../props/Icons';
import timeline from '../../public/audio/20261202-9x16-35-not-giving-up/timeline.json';

// 2026-12-02 · 9:16 · "35岁失业后，别放弃自己" — narration: IndexTTS glen_voice.
// Arc: 困境 (S01–S06, crowded, dark) → 转折 (S07, yellow fill) → 治愈 (S08–S11, open space).
const tl = timeline as VoiceTimeline;
const FPS = 30;
const W = 1080;
const H = 1920;
export const EP_35_FRAMES = timelineFrames(tl, FPS);
const sec = (s: number) => Math.round(s * FPS);

const A = sceneWindow(tl, FPS, ['S01', 'S02']);
const B = sceneWindow(tl, FPS, ['S03', 'S04']);
const Cw = sceneWindow(tl, FPS, ['S05']);
const D = sceneWindow(tl, FPS, ['S06']);
const E = sceneWindow(tl, FPS, ['S07']);
const F = sceneWindow(tl, FPS, ['S08']);
const G = sceneWindow(tl, FPS, ['S09']);
const Hs = sceneWindow(tl, FPS, ['S10']);
const I = sceneWindow(tl, FPS, ['S11']);

/** Frame (local to a scene) at `t` seconds into segment `id`. */
const at = (scene: {from: number}, id: string, t = 0) => lineStart(tl, FPS, id) - scene.from + sec(t);

// Layout (safe areas: banner 13–26%, stage 28–62%, subtitles 64–76%)
const FLOOR = 1160;
const SUB_TOP = 1250;
const NIGHT = C.night;
const DUSK = '#2E2350';
const MINT = '#E3F4E6';

// ---------- shared pieces ----------
const Hero: React.FC<{x: number; y: number; w?: number; h?: number; expression: Expression; look?: {x: number; y: number}; blink?: number; squash?: number; rotate?: number; talk?: number; color?: string; shade?: string}> = ({
  x, y, w = 280, h = 260, color = C.blue, shade = C.blueShade, ...p
}) => <Character shape="roundRect" w={w} h={h} color={color} shade={shade} x={x} y={y} faceSize={Math.min(w, h) * 0.56} faceOffset={{x: 0, y: -h * 0.04}} {...p} />;

const Floor: React.FC<{color?: string}> = ({color = C.lightGray}) => <rect x={-20} y={FLOOR} width={W + 40} height={30} fill={color} />;

/** Shape-led transitions (no cross-dissolve). */
const circleFill = (f: number, cx: number, cy: number, color: string, frames = 12) => (
  <circle cx={cx} cy={cy} r={interpolate(f, [0, frames], [0, 2300], {easing: Easing.in(Easing.cubic), extrapolateRight: 'clamp'})} fill={color} />
);
const pushUp = (f: number, color: string, frames = 10) => (
  <rect x={0} y={interpolate(f, [0, frames], [H, 0], {easing: Easing.out(Easing.cubic), extrapolateRight: 'clamp'})} width={W} height={H} fill={color} />
);

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; k?: number; rotate?: number}> = ({x, y, text, size = 56, color = C.ink, k = 1, rotate = 0}) => (
  <text x={0} y={0} transform={`translate(${x} ${y}) rotate(${rotate}) scale(${k})`} textAnchor="middle" dominantBaseline="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color}>
    {text}
  </text>
);

const pop = (f: number, a: number, fps: number, damping = 10, stiffness = 220) => (f < a ? 0 : spring({frame: f - a, fps, config: {damping, stiffness}}));

// ---------- A · S01–S02: "35" drops like a weight; control floats away ----------
const SceneA: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const heroY = FLOOR - 130;
  const DROP = at(A, 'S01', 0.3);
  const blockY = FLOOR - 120;
  const land = landing(f, fps, DROP - 12, DROP, blockY - 900, blockY, 0.3);
  const INCOME = at(A, 'S02', 0.27);
  const LOSE = at(A, 'S02', 1.39);
  const CONTROL = at(A, 'S02', 2.7);
  const coinK = pop(f, INCOME, fps);
  const crossDraw = interpolate(f, [INCOME + 14, INCOME + 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const balloons = [
    {dx: -170, dy: -330, c: C.yellow, s: C.yellowShade, r: 58},
    {dx: -40, dy: -400, c: C.pink, s: C.pinkShade, r: 66},
    {dx: 100, dy: -340, c: C.green, s: C.greenShade, r: 54},
  ];
  const drift = (i: number) => (f < CONTROL ? 0 : interpolate(f - CONTROL - i * 6, [0, 60], [0, 1], {easing: Easing.in(Easing.quad), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const heroX = 640;
  const handY = heroY - 60;
  let expr: Expression = 'look';
  let look = {x: 0, y: 0};
  if (f >= DROP && f < INCOME) {
    expr = 'look';
    look = {x: -0.9, y: 0.4};
  } else if (f >= INCOME && f < CONTROL) {
    look = {x: -0.4, y: -0.9};
  } else if (f >= CONTROL) {
    expr = drift(0) > 0.3 ? 'sad' : 'look';
    look = {x: 0, y: -1};
  }
  return (
    <AbsoluteFill style={{backgroundColor: C.offWhite}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Floor />
        {/* the heavy "35" block */}
        {f >= DROP - 12 && (
          <g>
            <Character shape="roundRect" w={300} h={240} color={C.charcoal} shade={C.charcoalShade} x={260} y={land.y} squash={land.squash} noFace />
            <g transform={`translate(260 ${land.y}) translate(0 120) scale(${land.squash} ${1 / land.squash}) translate(0 -120)`}>
              <Label x={0} y={8} text="35" size={150} color={C.offWhite} />
            </g>
          </g>
        )}
        {/* balloons = sense of control, tied to the hero */}
        {f >= INCOME - 2 &&
          balloons.map((b, i) => {
            const k = pop(f, INCOME + i * 4, fps, 9, 200);
            const d = drift(i);
            const bx = heroX + b.dx + d * (i - 1) * 120;
            const by = heroY + b.dy - d * 1300 + 8 * Math.sin(f / 12 + i);
            return (
              <g key={i}>
                {d < 0.05 && <path d={`M ${heroX + 60} ${handY} Q ${(heroX + 60 + bx) / 2 + 30} ${(handY + by) / 2} ${bx} ${by + b.r * k}`} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" />}
                {d >= 0.05 && <path d={`M ${bx} ${by + b.r} q 20 60 -10 120`} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" />}
                <Character shape="circle" w={b.r * 2 * k} h={b.r * 2.2 * k} color={b.c} shade={b.s} x={bx} y={by} noFace />
              </g>
            );
          })}
        {/* income coin, crossed out: "不是没有收入" */}
        {f >= INCOME && f < CONTROL + 10 && (
          <g opacity={interpolate(f, [CONTROL, CONTROL + 10], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}>
            <IconBubble x={880} y={640} size={170} scale={coinK}>
              <Character shape="circle" w={100} h={100} color={C.yellow} shade={C.yellowShade} x={0} y={0} noFace />
              <Label x={0} y={4} text="¥" size={64} />
            </IconBubble>
            <MarkBadge kind="cross" x={950} y={570} size={80} scale={coinK} draw={crossDraw} />
          </g>
        )}
        <Hero x={heroX} y={heroY} expression={expr} look={look} blink={blinkAt(f, 80, 12)}
          squash={breathe(f, fps) * pulse(f, fps, DROP, 0.14)} rotate={f >= DROP && f < DROP + 20 ? 5 * Math.sin((f - DROP) / 2) : 0} talk={0} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- B · S03–S04: noon in bed, phone glow, apps open-close; exhaustion presses in ----------
const SceneB: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const APPS = at(B, 'S03', 2.6);
  const FRIENDS = at(B, 'S03', 4.1);
  const SIGH = at(B, 'S04', 0.29);
  const TIRED = at(B, 'S04', 1.84);
  const bedY = 1010;
  const crowdK = interpolate(f, [SIGH, TIRED + 10], [0, 1], {easing: Easing.out(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  // job-app card: pops open, then snaps shut, three times
  const cycle = 22;
  const appOpen = (n: number) => {
    const a = APPS + n * cycle;
    if (f < a || f > a + cycle) return 0;
    const o = spring({frame: f - a, fps, config: {damping: 11, stiffness: 260}});
    const c = f > a + 13 ? spring({frame: f - a - 13, fps, config: {damping: 14, stiffness: 300}}) : 0;
    return Math.max(0, o - c);
  };
  const friendsK = pop(f, FRIENDS, fps, 9, 220);
  const flat = f >= TIRED ? 1 + 0.22 * spring({frame: f - TIRED, fps, config: {damping: 12, stiffness: 120}}) : 1;
  const heroExpr: Expression = f >= SIGH ? (f >= TIRED ? 'strained' : 'sleepy') : 'look';
  const phoneScroll = (f * 7) % 120;
  return (
    <AbsoluteFill style={{backgroundColor: C.offWhite}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {pushUp(f, DUSK)}
        {f >= 6 && (
          <>
            {/* clock: noon */}
            <ClockFace x={180} y={640} size={190} progress={0} turns={1} scale={pulse(f, fps, 10, 0.12)} />
            <Label x={180} y={790} text="12:00" size={50} color={C.offWhite} />
            {/* bed */}
            <Character shape="capsule" w={900} h={150} color={C.purple} shade={C.purpleShade} x={540} y={bedY + 60} noFace />
            {/* hero lying on its side */}
            <g transform={`translate(0 ${(flat - 1) * 40})`}>
              <Hero x={380} y={bedY - 110} w={260} h={240} rotate={-90} expression={heroExpr} look={{x: 0.8, y: -0.8}} blink={blinkAt(f, 95, 30)}
                squash={breathe(f, fps, 1.6) * (f >= SIGH ? pulse(f, fps, SIGH, 0.1) : 1) / flat} />
            </g>
            {/* blanket */}
            <path d={`M 420 ${bedY - 10} Q 700 ${bedY - 120} 1000 ${bedY - 40} L 1000 ${bedY + 40} L 420 ${bedY + 40} Z`} fill={C.pink} />
            <path d={`M 420 ${bedY + 10} Q 700 ${bedY - 80} 1000 ${bedY} L 1000 ${bedY + 40} L 420 ${bedY + 40} Z`} fill={C.pinkShade} />
            {/* phone glowing over the face */}
            <Phone x={600} y={bedY - 300} w={150} h={270} rotate={-12} glow={f >= SIGH ? 0.5 : 1}
              screen={(sw, sh) => (
                <g>
                  {[0, 1, 2, 3].map((i) => (
                    <rect key={i} x={-sw * 0.38} y={-sh / 2 + 20 + ((i * 60 + phoneScroll) % 240) - 30} width={sw * 0.76} height={40} rx={10} fill="#FFFFFF" opacity={0.35} />
                  ))}
                </g>
              )}
            />
            {/* job app opens and closes */}
            {[0, 1, 2].map((n) => {
              const k = appOpen(n);
              if (k <= 0.01) return null;
              return (
                <g key={n} transform={`translate(830 620) scale(${k})`}>
                  <rect x={-115} y={-105} width={230} height={210} rx={44} fill={C.blueShade} transform="translate(10 10)" />
                  <rect x={-115} y={-105} width={230} height={210} rx={44} fill={C.lightBlue} />
                  <Label x={0} y={0} text="招聘" size={70} color="#FFFFFF" />
                </g>
              );
            })}
            {/* moments: too ashamed to post */}
            {f >= FRIENDS && (
              <IconBubble x={830} y={830} size={170} scale={friendsK} badge="x" badgeK={pop(f, FRIENDS + 8, fps)} rotate={-6}>
                <Character shape="circle" w={90} h={90} color={C.orange} shade={C.orangeShade} x={0} y={0} noFace />
                <circle r={22} fill="#FFFFFF" />
              </IconBubble>
            )}
            {/* exhaustion: grey shapes crowd in from the edges, cropped by the frame */}
            {crowdK > 0 && (
              <g>
                <Character shape="circle" w={520} h={520} color={C.charcoal} shade={C.charcoalShade} x={-260 + 180 * crowdK} y={560} noFace />
                <Character shape="dome" w={560} h={300} color={C.charcoal} shade={C.charcoalShade} x={W + 280 - 220 * crowdK} y={700} rotate={-90} noFace />
                <Character shape="halfPill" w={420} h={360} color={C.charcoal} shade={C.charcoalShade} x={W + 200 - 170 * crowdK} y={1300} rotate={-30} noFace />
                <Character shape="capsule" w={600} h={220} color={C.charcoal} shade={C.charcoalShade} x={-300 + 220 * crowdK} y={1230} rotate={14} noFace />
              </g>
            )}
            {f >= TIRED && <SweatDrop x={300} y={bedY - 250 + ((f - TIRED) * 2) % 50} size={52} />}
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- C · S05: the old, energetic self (a memory frame) bursts and fades ----------
const SceneC: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const PAST = at(Cw, 'S05', 0.28);
  const HOPE = at(Cw, 'S05', 1.62);
  const GONE = at(Cw, 'S05', 3.31);
  const frameK = pop(f, PAST, fps, 11, 200);
  const hop = Math.abs(Math.sin((f - PAST) / 5));
  const burst = f < GONE ? 0 : interpolate(f - GONE, [0, 30], [0, 1], {easing: Easing.out(Easing.cubic), extrapolateRight: 'clamp'});
  const memX = 540;
  const memY = 780;
  const heroY = FLOOR - 130;
  return (
    <AbsoluteFill style={{backgroundColor: DUSK}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {pushUp(f, C.lightGray)}
        {f >= 6 && (
          <>
            <Floor color={C.grayShade} />
            {/* memory frame */}
            <g transform={`translate(${memX} ${memY}) scale(${0.82 * frameK * (1 - burst * 0.15)})`} opacity={1 - burst}>
              <rect x={-330} y={-250} width={660} height={500} rx={60} fill={C.yellowShade} transform="translate(14 14)" />
              <rect x={-330} y={-250} width={660} height={500} rx={60} fill={C.yellow} />
              {/* speed lines + springy past self */}
              {[0, 1, 2].map((i) => (
                <rect key={i} x={-260 - 30 * i} y={-40 + i * 50} width={120} height={18} rx={9} fill="#FFFFFF" opacity={0.7} />
              ))}
              <Character shape="triangle" w={220} h={210} color={C.orange} shade={C.orangeShade} x={40} y={50 - hop * 90} squash={1 + (1 - hop) * 0.18}
                expression={f >= HOPE ? 'happy' : 'look'} look={{x: 0.8, y: -0.4}} blink={blinkAt(f, 70)} />
              {f >= HOPE && (
                <Character shape="circle" w={70 * pop(f, HOPE, fps)} h={70 * pop(f, HOPE, fps)} color="#FFFFFF" shade={C.lightGray} x={230} y={-160} noFace />
              )}
            </g>
            {/* burst pieces drift up */}
            {burst > 0 &&
              Array.from({length: 10}).map((_, i) => {
                const ang = (i / 10) * Math.PI * 2;
                const r = 120 + burst * 380;
                return (
                  <Character key={i} shape={i % 2 ? 'circle' : 'triangle'} w={50} h={50} color={i % 3 ? C.orange : C.yellow} shade={C.orangeShade}
                    x={memX + Math.cos(ang) * r} y={memY + Math.sin(ang) * r - burst * 260} rotate={burst * 200 + i * 30} squash={1 - burst * 0.6} noFace />
                );
              })}
            {/* the hero now, watching */}
            <Hero x={540} y={heroY} w={250} h={230} color={C.lightBlue} shade={C.blueShade} expression={f >= GONE ? 'sad' : 'look'} look={{x: 0, y: -1}}
              blink={blinkAt(f, 90, 40)} squash={breathe(f, fps) * (f >= GONE ? pulse(f, fps, GONE, 0.12) : 1)} />
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- D · S06: energy drains; the step of "effort" looms ----------
const SceneD: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const DRAIN0 = at(D, 'S06', 0.29);
  const DRAIN1 = at(D, 'S06', 3.5);
  const NOFB = at(D, 'S06', 4.49);
  const COURAGE = at(D, 'S06', 6.25);
  const level = interpolate(f, [DRAIN0, DRAIN1], [0.8, 0.12], {easing: Easing.inOut(Easing.quad), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const batK = pop(f, 8, fps);
  const mv = interpolate(f, [NOFB - 6, NOFB + 10], [0, 1], {easing: Easing.inOut(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const stepK = f < NOFB ? 0 : spring({frame: f - NOFB, fps, config: {damping: 13, stiffness: 120}});
  const loom = f < COURAGE ? 1 : 1 + 0.5 * spring({frame: f - COURAGE, fps, config: {damping: 14, stiffness: 90}});
  const heroY = FLOOR - 105;
  const shake = f >= COURAGE ? 3 * Math.sin(f * 1.7) : 0;
  return (
    <AbsoluteFill style={{backgroundColor: C.lightGray}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {circleFill(f, 540, 1030, NIGHT)}
        {f >= 8 && (
          <>
            <Floor color={DUSK} />
            <g transform={`translate(${540 - 240 * mv} ${700 - 60 * mv}) scale(${1 - 0.45 * mv}) translate(-540 -700)`}>
              <Label x={540} y={590} text="心力" size={64} color={C.offWhite} k={batK} />
              <Battery x={540} y={760} w={520} h={220} level={level} scale={batK * (1 + 0.04 * Math.sin(f / 4) * (level < 0.25 ? 1 : 0))} />
            </g>
            {/* empty feedback: like-hearts that never arrive (bubbles stay blank) */}
            {f >= NOFB &&
              [0, 1, 2].map((i) => (
                <g key={i} opacity={0.8}>
                  <IconBubble x={200 + i * 110} y={870 - i * 40} size={100} scale={pop(f, NOFB + i * 6, fps)}>
                    <Label x={0} y={4} text="0" size={52} color={C.grayShade} />
                  </IconBubble>
                </g>
              ))}
            {/* the looming step labelled 努力 */}
            {stepK > 0 && (
              <g transform={`translate(780 ${FLOOR}) scale(${stepK * loom}) translate(0 ${-150})`}>
                <Character shape="roundRect" w={300} h={300} color={C.charcoal} shade={C.charcoalShade} x={0} y={0} noFace />
                <Label x={0} y={0} text="努力" size={84} color={C.offWhite} />
              </g>
            )}
            <Hero x={360 + shake} y={heroY} w={230} h={210} expression={f >= NOFB ? (f >= COURAGE ? 'strained' : 'look') : 'sad'} look={{x: 1, y: -0.6}}
              blink={blinkAt(f, 85, 20)} squash={breathe(f, fps) * (1 + (0.8 - level) * 0.18)} />
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- E · S07 (turn): yellow fills the frame; "翻盘" and "逆袭" are set down ----------
const SceneE: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const FLIP = at(E, 'S07', 0.4);
  const RISE = at(E, 'S07', 2.07);
  const heroY = FLOOR - 130;
  const away = (a: number) => (f < a ? 0 : interpolate(f - a, [0, 22], [0, 1], {easing: Easing.in(Easing.cubic), extrapolateRight: 'clamp'}));
  const pills = [
    {text: '翻盘', x: 360, y: 640, a: FLIP + 10, dir: -1},
    {text: '逆袭', x: 720, y: 600, a: RISE + 10, dir: 1},
  ];
  const relaxed = f >= RISE + 24;
  return (
    <AbsoluteFill style={{backgroundColor: NIGHT}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {circleFill(f, 540, heroY, C.yellow, 10)}
        {f >= 8 && (
          <>
            <Floor color={C.yellowShade} />
            {pills.map((p, i) => {
              const k = pop(f, 10 + i * 6, fps, 9, 220);
              const d = away(p.a);
              return (
                <g key={i} transform={`translate(${p.x + p.dir * d * 700} ${p.y - d * 200 + 6 * Math.sin(f / 8 + i)}) rotate(${p.dir * (6 + d * 40)}) scale(${k})`}>
                  <rect x={-170} y={-80} width={340} height={160} rx={80} fill={C.charcoalShade} transform="translate(12 12)" />
                  <rect x={-170} y={-80} width={340} height={160} rx={80} fill={C.charcoal} />
                  <Label x={0} y={4} text={p.text} size={80} color={C.offWhite} />
                </g>
              );
            })}
            <Hero x={540} y={heroY} expression={relaxed ? 'calm' : 'look'} look={{x: 0, y: -0.9}} blink={blinkAt(f, 70, 5)}
              squash={breathe(f, fps) * pulse(f, fps, FLIP + 10, 0.08) * pulse(f, fps, RISE + 24, 0.12)} />
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- F · S08: four tiny actions, ticked off one by one ----------
const TaskIcon: React.FC<{kind: 'sun' | 'drops' | 'walk' | 'star'}> = ({kind}) => {
  switch (kind) {
    case 'sun':
      return (
        <g>
          {Array.from({length: 8}).map((_, i) => (
            <rect key={i} x={-6} y={-62} width={12} height={20} rx={6} fill={C.orange} transform={`rotate(${i * 45})`} />
          ))}
          <Character shape="circle" w={70} h={70} color={C.yellow} shade={C.yellowShade} x={0} y={0} noFace />
        </g>
      );
    case 'drops':
      return (
        <g>
          <SweatDrop x={-24} y={-8} size={46} />
          <SweatDrop x={22} y={10} size={56} />
        </g>
      );
    case 'walk':
      return (
        <g>
          <Character shape="capsule" w={34} h={58} color={C.green} shade={C.greenShade} x={-20} y={14} rotate={-14} noFace />
          <Character shape="capsule" w={34} h={58} color={C.green} shade={C.greenShade} x={22} y={-14} rotate={-14} noFace />
        </g>
      );
    case 'star':
    default:
      return <Character shape="roundRect" w={76} h={76} color={C.pink} shade={C.pinkShade} x={0} y={0} rotate={45} noFace />;
  }
};

const SceneF: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const T = [at(F, 'S08', 0.28), at(F, 'S08', 1.53), at(F, 'S08', 2.4), at(F, 'S08', 3.3)];
  const kinds: ('sun' | 'drops' | 'walk' | 'star')[] = ['sun', 'drops', 'walk', 'star'];
  const names = ['起床', '洗澡', '走一走', '一件小事'];
  const heroY = FLOOR - 105;
  const walkX = interpolate(f, [0, 150], [170, 900], {extrapolateRight: 'clamp'});
  const hop = Math.abs(Math.sin(f / 5));
  return (
    <AbsoluteFill style={{backgroundColor: C.yellow}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {pushUp(f, C.offWhite)}
        {f >= 6 && (
          <>
            <Floor />
            {T.map((a, i) => {
              const k = pop(f, a, fps, 9, 230);
              const done = i < 3 ? T[i + 1] + 4 : a + 26;
              const x = 150 + i * 260;
              const y = 700 + (i % 2) * 70;
              return (
                <g key={i}>
                  <IconBubble x={x} y={y} size={190} scale={k}>
                    <TaskIcon kind={kinds[i]} />
                  </IconBubble>
                  <Label x={x} y={y + 140} text={names[i]} size={44} k={k} />
                  {f >= done && <MarkBadge kind="check" x={x + 70} y={y - 70} size={74} scale={pop(f, done, fps, 8, 260)} draw={interpolate(f, [done + 2, done + 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />}
                </g>
              );
            })}
            <Hero x={walkX} y={heroY - hop * 50} w={230} h={210} expression="happy" look={{x: 1, y: -0.3}} blink={blinkAt(f, 75, 15)} squash={1 + (1 - hop) * 0.14} rotate={4 * Math.sin(f / 5)} />
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- G · S09: energy refills through small actions ----------
const SceneG: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ACT = at(G, 'S09', 2.23);
  const FULL = at(G, 'S09', 3.99);
  const ticks = [ACT, ACT + 12, ACT + 24, ACT + 36];
  const level = ticks.reduce((lv, a, i) => lv + (f < a + 14 ? 0 : 0.17 * spring({frame: f - a - 14, fps, config: {damping: 12, stiffness: 200}})), 0.15) + (f >= FULL ? 0.17 * spring({frame: f - FULL, fps, config: {damping: 12, stiffness: 160}}) : 0);
  const batK = pop(f, 6, fps);
  const heroY = FLOOR - 130;
  const grow = 1 + Math.min(0.12, (level - 0.15) * 0.15);
  const joy = f >= FULL;
  return (
    <AbsoluteFill style={{backgroundColor: C.offWhite}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {pushUp(f, MINT)}
        {f >= 6 && (
          <>
            <Floor color={C.lightGray} />
            {joy && (
              <g transform={`translate(540 760) rotate(${f * 0.7}) scale(${pop(f, FULL, fps, 8, 200)})`}>
                {Array.from({length: 12}).map((_, i) => (
                  <rect key={i} x={-12} y={-215} width={24} height={50} rx={12} fill={C.yellow} transform={`rotate(${i * 30})`} />
                ))}
              </g>
            )}
            <Label x={540} y={600} text="心力" size={64} k={batK} />
            <Battery x={540} y={760} w={480} h={200} level={Math.min(1, level)} scale={batK * pulse(f, fps, FULL, 0.08)} />
            {/* little checks fly into the battery */}
            {ticks.map((a, i) => {
              if (f < a || f > a + 16) return null;
              const t = interpolate(f, [a, a + 14], [0, 1], {easing: Easing.in(Easing.quad), extrapolateRight: 'clamp'});
              const sx = i % 2 ? 960 : 120;
              const sy = 1000 - i * 30;
              return <MarkBadge key={i} kind="check" x={sx + (540 - sx) * t} y={sy + (760 - sy) * t - Math.sin(t * Math.PI) * 160} size={70} scale={1 - t * 0.5} />;
            })}
            <Hero x={540} y={heroY} w={280 * grow} h={260 * grow} expression={joy ? 'happy' : 'calm'} look={{x: 0, y: -0.6}} blink={blinkAt(f, 80, 25)}
              squash={breathe(f, fps) * (joy ? pulse(f, fps, FULL, 0.2) : 1)} />
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- H · S10: the tide goes out; the sun rises behind the hero ----------
const SceneH: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const HALF = at(Hs, 'S10', 0.29);
  const EBB = at(Hs, 'S10', 2.79);
  const NOT = at(Hs, 'S10', 3.9);
  const ebb = f < EBB ? 0 : interpolate(f - EBB, [0, 40], [0, 1], {easing: Easing.inOut(Easing.cubic), extrapolateRight: 'clamp'});
  const sunY = interpolate(f, [HALF, NOT + 20], [1160, 830], {easing: Easing.out(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const waveTop = 1040 + ebb * 420;
  const wave = (yy: number, ph: number) => {
    let d = `M -20 ${yy}`;
    for (let x = -20; x <= W + 40; x += 60) d += ` L ${x} ${yy + 18 * Math.sin(x / 90 + f / 10 + ph)}`;
    return d + ` L ${W + 40} ${H} L -20 ${H} Z`;
  };
  const heroY = FLOOR - 130;
  return (
    <AbsoluteFill style={{backgroundColor: MINT}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {circleFill(f, 540, 760, C.offWhite, 10)}
        {f >= 6 && (
          <>
            <clipPath id="sky35">
              <rect x={0} y={0} width={W} height={FLOOR} />
            </clipPath>
            <g clipPath="url(#sky35)">
              <circle cx={540} cy={sunY} r={300} fill={C.yellowShade} opacity={0.35} />
              <Character shape="circle" w={420} h={420} color={C.yellow} shade={C.yellowShade} x={540} y={sunY} noFace />
            </g>
            <rect x={-20} y={FLOOR} width={W + 40} height={H} fill="#F1E3C6" />
            <path d={wave(waveTop + 40, 1)} fill={C.blueShade} />
            <path d={wave(waveTop, 0)} fill={C.lightBlue} />
            <Hero x={540} y={heroY} expression={f >= EBB ? 'calm' : 'look'} look={{x: 0, y: 0.8}} blink={blinkAt(f, 80, 30)} squash={breathe(f, fps) * pulse(f, fps, NOT, 0.1)} />
            {f >= NOT && <ArcText text="不是人生的退潮" cx={540} cy={sunY} r={275} start={NOT} fontSize={66} color={C.ink} spacingDeg={15} />}
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- I · S11: calm close, lots of space ----------
const SceneI: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const LAST = at(I, 'S11', 2.13);
  const heroY = 920;
  const glow = pop(f, 4, fps, 14, 80);
  return (
    <AbsoluteFill style={{backgroundColor: C.offWhite}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <circle cx={540} cy={heroY} r={300 * glow + 10 * Math.sin(f / 14)} fill={C.yellow} opacity={0.35} />
        <circle cx={540} cy={heroY} r={200 * glow} fill={C.yellow} opacity={0.4} />
        <Hero x={540} y={heroY} w={300} h={280} expression={f >= LAST ? 'happy' : 'calm'} look={{x: 0, y: -0.2}} blink={blinkAt(f, 90, 10)} squash={breathe(f, fps) * pulse(f, fps, LAST, 0.12)} />
        {f >= LAST && <ArcText text="别放弃自己" cx={540} cy={heroY} r={300} start={LAST} fontSize={84} color={C.blue} spacingDeg={16} />}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- subtitles (one chunk at a time; times = pauses in the narration) ----------
const SUBS: Record<string, [number, string][]> = {
  S01: [[0, '人到35岁，'], [1.5, '失业后最可怕的是什么？']],
  S02: [[0, '不是没有收入，'], [1.3, '而是你渐渐失去了'], [2.65, '对生活的掌控感']],
  S03: [[0, '每天睡到中午，醒来就刷手机'], [2.5, '招聘软件打开又关掉'], [4.0, '朋友圈也不敢发']],
  S04: [[0, '明明一天什么都没做，'], [1.75, '却觉得特别累']],
  S05: [[0, '以前那个雷厉风行、'], [1.55, '对未来充满期待的自己，'], [3.25, '好像消失了']],
  S06: [[0, '长期的挫败和不确定，'], [2.05, '正在一点点消耗你的心力'], [4.4, '太久没有正向反馈，'], [6.15, '连努力本身，都需要很大的勇气']],
  S07: [[0, '所以，别急着翻盘，'], [2.0, '也别逼自己逆袭']],
  S08: [[0, '明天早点起床，'], [1.45, '洗个澡，出门走一走，'], [3.2, '认真完成一件小事']],
  S09: [[0, '心力不是等恢复了才行动，'], [2.15, '而是在一次次小小的行动中，'], [3.9, '慢慢恢复']],
  S10: [[0, '35岁，不过是人生的上半场'], [2.7, '行业的退潮，'], [3.8, '不代表你人生的退潮']],
  S11: [[0, '你只是暂时失去了工作，'], [2.05, '别因此，放弃了自己']],
};
const subChunks = tl.segments.flatMap((s, si) => {
  const next = tl.segments[si + 1];
  const segEnd = next ? LEAD_IN_S + next.start_s : LEAD_IN_S + tl.total_s + 1.5;
  return (SUBS[s.id] ?? []).map(([t, text], i, arr) => ({
    from: sec(LEAD_IN_S + s.start_s + t),
    to: i < arr.length - 1 ? sec(LEAD_IN_S + s.start_s + arr[i + 1][0]) : sec(segEnd),
    text,
  }));
});

const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = subChunks.find((x) => f >= x.from && f < x.to);
  if (!c) return null;
  const k = spring({frame: f - c.from, fps, config: {damping: 16, stiffness: 240}});
  const dark = [B, D].some((s) => f >= s.from && f < s.from + s.durationInFrames);
  const color = dark ? '#FFFFFF' : C.ink;
  return (
    <div style={{position: 'absolute', top: SUB_TOP, left: 60, width: W - 120, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1.3, color, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 16}px)`}}>
      {c.text}
    </div>
  );
};

// ---------- composition ----------
export const Ep35NotGivingUp: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: C.offWhite}}>
    <Sequence from={A.from} durationInFrames={A.durationInFrames}><SceneA /></Sequence>
    <Sequence from={B.from} durationInFrames={B.durationInFrames}><SceneB /></Sequence>
    <Sequence from={Cw.from} durationInFrames={Cw.durationInFrames}><SceneC /></Sequence>
    <Sequence from={D.from} durationInFrames={D.durationInFrames}><SceneD /></Sequence>
    <Sequence from={E.from} durationInFrames={E.durationInFrames}><SceneE /></Sequence>
    <Sequence from={F.from} durationInFrames={F.durationInFrames}><SceneF /></Sequence>
    <Sequence from={G.from} durationInFrames={G.durationInFrames}><SceneG /></Sequence>
    <Sequence from={Hs.from} durationInFrames={Hs.durationInFrames}><SceneH /></Sequence>
    <Sequence from={I.from} durationInFrames={I.durationInFrames}><SceneI /></Sequence>
    <TopBanner
      tag="35岁 · 失业之后"
      phases={[
        {from: 0, main: '35岁失业后', sub: '最可怕的不是没钱'},
        {from: E.from, main: '别急着翻盘', sub: '先认真做好一件小事'},
        {from: Hs.from, main: '行业的退潮', sub: '不是你人生的退潮'},
      ]}
    />
    <Subtitles />
    <VoiceTrack tl={tl} fps={FPS} />
  </AbsoluteFill>
);

