import { describe, expect, test } from 'vitest';
import { createGame, nextTurn, placeSong, skipSong } from '../src/game/game';
import type { GameState, PlacingState, Player, RevealState, Song } from '../src/game/types';
import { seededRandom, song, songs } from './helpers';

const trio = ['Ann', 'Ben', 'Cat'];

function player(name: string, ...years: number[]): Player {
  return { name, timeline: years.map((year, i) => song(1000 + i, year)) };
}

function placing(overrides: Partial<PlacingState> = {}): PlacingState {
  return {
    phase: 'placing',
    players: [player('Ann', 1980), player('Ben', 1990)],
    target: 5,
    currentPlayerIndex: 0,
    deck: songs(10),
    song: song(500, 1985),
    ...overrides,
  };
}

function expectPhase<P extends GameState['phase']>(state: GameState, phase: P) {
  if (state.phase !== phase) throw new Error(`expected ${phase}, got ${state.phase}`);
  return state as Extract<GameState, { phase: P }>;
}

describe('createGame', () => {
  test('gives each player one starting card and the first player a song', () => {
    const game = createGame([' Ann ', 'Ben', 'Cat'], 10, songs(45), seededRandom(1));
    expect(game.phase).toBe('placing');
    expect(game.players.map((p) => p.name)).toEqual(trio);
    expect(game.players.map((p) => p.timeline.length)).toEqual([1, 1, 1]);
    expect(game.currentPlayerIndex).toBe(0);
    expect(game.deck).toHaveLength(41);
  });

  test('rejects invalid names, an invalid target and too few songs', () => {
    expect(() => createGame(['Ann'], 10, songs(20), Math.random)).toThrow(/2 to 8/);
    expect(() => createGame(trio, 4, songs(20), Math.random)).toThrow(/5 to 15/);
    expect(() => createGame(trio, 10, songs(3), Math.random)).toThrow(/songs/);
  });

  test('refuses a song pool with fewer than 15 songs per player, and says what is missing', () => {
    expect(() => createGame(trio, 10, songs(44), Math.random)).toThrow(
      'This song pool has 44 songs. A game for 3 players needs at least 45. Choose fewer players or a bigger pool.',
    );
  });

  test('starts with exactly 15 songs per player', () => {
    expect(createGame(trio, 10, songs(45), seededRandom(1)).phase).toBe('placing');
  });
});

describe('placeSong', () => {
  test('a correct placement adds the card in order', () => {
    const result = placeSong(placing(), 1);
    expect(result.phase).toBe('reveal');
    expect(result.correct).toBe(true);
    expect(result.players[0]!.timeline.map((c) => c.year)).toEqual([1980, 1985]);
    expect(result.players[1]!.timeline).toHaveLength(1);
  });

  test('a wrong placement discards the card', () => {
    const before = placing();
    const result = placeSong(before, 0);
    expect(result.correct).toBe(false);
    expect(result.players).toEqual(before.players);
    expect(result.deck).not.toContain(before.song);
  });
});

describe('nextTurn', () => {
  test('passes to each player in order and back to the first', () => {
    let state: GameState = createGame(trio, 15, songs(45), seededRandom(1));
    const order: number[] = [];
    for (let i = 0; i < 4; i++) {
      const turn = expectPhase(state, 'placing');
      order.push(turn.currentPlayerIndex);
      state = nextTurn(placeSong(turn, 0));
    }
    expect(order).toEqual([0, 1, 2, 0]);
  });

  test('ends the game when a player reaches the target, counting the starting card', () => {
    const start = placing({ players: [player('Ann', 1950, 1960, 1970, 1980), player('Ben', 1990)] });
    const end = expectPhase(nextTurn(placeSong(start, 4)), 'finished');
    expect(end.winners.map((p) => p.name)).toEqual(['Ann']);
  });

  test('continues when a player is one card short of the target', () => {
    const start = placing({ players: [player('Ann', 1950, 1960, 1970), player('Ben', 1990)] });
    expect(nextTurn(placeSong(start, 3)).phase).toBe('placing');
  });

  test('when the deck runs out, the player with the most cards wins', () => {
    const start = placing({ deck: [], players: [player('Ann', 1980), player('Ben', 1970, 1990, 2000)] });
    const end = expectPhase(nextTurn(placeSong(start, 1)), 'finished');
    expect(end.winners.map((p) => p.name)).toEqual(['Ben']);
  });

  test('when the deck runs out, tied players share the win', () => {
    const players = [player('Ann', 1980), player('Ben', 1970, 1990), player('Cat', 1990)];
    const end = expectPhase(nextTurn(placeSong(placing({ deck: [], players }), 1)), 'finished');
    expect(end.winners.map((p) => p.name)).toEqual(['Ann', 'Ben']);
  });
});

describe('skipSong', () => {
  test('gives the same player another song', () => {
    const before = placing({ currentPlayerIndex: 1 });
    const after = expectPhase(skipSong(before), 'placing');
    expect(after.currentPlayerIndex).toBe(1);
    expect(after.song).toBe(before.deck[0]);
    expect(after.deck).not.toContain(before.song);
  });

  test('ends the game when no song is left', () => {
    expect(skipSong(placing({ deck: [] })).phase).toBe('finished');
  });
});

test('no song repeats within a whole game, including skipped songs', () => {
  const all = songs(60);
  for (let seed = 0; seed < 20; seed++) {
    const random = seededRandom(seed);
    let state: GameState = createGame(trio, 15, all, random);
    const seen = state.players.flatMap((p) => p.timeline);
    while (state.phase !== 'finished') {
      const turn: PlacingState = expectPhase(state, 'placing');
      seen.push(turn.song);
      state = random() < 0.2 ? skipSong(turn) : nextTurn(placeSong(turn, 0));
    }
    expect(new Set(seen.map((s) => s.deezerTrackId)).size).toBe(seen.length);
  }
});

test('the year of the hidden song is never read before the placement is made', () => {
  let placementMade = false;
  let reads = 0;
  const guarded = songs(45).map(
    (s): Song => ({
      deezerTrackId: s.deezerTrackId,
      title: s.title,
      artist: s.artist,
      get year() {
        if (!placementMade) throw new Error('year read before placement');
        reads++;
        return s.year;
      },
    }),
  );

  const game = createGame(trio, 10, guarded, seededRandom(1));
  const skipped = expectPhase(skipSong(game), 'placing');

  // The guard works: placing a song does read its year.
  expect(() => placeSong(skipped, 0)).toThrow('year read before placement');

  placementMade = true;
  const revealed: RevealState = placeSong(skipped, 0);
  expect(reads).toBeGreaterThan(0);

  // Moving on to the next hidden song does not read its year either.
  placementMade = false;
  expect(nextTurn(revealed).phase).toBe('placing');
});
