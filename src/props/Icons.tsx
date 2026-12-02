import React from 'react';
import {C} from '../theme';

/** Headphones icon (listen-only sections). */
export const Headphones: React.FC<{x: number; y: number; size: number; color?: string}> = ({x, y, size, color = C.ink}) => {
  const s = size;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M ${-s * 0.4} ${s * 0.1} A ${s * 0.4} ${s * 0.42} 0 0 1 ${s * 0.4} ${s * 0.1}`} fill="none" stroke={color} strokeWidth={s * 0.1} strokeLinecap="round" />
      <rect x={-s * 0.5} y={0} width={s * 0.24} height={s * 0.42} rx={s * 0.1} fill={color} />
      <rect x={s * 0.26} y={0} width={s * 0.24} height={s * 0.42} rx={s * 0.1} fill={color} />
    </g>
  );
};

/** Microphone icon (speaking practice). */
export const Mic: React.FC<{x: number; y: number; size: number; color?: string}> = ({x, y, size, color = C.ink}) => {
  const s = size;
  const sw = s * 0.09;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-s * 0.17} y={-s * 0.5} width={s * 0.34} height={s * 0.58} rx={s * 0.17} fill={color} />
      <path d={`M ${-s * 0.32} ${-s * 0.08} A ${s * 0.32} ${s * 0.32} 0 0 0 ${s * 0.32} ${-s * 0.08}`} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" />
      <line x1={0} y1={s * 0.25} x2={0} y2={s * 0.42} stroke={color} strokeWidth={sw} strokeLinecap="round" />
      <line x1={-s * 0.18} y1={s * 0.44} x2={s * 0.18} y2={s * 0.44} stroke={color} strokeWidth={sw} strokeLinecap="round" />
    </g>
  );
};

/** Comment bubble with three dots (viewer prompt). */
export const CommentBubble: React.FC<{x: number; y: number; size: number; color?: string; dots?: string}> = ({x, y, size, color = C.blue, dots = '#FFFFFF'}) => {
  const s = size;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M ${-s / 2} ${-s * 0.32} a ${s * 0.18} ${s * 0.18} 0 0 1 ${s * 0.18} ${-s * 0.18} h ${s * 0.64} a ${s * 0.18} ${s * 0.18} 0 0 1 ${s * 0.18} ${s * 0.18} v ${s * 0.44} a ${s * 0.18} ${s * 0.18} 0 0 1 ${-s * 0.18} ${s * 0.18} h ${-s * 0.4} l ${-s * 0.22} ${s * 0.2} v ${-s * 0.2} h ${-s * 0.02} a ${s * 0.18} ${s * 0.18} 0 0 1 ${-s * 0.18} ${-s * 0.18} Z`} fill={color} />
      {[-1, 0, 1].map((i) => (
        <circle key={i} cx={i * s * 0.2} cy={-s * 0.08} r={s * 0.06} fill={dots} />
      ))}
    </g>
  );
};

/** Rounded progress bar, p = 0..1. */
export const ProgressBar: React.FC<{x: number; y: number; w: number; h: number; p: number; color?: string; track?: string}> = ({x, y, w, h, p, color = C.blue, track = C.lightGray}) => (
  <g>
    <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={track} />
    <rect x={x - w / 2} y={y - h / 2} width={Math.max(h, w * Math.min(1, Math.max(0, p)))} height={h} rx={h / 2} fill={color} opacity={p > 0 ? 1 : 0} />
  </g>
);

/**
 * Flat battery / energy meter (prop, no face): capsule body with shade crescent, segmented fill.
 * `level` 0..1; the fill turns red below 25%. `segments` draws discrete cells.
 */
export const Battery: React.FC<{x: number; y: number; w: number; h: number; level: number; segments?: number; color?: string; low?: string; scale?: number; rotate?: number}> = ({
  x, y, w, h, level, segments = 5, color = C.green, low = C.red, scale = 1, rotate = 0,
}) => {
  const pad = h * 0.12;
  const iw = w - pad * 2;
  const ih = h - pad * 2;
  const gap = iw * 0.03;
  const cw = (iw - gap * (segments - 1)) / segments;
  const fill = level < 0.25 ? low : color;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <rect x={w / 2 - h * 0.02} y={-h * 0.18} width={h * 0.16} height={h * 0.36} rx={h * 0.06} fill={C.charcoalShade} />
      <rect x={-w / 2 + h * 0.06} y={-h / 2 + h * 0.06} width={w} height={h} rx={h * 0.24} fill={C.charcoalShade} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.24} fill={C.charcoal} />
      {Array.from({length: segments}).map((_, i) => {
        const p = Math.max(0, Math.min(1, level * segments - i));
        if (p <= 0) return null;
        return <rect key={i} x={-w / 2 + pad + i * (cw + gap)} y={-ih / 2} width={cw * p} height={ih} rx={h * 0.1} fill={fill} />;
      })}
    </g>
  );
};
