import React from 'react';
import {C} from '../theme';

/** One pointed petal from (0,0) up to (0,-len); shade copy behind for the pseudo-3D side. */
const Petal: React.FC<{len: number; w: number; rot: number; color: string; shade: string}> = ({len: L, w, rot, color, shade}) => {
  const d = `M 0 0 C ${w} ${-L * 0.3} ${w * 0.62} ${-L * 0.8} 0 ${-L} C ${-w * 0.62} ${-L * 0.8} ${-w} ${-L * 0.3} 0 0 Z`;
  return (
    <g transform={`rotate(${rot})`}>
      <path d={d} fill={shade} />
      <path d={d} fill={color} transform={`translate(${-w * 0.12} ${-L * 0.03}) scale(0.9)`} />
    </g>
  );
};

/**
 * Lotus flower sitting at (x, y) = base of the petals. `bloom` 0..1 opens the petals,
 * `scale` pops it in. Flat shapes, same-hue shade side, no outline.
 */
export const Lotus: React.FC<{x: number; y: number; size: number; bloom?: number; scale?: number; rotate?: number; color?: string; shade?: string; pad?: boolean}> = ({
  x, y, size: s, bloom = 1, scale = 1, rotate = 0, color = C.pink, shade = C.pinkShade, pad = true,
}) => {
  if (scale <= 0.001) return null;
  const open = 0.25 + 0.75 * bloom;
  const outer = 62 * open;
  const mid = 30 * open;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {pad && (
        <g>
          <ellipse cx={0} cy={s * 0.06} rx={s * 0.72} ry={s * 0.17} fill={C.greenShade} />
          <ellipse cx={-s * 0.04} cy={s * 0.03} rx={s * 0.68} ry={s * 0.14} fill={C.green} />
          <path d={`M 0 ${s * 0.03} L ${s * 0.5} ${-s * 0.06} L ${s * 0.56} ${s * 0.07} Z`} fill={C.greenShade} />
        </g>
      )}
      <Petal len={s * 0.5} w={s * 0.2} rot={-outer} color={color} shade={shade} />
      <Petal len={s * 0.5} w={s * 0.2} rot={outer} color={color} shade={shade} />
      <Petal len={s * 0.6} w={s * 0.22} rot={-mid} color={color} shade={shade} />
      <Petal len={s * 0.6} w={s * 0.22} rot={mid} color={color} shade={shade} />
      <Petal len={s * 0.68} w={s * 0.24} rot={0} color="#FFC4DD" shade={color} />
      <circle cx={0} cy={-s * 0.08} r={s * 0.07 * bloom} fill={C.yellow} />
    </g>
  );
};

/** Flat lily pad (top view, squashed ellipse with a notch). */
export const LilyPad: React.FC<{x: number; y: number; w: number; scale?: number}> = ({x, y, w, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx={0} cy={w * 0.04} rx={w / 2} ry={w * 0.13} fill={C.greenShade} />
    <ellipse cx={-w * 0.02} cy={0} rx={w * 0.48} ry={w * 0.115} fill={C.green} />
    <path d={`M 0 0 L ${w * 0.42} ${-w * 0.07} L ${w * 0.46} ${w * 0.05} Z`} fill={C.greenShade} />
  </g>
);

/** Grey rain cloud with falling drops (`t` = frame). */
export const RainCloud: React.FC<{x: number; y: number; size: number; t: number; color?: string; shade?: string; drop?: string; spread?: number; fall?: number}> = ({
  x, y, size: s, t, color = '#8E93A6', shade = '#6E7388', drop = C.lightBlue, spread = 0.8, fall = 1.4,
}) => {
  const body = (fill: string, dx = 0, dy = 0) => (
    <g transform={`translate(${dx} ${dy})`} fill={fill}>
      <circle cx={-s * 0.22} cy={0} r={s * 0.22} />
      <circle cx={s * 0.08} cy={-s * 0.1} r={s * 0.28} />
      <circle cx={s * 0.32} cy={s * 0.04} r={s * 0.18} />
      <rect x={-s * 0.44} y={0} width={s * 0.94} height={s * 0.2} rx={s * 0.1} />
    </g>
  );
  const drops = [-0.3, -0.1, 0.1, 0.3, 0.0, -0.2, 0.2];
  return (
    <g transform={`translate(${x} ${y})`}>
      {drops.map((dx, i) => {
        const period = 18;
        const p = (((t + i * 7) % period) + period) % period / period;
        const yy = s * 0.25 + p * s * fall;
        return <line key={i} x1={dx * s * spread * 1.6} y1={yy} x2={dx * s * spread * 1.6 - 6} y2={yy + s * 0.14} stroke={drop} strokeWidth={s * 0.045} strokeLinecap="round" opacity={1 - p * 0.6} />;
      })}
      {body(shade, s * 0.04, s * 0.05)}
      {body(color)}
    </g>
  );
};

/** Four-point twinkling star. */
export const Star: React.FC<{x: number; y: number; size: number; tw?: number; color?: string}> = ({x, y, size: s, tw = 1, color = '#FFE45C'}) => {
  const r = s * (0.6 + 0.4 * tw);
  const k = r * 0.22;
  return <path d={`M ${x} ${y - r} Q ${x + k} ${y - k} ${x + r} ${y} Q ${x + k} ${y + k} ${x} ${y + r} Q ${x - k} ${y + k} ${x - r} ${y} Q ${x - k} ${y - k} ${x} ${y - r} Z`} fill={color} />;
};

/** Falling meteor: ball with shade side plus a tapering tail pointing back along its path. */
export const Meteor: React.FC<{x: number; y: number; size: number; angle: number; color?: string; shade?: string; tail?: number}> = ({
  x, y, size: s, angle, color = C.orange, shade = C.red, tail = 1,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <path d={`M 0 ${-s * 0.42} L ${-s * 3.2 * tail} 0 L 0 ${s * 0.42} Z`} fill={C.yellow} opacity={0.85} />
    <circle cx={0} cy={0} r={s / 2} fill={shade} />
    <circle cx={-s * 0.07} cy={-s * 0.07} r={s * 0.44} fill={color} />
  </g>
);
