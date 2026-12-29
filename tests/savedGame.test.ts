import { describe, expect, test } from 'vitest';
import { chooseSlot, createGame, lockCard, markSongStarted, nextTurn } from '../src/game/game';
import { KEPT_MS, loadGame, saveGame, type GameStorage, type SavedGame } from '../src/game/savedGame';
import type { FinishedState, PlacingState, RevealState } from '../src/game/types';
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
    ['between two turns', { game: nextTurn(reveal) as PlacingState, settings, turnChange: { from: 0 } }],
  ])('continues from the same point %s', (_, saved) => {
    const storage = memory();
    saveGame(() => storage, saved);
    expect(loadGame(() => storage)).toEqual(saved);
  });

  test('is offered after a break, but deleted when it is too old', () => {
    const storage = memory();
    const saved = { game: heard, settings, turnChange: null };
    saveGame(() => storage, saved, 1000);
    expect(loadGame(() => storage, 1000 + KEPT_MS - 1)).toEqual(saved);
    expect(loadGame(() => storage, 1000 + KEPT_MS)).toBeNull();
    expect(storage.getItem('charted-game')).toBeNull();
  });

  test('is not offered once the game has a winner', () => {
    const storage = memory();
    const finished: FinishedState = { phase: 'finished', players: start.players, target: 5, winners: [start.players[0]!] };
    saveGame(() => storage, { game: heard, settings, turnChange: null });
    saveGame(() => storage, { game: finished, settings, turnChange: null });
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
    expect(loadGame(refused)).toBeNull();
  });
});
