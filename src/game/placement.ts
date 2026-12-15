import type { Song } from './types';

/**
 * Slot 0 is before the first card, slot `timeline.length` is after the last one.
 * Equal years count as correct on either side.
 */
export function isPlacementCorrect(timeline: readonly Song[], slot: number, year: number): boolean {
  if (!Number.isInteger(slot) || slot < 0 || slot > timeline.length) {
    throw new RangeError(`Slot ${slot} does not exist on a timeline of ${timeline.length} cards`);
  }
  const previous = timeline[slot - 1];
  const next = timeline[slot];
  return (!previous || previous.year <= year) && (!next || year <= next.year);
}

export function insertCard(timeline: readonly Song[], slot: number, card: Song): Song[] {
  return [...timeline.slice(0, slot), card, ...timeline.slice(slot)];
}
