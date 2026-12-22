/**
 * Maße und Wertung eines Steeldart-Boards. 1 Einheit = 100 mm,
 * Ursprung = Mitte des Bulls. Wird von der 3D-Szene und vom SVG-Standbild genutzt.
 */
export const SEGMENTS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];

export const R = {
  bull: 0.0635,
  outerBull: 0.159,
  trebleIn: 0.99,
  trebleOut: 1.07,
  doubleIn: 1.62,
  doubleOut: 1.7,
  board: 2.255,
  surround: 3.04,
  led: 3.15,
};

export const COLORS = {
  black: '#0c0b0b',
  white: '#f3f0ec',
  red: '#c01c2b',
  darkRed: '#560c16',
};

/**
 * Schriftzug, Darts und Krüge aus dem Ring des Vereinslogos, umgerechnet auf
 * den Auffangring. Die Datei zeigt den Bereich -RING_ART.half bis +RING_ART.half.
 */
export const RING_ART = {src: '/img/home/ring.svg', half: 3.1};

export type Hit = {
  x: number;
  y: number;
  score: number;
  /** Kurzform wie auf der Anzeigetafel: T20, D16, 25, Bull */
  label: string;
  /** Feld für das Aufleuchten */
  field: {inner: number; outer: number; index: number | null};
};

export type Point = {x: number; y: number};

/** Welches Feld liegt unter dem Punkt? */
export function scoreAt({x, y}: Point): Hit {
  const r = Math.hypot(x, y);
  const deg = ((Math.atan2(x, y) * 180) / Math.PI + 360 + 9) % 360;
  const index = Math.floor(deg / 18);
  const n = SEGMENTS[index];
  const hit = (score: number, label: string, inner: number, outer: number, idx: number | null = index): Hit => ({
    x,
    y,
    score,
    label,
    field: {inner, outer, index: idx},
  });
  if (r <= R.bull) return hit(50, 'Bull', 0, R.bull, null);
  if (r <= R.outerBull) return hit(25, '25', R.bull, R.outerBull, null);
  if (r <= R.trebleIn) return hit(n, `${n}`, R.outerBull, R.trebleIn);
  if (r <= R.trebleOut) return hit(3 * n, `T${n}`, R.trebleIn, R.trebleOut);
  if (r <= R.doubleIn) return hit(n, `${n}`, R.trebleOut, R.doubleIn);
  if (r <= R.doubleOut) return hit(2 * n, `D${n}`, R.doubleIn, R.doubleOut);
  return hit(0, '0', 0, 0, null);
}

/** Punkt in der Mitte eines Segments mit Abstand r vom Bull */
export function pointOn(segment: number, r: number): Point {
  const a = (SEGMENTS.indexOf(segment) * 18 * Math.PI) / 180;
  return {x: Math.sin(a) * r, y: Math.cos(a) * r};
}

/** Normalverteilte Streuung – niemand trifft immer */
export function scatter(p: Point, sigma: number): Point {
  const u = Math.sqrt(-2 * Math.log(1 - Math.random())) * sigma;
  const v = 2 * Math.PI * Math.random();
  return {x: p.x + u * Math.cos(v), y: p.y + u * Math.sin(v)};
}
