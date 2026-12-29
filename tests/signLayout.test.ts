import { expect, test } from 'vitest';
import { bulbDelay, BULBS, SIGN, WAVES } from '../src/ui/signLayout';

test('every bulb is inside the sign, and no two are in the same place', () => {
  for (const [x, y] of BULBS) {
    expect(x).toBeGreaterThan(0);
    expect(x).toBeLessThan(SIGN.width);
    expect(y).toBeGreaterThan(0);
    expect(y).toBeLessThan(SIGN.height);
  }
  expect(new Set(BULBS.map(String)).size).toBe(BULBS.length);
});

test('bulbs next to each other light up at different times, and the wave repeats', () => {
  expect(bulbDelay(0)).toBe(0);
  expect(bulbDelay(1)).toBeCloseTo(0.4);
  expect(bulbDelay(2)).toBeCloseTo(0.8);
  expect(bulbDelay(WAVES)).toBe(0);
});
