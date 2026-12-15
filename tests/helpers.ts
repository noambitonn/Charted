import type { Song } from '../src/game/types';

export function song(id: number, year: number): Song {
  return { deezerTrackId: id, title: `Title ${id}`, artist: `Artist ${id}`, year };
}

export function songs(count: number): Song[] {
  return Array.from({ length: count }, (_, i) => song(i + 1, 1960 + (i % 60)));
}

/** Repeatable random numbers (mulberry32). */
export function seededRandom(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
