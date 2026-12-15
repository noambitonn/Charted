import { expect, test } from 'vitest';
import { shuffle } from '../src/game/draw';
import { seededRandom, songs } from './helpers';

test('shuffle keeps every song exactly once and leaves the original unchanged', () => {
  const original = songs(120);
  const copy = [...original];
  const shuffled = shuffle(original, seededRandom(1));
  expect(shuffled).not.toEqual(original);
  expect(new Set(shuffled)).toEqual(new Set(original));
  expect(shuffled).toHaveLength(120);
  expect(original).toEqual(copy);
});

test('shuffle depends only on the random source', () => {
  const run = (seed: number) => shuffle(songs(120), seededRandom(seed));
  expect(run(1)).toEqual(run(1));
  expect(run(1)).not.toEqual(run(2));
});
