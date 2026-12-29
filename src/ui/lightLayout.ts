import type { Point } from './tableLayout';

/** The picture behind the results. It grows with the screen from its bottom left corner. */
export const PICTURE = { width: 800, height: 346 } as const;

/** The disco ball inside the picture. The hand is placed so that its ball is exactly here. */
export const BALL = { x: 109, y: 206, radius: 80 } as const;

export const LAMPS: readonly Point[] = [
  { x: 252, y: 0 },
  { x: 34, y: 0 },
];

/** The cone of light from a lamp to the two sides of the ball, as the points of a triangle. */
export function cone(lamp: Point): readonly [Point, Point, Point] {
  const dx = BALL.x - lamp.x;
  const dy = BALL.y - lamp.y;
  const distance = Math.hypot(dx, dy);
  const side = { x: (-dy / distance) * BALL.radius, y: (dx / distance) * BALL.radius };
  return [lamp, { x: BALL.x + side.x, y: BALL.y + side.y }, { x: BALL.x - side.x, y: BALL.y - side.y }];
}

export interface Spot extends Point {
  readonly size: number;
  readonly turn: number;
  readonly color: string;
}

const COLORS = ['#fffbe6', '#cfe0f0', '#fffbe6', '#f3d27a'];
const GOLDEN_ANGLE = 2.4;

/** Spots of light all around the ball, compared with its middle. Together they turn around it. */
export const SPOTS: readonly Spot[] = Array.from({ length: 70 }, (_, i) => {
  const reach = 90 * Math.sqrt(1 + i);
  return {
    x: reach * Math.cos(i * GOLDEN_ANGLE),
    y: reach * Math.sin(i * GOLDEN_ANGLE),
    size: 8 + ((i * 5) % 7),
    turn: (i * 47) % 90,
    color: COLORS[i % COLORS.length]!,
  };
});
