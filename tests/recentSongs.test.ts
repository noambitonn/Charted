import { expect, test } from 'vitest';
import { createGame, skipSong } from '../src/game/game';
import { KEPT_GAMES, recentSongs, rememberNewGame, rememberSongs } from '../src/game/recentSongs';
import type { GameStorage } from '../src/game/savedGame';
import type { PlacingState } from '../src/game/types';
import { seededRandom, songs } from './helpers';

function memory(): GameStorage {
  const items = new Map<string, string>();
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
  };
}

const all = songs(200);
const random = seededRandom(1);

/** Starts a game that remembers its songs, and draws a few more. Returns the IDs of its songs. */
function play(storage: GameStorage): number[] {
  let state = createGame(['Ann', 'Ben'], 5, all, random, recentSongs(() => storage));
  rememberNewGame(() => storage);
  rememberSongs(() => storage, state, all);
  const played = [...state.players.flatMap((player) => player.timeline), state.song];
  for (let i = 0; i < 5; i++) {
    state = skipSong(state) as PlacingState;
    rememberSongs(() => storage, state, all);
    played.push(state.song);
  }
  return played.map((song) => song.deezerTrackId);
}

test('the songs of the last games are remembered, and older games are forgotten', () => {
  const storage = memory();
  const games = Array.from({ length: KEPT_GAMES + 1 }, () => play(storage));
  expect(recentSongs(() => storage)).toEqual(new Set(games.slice(1).flat()));
});

test('a song does not come back in the next games', () => {
  const storage = memory();
  const games = Array.from({ length: KEPT_GAMES + 1 }, () => play(storage)).flat();
  expect(new Set(games).size).toBe(games.length);
});

test('without storage, or when it cannot be read, no song is held back', () => {
  const refused = () => {
    throw new Error('SecurityError');
  };
  expect(() => rememberNewGame(refused)).not.toThrow();
  expect(recentSongs(refused).size).toBe(0);
  const storage = memory();
  storage.setItem('charted-recent-songs', 'not json');
  expect(recentSongs(() => storage).size).toBe(0);
});
