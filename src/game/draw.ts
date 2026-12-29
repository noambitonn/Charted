import type { Random, Song } from './types';

/** The chance of each decade, in percent. The first one also covers older songs, and the last one newer songs. */
export const DECADE_WEIGHTS: ReadonlyMap<number, number> = new Map([
  [1960, 17.5],
  [1970, 17.5],
  [1980, 17.5],
  [1990, 17.5],
  [2000, 10],
  [2010, 10],
  [2020, 10],
]);

const DECADES = [...DECADE_WEIGHTS.keys()];

export function decadeOf(year: number): number {
  const decade = Math.floor(year / 10) * 10;
  return Math.min(DECADES.at(-1)!, Math.max(DECADES[0]!, decade));
}

/** Fisher-Yates shuffle. Returns a new array. */
export function shuffle<T>(items: readonly T[], random: Random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/** Chooses one of the decades by weight. The weight of a decade that is not in the list moves to the others. */
export function chooseDecade(decades: readonly number[], random: Random): number {
  const total = decades.reduce((sum, decade) => sum + DECADE_WEIGHTS.get(decade)!, 0);
  let left = random() * total;
  for (const decade of decades) {
    left -= DECADE_WEIGHTS.get(decade)!;
    if (left < 0) return decade;
  }
  return decades.at(-1)!;
}

/**
 * All the songs, in the order in which a game draws them.
 * Each time a decade is chosen first, and then a random unused song from it.
 * The recent songs, given by their Deezer track IDs, wait until the other songs of their decade are used.
 */
export function drawOrder(songs: readonly Song[], random: Random, recent: ReadonlySet<number> = new Set()): Song[] {
  const shuffled = shuffle(songs, random);
  const isRecent = (song: Song) => recent.has(song.deezerTrackId);
  // Songs are taken from the end of each decade's list.
  const recentFirst = [...shuffled.filter(isRecent), ...shuffled.filter((song) => !isRecent(song))];

  const unused = new Map<number, Song[]>();
  for (const song of recentFirst) {
    const decade = decadeOf(song.year);
    unused.set(decade, [...(unused.get(decade) ?? []), song]);
  }

  const order: Song[] = [];
  while (unused.size > 0) {
    const decade = chooseDecade([...unused.keys()], random);
    const inDecade = unused.get(decade)!;
    order.push(inDecade.pop()!);
    if (inDecade.length === 0) unused.delete(decade);
  }
  return order;
}
