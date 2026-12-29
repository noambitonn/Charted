import { expect, test } from 'vitest';
import { BALL, cone, LAMPS, SPOTS } from '../src/ui/lightLayout';

test('each cone of light starts at its lamp and is as wide as the ball', () => {
  for (const lamp of LAMPS) {
    const [top, a, b] = cone(lamp);
    expect(top).toEqual(lamp);
    for (const side of [a, b]) {
      expect(Math.hypot(side.x - BALL.x, side.y - BALL.y)).toBeCloseTo(BALL.radius);
    }
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(2 * BALL.radius);
  }
});

test('the spots of light start outside the ball', () => {
  for (const { x, y } of SPOTS) expect(Math.hypot(x, y)).toBeGreaterThan(BALL.radius);
});
