import React from 'react';

/** Hand-built 13×13-ish dot alphabets for key glyphs */
const DOTS: Record<string, [number, number][]> = {
  sun: [[6, 0], [5, 1], [7, 1], [4, 3], [8, 3], [4, 4], [8, 4], [4, 5], [7, 5], [6, 6], [5, 6], [7, 6], [6, 7], [5, 8], [6, 8], [7, 8], [5, 9], [6, 9], [7, 9], [4, 11], [8, 11], [1, 6], [2, 6], [9, 6], [10, 6], [10, 7], [1, 7], [3, 5], [9, 5], [3, 6], [9, 6]],
  cloud: [[3, 5], [4, 4], [5, 3], [6, 3], [7, 4], [8, 5], [2, 6], [9, 6], [2, 7], [9, 7], [3, 8], [8, 8], [4, 9], [5, 9], [6, 9], [7, 9]],
  bolt: [[6, 0], [6, 1], [5, 2], [5, 3], [4, 4], [4, 5], [5, 6], [6, 6], [6, 7], [5, 8], [5, 9], [4, 10]],
  heart: [[2, 2], [3, 1], [4, 1], [5, 2], [6, 2], [7, 1], [8, 1], [9, 2], [9, 3], [8, 4], [7, 5], [6, 6], [5, 7], [4, 6], [3, 5], [2, 4], [1, 3]],
  bell: [[4, 1], [3, 3], [3, 4], [3, 5], [3, 6], [2, 7], [6, 7], [6, 8], [4, 9], [5, 9], [5, 0], [4, 0]],
  music: [[4, 3], [6, 2], [5, 4], [7, 3], [4, 5], [6, 4], [4, 6], [4, 7], [3, 8], [4, 8], [6, 6], [6, 7], [7, 8], [8, 7]],
  phone: [[3, 1], [4, 1], [2, 2], [5, 2], [2, 4], [2, 5], [2, 6], [3, 7], [2, 8], [2, 9], [4, 10], [5, 10], [3, 4]],
  wifi: [[1, 4], [2, 4], [3, 4], [4, 5], [5, 5], [6, 4], [6, 3], [5, 2], [4, 1], [3, 1], [2, 2], [1, 3]],
  moon: [[5, 0], [4, 1], [3, 3], [3, 4], [3, 5], [4, 6], [5, 7], [6, 6], [6, 5], [5, 4], [7, 3], [6, 2]],
  wind: [[1, 3], [2, 3], [3, 3], [4, 2], [4, 1], [5, 1], [6, 1], [1, 6], [2, 6], [3, 6], [4, 6], [5, 5], [5, 4], [6, 3], [1, 8], [2, 8], [3, 7]],
  battery: [[1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [1, 4], [6, 4], [1, 6], [6, 6], [1, 8], [6, 8], [2, 8], [3, 8], [4, 8], [5, 8], [7, 3], [7, 7], [3, 3], [4, 4], [3, 5]],
  thermometer: [[4, 0], [3, 1], [3, 2], [3, 3], [3, 4], [3, 5], [4, 6], [2, 7], [2, 8], [3, 9], [5, 9], [6, 8], [6, 7], [5, 6], [5, 5], [5, 3], [5, 2], [5, 1]],
  footprints: [[3, 1], [2, 2], [3, 3], [6, 1], [5, 2], [6, 3], [3, 6], [2, 7], [3, 8], [6, 6], [5, 7], [6, 8]],
  calendar: [[1, 2], [7, 2], [1, 3], [7, 3], [1, 4], [7, 4], [2, 7], [6, 7], [7, 4], [1, 7], [3, 0], [5, 0], [4, 4], [5, 4], [4, 5], [5, 5]],
  clock: [[4, 0], [3, 1], [2, 2], [2, 3], [3, 4], [5, 4], [6, 3], [6, 2], [5, 1], [4, 2], [3, 5], [4, 5], [5, 5]],
};

function dotView(dots: [number, number][], c: number, g: number) {
  const mx = Math.max(...dots.map((d) => d[0])), my = Math.max(...dots.map((d) => d[1]));
  return { w: (mx + 1) * (c + g), h: (my + 1) * (c + g) };
}

export function DotIcon({
  name,
  cell = 3,
  gap = 1,
  r = 1.7,
  accentDot,
  accentSpeed = 'spin 3.4s linear infinite',
  className,
  style,
}: {
  name: 'sun' | 'cloud' | 'bolt' | 'heart' | 'bell' | 'music' | 'phone' | 'wifi' | 'moon' | 'wind' | 'battery' | 'thermometer' | 'footprints' | 'calendar' | 'clock';
  cell?: number;
  gap?: number;
  r?: number;
  accentDot?: [number, number];
  accentSpeed?: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const dots = DOTS[name] || DOTS.sun;
  const view = dotView(dots, cell, gap);
  return (
    <svg viewBox={`0 0 ${view.w} ${view.h}`} className={className} style={style} aria-hidden>
      {dots.map(([x, y], i) => (
        <circle
          key={i}
          cx={x * (cell + gap) + (cell + gap) / 2}
          cy={y * (cell + gap) + (cell + gap) / 2}
          r={r}
          fill={accentDot && x === accentDot[0] && y === accentDot[1] ? 'var(--accent)' : 'currentColor'}
          style={accentDot && x === accentDot[0] && y === accentDot[1] ? { animation: accentSpeed } : undefined}
        />
      ))}
    </svg>
  );
}
