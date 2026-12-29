import { describe, expect, test } from 'vitest';
import { breakAt, movePoint } from '../src/ui/breakLayout';

/** The numbers of an SVG path, two for each point. */
const points = (path: string) => {
  const numbers = path.match(/-?[\d.]+/g)!.map(Number);
  return Array.from({ length: numbers.length / 2 }, (_, i) => ({ x: numbers[2 * i]!, y: numbers[2 * i + 1]! }));
};

describe('breakAt', () => {
  test('starts as a whole cassette', () => {
    const { left, right } = breakAt(0);
    for (const half of [left, right]) {
      expect(Math.abs(half.x) + Math.abs(half.y) + Math.abs(half.turn)).toBe(0);
    }
  });

  test.each([0, 0.3, 0.7, 1])('at %d both strands are still attached to the two halves', (progress) => {
    const { left, right, strands } = breakAt(progress);
    strands.forEach((strand, i) => {
      const y = [66, 58][i]!;
      const path = points(strand);
      for (const [end, expected] of [
        [path[0]!, movePoint({ x: 56, y }, left)],
        [path.at(-1)!, movePoint({ x: 94, y }, right)],
      ] as const) {
        expect(end.x).toBeCloseTo(expected.x, 0);
        expect(end.y).toBeCloseTo(expected.y, 0);
      }
    });
  });

  test('one strand sags into a loop, and the other stays almost straight', () => {
    const { strands } = breakAt(1);
    const [start, first, second, end] = points(strands[0]);
    // The curve crosses itself when its two pulling points are on opposite sides.
    expect(first!.x).toBeGreaterThan(end!.x);
    expect(second!.x).toBeLessThan(start!.x);
    expect(first!.y - Math.max(start!.y, end!.y)).toBeGreaterThan(40);
    const [c, middle, d] = points(strands[1]);
    expect(middle!.y - (c!.y + d!.y) / 2).toBeLessThan(10);
  });
});
