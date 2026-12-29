import { expect, test } from 'vitest';
import { frameIn } from '../src/ui/frame';

test.each([
  [667, 330],
  [844, 390],
  [932, 430],
  [1440, 800],
  [2560, 1300],
])('on a %i by %i screen the frame is wide and fits', (width, height) => {
  const frame = frameIn(width, height);
  expect(frame.width * frame.scale).toBeLessThanOrEqual(width + 0.01);
  expect(frame.height * frame.scale).toBeLessThanOrEqual(height + 0.01);
  expect(frame.width / frame.height).toBeGreaterThan(1.9);
  expect(frame.width / frame.height).toBeLessThan(2.4);
});

test('a small phone keeps buttons at full size, and a computer enlarges the same design', () => {
  expect(frameIn(667, 330)).toEqual({ width: 667, height: 330, scale: 1 });
  expect(frameIn(1688, 1000)).toEqual({ width: 844, height: 390, scale: 2 });
});

test('an upright phone keeps room for the hint to turn it', () => {
  const frame = frameIn(390, 660);
  expect(frame.width).toBe(390);
  expect(frame.height).toBeLessThanOrEqual(612);
});
