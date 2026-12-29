import { describe, expect, test } from 'vitest';
import { isValidTarget, minimumSongs, nameProblem, validateNames } from '../src/game/setup';

const names = (count: number) => Array.from({ length: count }, (_, i) => `Player ${i + 1}`);

describe('validateNames', () => {
  test.each([2, 8])('accepts %i players', (count) => {
    expect(validateNames(names(count))).toBeNull();
  });

  test.each([0, 1, 9])('rejects %i players', (count) => {
    expect(validateNames(names(count))).toMatch(/2 to 8/);
  });

  test('accepts names of 1 and 20 characters', () => {
    expect(validateNames(['A', 'B'.repeat(20)])).toBeNull();
  });

  test.each(['', '   ', 'B'.repeat(21)])('rejects the name "%s"', (name) => {
    expect(validateNames(['A', name])).toMatch(/1 to 20/);
  });

  test.each([
    ['Dana', 'Dana'],
    ['Dana', ' Dana '],
    ['Dana', 'dana'],
  ])('rejects "%s" and "%s" as duplicates', (a, b) => {
    expect(validateNames([a, b])).toMatch(/different/);
  });
});

test('nameProblem says what is wrong, so each language can explain it', () => {
  expect(nameProblem(names(1))).toBe('count');
  expect(nameProblem(['Dana', ' '])).toBe('length');
  expect(nameProblem(['Dana', 'dana'])).toBe('duplicate');
  expect(nameProblem(names(3))).toBeNull();
});

test('isValidTarget accepts whole numbers from 5 to 15', () => {
  expect([5, 10, 15].every(isValidTarget)).toBe(true);
  expect([4, 16, 7.5, NaN].some(isValidTarget)).toBe(false);
});

test('a game needs at least 15 songs per player', () => {
  expect(minimumSongs(2)).toBe(30);
  expect(minimumSongs(4)).toBe(60);
  expect(minimumSongs(8)).toBe(120);
});
