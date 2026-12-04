import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';

export type ZhChunk = {at: number; text: string; hl?: string}; // `at` = global frame

/**
 * Narration subtitles (Chinese by default; pass font + maxWidth for wrapping Latin text) on a dark pill card (readable on any background).
 * One chunk at a time; an optional keyword inside the chunk is drawn in yellow and pops.
 * Use at the top level of the composition (global frames).
 */
export const ZhSubs: React.FC<{chunks: ZhChunk[]; end: number; top: number; size?: number; font?: string; maxWidth?: number}> = ({chunks, end, top, size = 60, font = FONT, maxWidth}) => {
  const f = useCurrentFrame();
  const {fps, width: W} = useVideoConfig();
  if (f >= end) return null;
  let idx = -1;
  chunks.forEach((c, i) => {
    if (f >= c.at) idx = i;
  });
  if (idx < 0) return null;
  const c = chunks[idx];
  const k = idx === 0 && c.at === 0 ? 1 : spring({frame: f - c.at, fps, config: {damping: 14, stiffness: 260}});
  const hk = spring({frame: f - c.at - 4, fps, config: {damping: 8, stiffness: 240}});
  const out = interpolate(f, [end - 6, end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const i = c.hl ? c.text.indexOf(c.hl) : -1;
  const parts = i < 0 ? [c.text] : [c.text.slice(0, i), c.hl!, c.text.slice(i + c.hl!.length)];

  return (
    <div style={{position: 'absolute', top, left: 0, width: W, textAlign: 'center', opacity: out}}>
      <div style={{display: 'inline-block', position: 'relative', transform: `translateY(${(1 - k) * 24}px) scale(${0.92 + 0.08 * k})`, opacity: Math.min(1, k * 1.6)}}>
        <div style={{position: 'absolute', inset: 0, top: 8, left: 8, borderRadius: 36, background: C.charcoalShade}} />
        <div style={{position: 'relative', padding: '18px 40px', borderRadius: 36, background: C.charcoal, fontFamily: font, fontWeight: 900, fontSize: size, lineHeight: 1.25, color: '#FFFFFF', whiteSpace: maxWidth ? 'normal' : 'nowrap', maxWidth, boxSizing: 'border-box'}}>
          {parts.map((p, j) =>
            j === 1 ? (
              <span key={j} style={{display: 'inline-block', color: C.yellow, transform: `scale(${1 + 0.18 * Math.sin(Math.min(1, hk) * Math.PI)})`}}>{p}</span>
            ) : (
              <span key={j}>{p}</span>
            ),
          )}
        </div>
      </div>
    </div>
  );
};
