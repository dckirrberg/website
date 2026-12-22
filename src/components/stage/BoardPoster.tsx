import React from 'react';
import {COLORS, R, RING_ART, SEGMENTS} from './board';

const pt = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(Math.sin(a) * r).toFixed(3)} ${(-Math.cos(a) * r).toFixed(3)}`;
};

function wedge(inner: number, outer: number, i: number): string {
  const a = i * 18 - 9;
  const b = a + 18;
  return `M${pt(inner, a)}L${pt(outer, a)}A${outer} ${outer} 0 0 1 ${pt(outer, b)}L${pt(inner, b)}A${inner} ${inner} 0 0 0 ${pt(inner, a)}Z`;
}

/**
 * Standbild des Boards. Steht sofort im HTML und bleibt stehen, wenn der
 * Browser kein WebGL kann.
 */
export default function BoardPoster({className}: {className?: string}): JSX.Element {
  return (
    <svg className={className} viewBox="-3.28 -3.28 6.56 6.56" aria-hidden="true">
      <circle r={R.surround} fill="#3a0a11" />
      <circle r={R.led} fill="none" stroke="#fff" strokeWidth={0.05} />
      <image
        href={RING_ART.src}
        x={-RING_ART.half}
        y={-RING_ART.half}
        width={2 * RING_ART.half}
        height={2 * RING_ART.half}
      />
      <circle r={R.board} fill={COLORS.black} />
      {SEGMENTS.map((n, i) => {
        const dark = i % 2 === 0;
        const base = dark ? COLORS.black : COLORS.white;
        const ring = dark ? COLORS.red : COLORS.darkRed;
        return (
          <g key={n}>
            <path d={wedge(R.outerBull, R.doubleIn, i)} fill={base} />
            <path d={wedge(R.trebleIn, R.trebleOut, i)} fill={ring} />
            <path d={wedge(R.doubleIn, R.doubleOut, i)} fill={ring} />
          </g>
        );
      })}
      <circle r={R.outerBull} fill={COLORS.darkRed} />
      <circle r={R.bull} fill={COLORS.red} />
    </svg>
  );
}
