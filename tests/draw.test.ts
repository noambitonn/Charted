import { describe, expect, test } from 'vitest';
import { chooseDecade, DECADE_WEIGHTS, decadeOf, drawOrder, shuffle } from '../src/game/draw';
import { seededRandom, song, songs } from './helpers';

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

test('the weights add up to 100 percent', () => {
  expect([...DECADE_WEIGHTS.values()].reduce((a, b) => a + b)).toBe(100);
});

test('older songs belong to the 1960s and newer ones to the 2020s', () => {
  expect([1955, 1960, 1969, 1970, 2019, 2020, 2031].map(decadeOf)).toEqual([1960, 1960, 1960, 1970, 2010, 2020, 2020]);
});

describe('chooseDecade', () => {
  const all = [...DECADE_WEIGHTS.keys()];

  test.each([
    [0, 1960],
    [0.174, 1960],
    [0.176, 1970],
    [0.36, 1980],
    [0.69, 1990],
    [0.71, 2000],
    [0.89, 2010],
    [0.999, 2020],
  ])('the random number %d chooses the %ds', (number, decade) => {
    expect(chooseDecade(all, () => number)).toBe(decade);
  });

  test('the weight of an empty decade is shared between the others by their weights', () => {
    // 17.5 for the 1990s and 10 for the 2000s, so the 1990s get 17.5 / 27.5 = 63.6%.
    expect(chooseDecade([1990, 2000], () => 0.63)).toBe(1990);
    expect(chooseDecade([1990, 2000], () => 0.64)).toBe(2000);
  });
});

describe('drawOrder', () => {
  test('holds every song exactly once', () => {
    const all = songs(120);
    const order = drawOrder(all, seededRandom(1));
    expect(order).toHaveLength(120);
    expect(new Set(order)).toEqual(new Set(all));
  });

  test('takes recent songs only after the other songs of their decade', () => {
    const all = Array.from({ length: 40 }, (_, i) => song(i, i % 2 ? 1985 : 2005));
    const recent = new Set(all.slice(0, 20).map((s) => s.deezerTrackId));
    const order = drawOrder(all, seededRandom(1), recent);
    expect(order).toHaveLength(40);
    for (const year of [1985, 2005]) {
      const held = order.filter((s) => s.year === year).map((s) => recent.has(s.deezerTrackId));
      expect(held).toEqual([...Array(10).fill(false), ...Array(10).fill(true)]);
    }
  });

  test('follows the weights and not the number of songs in each decade', () => {
    // 10 songs from the 1960s and 200 from the 2010s.
    const uneven = Array.from({ length: 210 }, (_, i) => song(i, i < 10 ? 1965 : 2015));
    const random = seededRandom(1);
    let old = 0;
    for (let game = 0; game < 4000; game++) {
      if (drawOrder(uneven, random)[0]!.year === 1965) old++;
    }
    expect(old / 4000).toBeCloseTo(17.5 / 27.5, 1);
  });
});
