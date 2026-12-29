import type { Point } from './tableLayout';

/** The size of the cassette drawing. */
export const DRAWING = { width: 150, height: 100 } as const;

export interface Half {
  readonly x: number;
  readonly y: number;
  readonly turn: number;
}

export interface Break {
  readonly left: Half;
  readonly right: Half;
  /** The two thin strands of tape that stay attached to both halves, as SVG paths. */
  readonly strands: readonly [loop: string, taut: string];
}

/** Where each half ends up, compared with where it was in the whole cassette. */
const LEFT_END: Half = { x: -22, y: 6, turn: -11 };
const RIGHT_END: Half = { x: 22, y: 9, turn: 11 };

/** Where the strands leave the two reels of the whole cassette. */
const LOOP = { left: { x: 56, y: 66 }, right: { x: 94, y: 66 } };
const TAUT = { left: { x: 56, y: 58 }, right: { x: 94, y: 58 } };

const partOf = (end: Half, progress: number): Half => ({
  x: end.x * progress,
  y: end.y * progress,
  turn: end.turn * progress,
});

/** The place of a point of the whole cassette after its half moved. A half turns around the middle of the cassette. */
export function movePoint(point: Point, half: Half): Point {
  const angle = (half.turn * Math.PI) / 180;
  const dx = point.x - DRAWING.width / 2;
  const dy = point.y - DRAWING.height / 2;
  return {
    x: DRAWING.width / 2 + dx * Math.cos(angle) - dy * Math.sin(angle) + half.x,
    y: DRAWING.height / 2 + dx * Math.sin(angle) + dy * Math.cos(angle) + half.y,
  };
}

const write = (...points: Point[]) => points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

/** The broken cassette at a moment of the break: 0 is still whole, and 1 is the end. */
export function breakAt(progress: number): Break {
  const left = partOf(LEFT_END, progress);
  const right = partOf(RIGHT_END, progress);

  const a = movePoint(LOOP.left, left);
  const b = movePoint(LOOP.right, right);
  const low = Math.max(a.y, b.y) + 46 * progress;
  // Each side pulls the curve past the other one, and that makes the loop.
  const cross = 48 * progress;
  const loop = `M${write(a)} C${write({ x: b.x + cross, y: low }, { x: a.x - cross, y: low }, b)}`;

  const c = movePoint(TAUT.left, left);
  const d = movePoint(TAUT.right, right);
  const taut = `M${write(c)} Q${write({ x: (c.x + d.x) / 2, y: (c.y + d.y) / 2 + 7 * progress }, d)}`;

  return { left, right, strands: [loop, taut] };
}
