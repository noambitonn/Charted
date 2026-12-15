import { describe, expect, test } from 'vitest';
import { insertCard, isPlacementCorrect } from '../src/game/placement';
import { song } from './helpers';

const timeline = [song(1, 1970), song(2, 1985), song(3, 2000)];

describe('isPlacementCorrect', () => {
  test.each([
    ['before the first card', 0, 1960, true],
    ['before the first card, but newer', 0, 1971, false],
    ['between two cards', 1, 1980, true],
    ['between two cards, but older than both', 1, 1969, false],
    ['between two cards, but newer than both', 1, 1986, false],
    ['between the last two cards', 2, 1990, true],
    ['after the last card', 3, 2010, true],
    ['after the last card, but older', 3, 1999, false],
    ['same year as the next card', 0, 1970, true],
    ['same year as the previous card', 1, 1970, true],
    ['same year as the card after the slot', 1, 1985, true],
    ['same year as the last card', 3, 2000, true],
  ])('%s', (_name, slot, year, expected) => {
    expect(isPlacementCorrect(timeline, slot, year)).toBe(expected);
  });

  test('accepts every slot between cards of the same year', () => {
    const sameYear = [song(1, 1990), song(2, 1990)];
    expect([0, 1, 2].map((slot) => isPlacementCorrect(sameYear, slot, 1990))).toEqual([true, true, true]);
  });

  test.each([-1, 4, 1.5])('rejects slot %s, which does not exist', (slot) => {
    expect(() => isPlacementCorrect(timeline, slot, 1980)).toThrow(RangeError);
  });
});

test('insertCard adds the card at the slot and leaves the original unchanged', () => {
  const card = song(4, 1980);
  expect(insertCard(timeline, 1, card).map((c) => c.year)).toEqual([1970, 1980, 1985, 2000]);
  expect(timeline).toHaveLength(3);
});
