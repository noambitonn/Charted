import { describe, expect, test } from 'vitest';
import { chooseSlot, createGame, lockCard, markSongStarted, nextTurn } from '../src/game/game';
import { clearGame, loadGame, saveGame, type GameStorage, type SavedGame } from '../src/game/savedGame';
import type { PlacingState, RevealState } from '../src/game/types';
import { seededRandom, songs } from './helpers';

function memory(): GameStorage {
  const items = new Map<string, string>();
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
  };
}

const settings = { names: ['Ann', 'Ben'], target: 5 };
const start = createGame(settings.names, settings.target, songs(40), seededRandom(1));
const heard = chooseSlot(markSongStarted(start, start.song), 0) as PlacingState;
const reveal = lockCard(heard) as RevealState;

describe('the saved game', () => {
  test.each<[string, SavedGame]>([
    ['before the first turn', { game: start, settings, turnChange: { from: null } }],
    ['in the middle of a turn', { game: heard, settings, turnChange: null }],
    ['when the song is shown', { game: reveal, settings, turnChange: null }],
    ['between two turns', { game: nextTurn(reveal), settings, turnChange: { from: 0 } }],
    ['at the end', { game: { phase: 'finished', players: start.players, target: 5, winners: [start.players[0]!] }, settings, turnChange: null }],
  ])('continues from the same point %s', (_, saved) => {
    const storage = memory();
    saveGame(() => storage, saved);
    expect(loadGame(() => storage)).toEqual(saved);
  });

  test('is gone after it is cleared', () => {
    const storage = memory();
    saveGame(() => storage, { game: heard, settings, turnChange: null });
    clearGame(() => storage);
    expect(loadGame(() => storage)).toBeNull();
  });

  test.each(['', 'not json', 'null', '{}', '{"version":0}', '{"version":1,"game":{"phase":"placing"}}'])(
    'is ignored when it cannot be read: %s',
    (text) => {
      const storage = memory();
      storage.setItem('charted-game', text);
      expect(loadGame(() => storage)).toBeNull();
    },
  );

  test('a browser without storage does not stop the game', () => {
    const refused = () => {
      throw new Error('SecurityError');
    };
    expect(() => saveGame(refused, { game: heard, settings, turnChange: null })).not.toThrow();
    expect(() => clearGame(refused)).not.toThrow();
    expect(loadGame(refused)).toBeNull();
  });
});
