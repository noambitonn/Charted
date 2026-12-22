import type { Song } from '../game/types';

/**
 * TEMPORARY: made-up songs so the screens can be played before the real,
 * hand-checked list (`data/songs.json`) is approved. There is no audio for them.
 * Remove this file when `data/songs.json` is added.
 */
export const placeholderSongs: readonly Song[] = Array.from({ length: 130 }, (_, i) => ({
  deezerTrackId: i + 1,
  title: `Placeholder song ${i + 1}`,
  artist: `Placeholder artist ${(i % 26) + 1}`,
  year: 1960 + ((i * 7) % 66),
}));
