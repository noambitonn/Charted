import { describe, expect, test } from 'vitest';
import { canLock, chooseSlot, createGame, endsGame, lockCard, markSongStarted, nextTurn, placeSong, skipSong } from '../src/game/game';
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
    slot: null,
    songStarted: false,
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
    expect(game.players.map((p) => p.name).sort()).toEqual(trio);
    expect(game.players.map((p) => p.timeline.length)).toEqual([1, 1, 1]);
    expect(game.currentPlayerIndex).toBe(0);
    expect(game.deck).toHaveLength(41);
  });

  test('picks the starting player at random and keeps the order of the names after that', () => {
    const orders = new Set<string>();
    for (let seed = 0; seed < 50; seed++) {
      const game = createGame(trio, 10, songs(45), seededRandom(seed));
      expect(game.currentPlayerIndex).toBe(0);
      orders.add(game.players.map((p) => p.name).join());
    }
    expect([...orders].sort()).toEqual(['Ann,Ben,Cat', 'Ben,Cat,Ann', 'Cat,Ann,Ben']);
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

describe('choosing a slot and locking', () => {
  const heard = placing({ songStarted: true });

  test('the card can move between slots as often as the player wants before the lock', () => {
    let state: GameState = heard;
    for (const slot of [0, 1, 0, 1]) {
      state = chooseSlot(state, slot);
      expect(expectPhase(state, 'placing').slot).toBe(slot);
    }
    const locked = expectPhase(lockCard(state), 'reveal');
    expect(locked.correct).toBe(true);
    expect(locked.players[0]!.timeline.map((c) => c.year)).toEqual([1980, 1985]);
  });

  test('only the last chosen slot counts', () => {
    expect(expectPhase(lockCard(chooseSlot(chooseSlot(heard, 1), 0)), 'reveal').correct).toBe(false);
  });

  test('after the lock the card cannot move and cannot be locked again', () => {
    const locked = lockCard(chooseSlot(heard, 0));
    expect(chooseSlot(locked, 1)).toBe(locked);
    expect(lockCard(locked)).toBe(locked);
  });

  test('a card that was not moved is locked in the middle, where it waits', () => {
    expect(expectPhase(lockCard(heard), 'reveal').slot).toBe(1);
    const longer = placing({ songStarted: true, players: [player('Ann', 1960, 1970, 1980), player('Ben', 1990)] });
    expect(expectPhase(lockCard(longer), 'reveal').slot).toBe(2);
  });

  test('lock is refused before the song has started', () => {
    const chosen = chooseSlot(placing(), 1);
    expect(lockCard(chosen)).toBe(chosen);
    const started = markSongStarted(chosen, expectPhase(chosen, 'placing').song);
    expect(lockCard(started).phase).toBe('reveal');
  });

  test('a song that was replaced does not count as heard', () => {
    const state = placing();
    expect(markSongStarted(state, song(999, 1999))).toBe(state);
  });

  test('a slot outside the timeline is ignored', () => {
    expect(chooseSlot(heard, 2)).toBe(heard);
    expect(chooseSlot(heard, -1)).toBe(heard);
  });

  test('every new turn and every skipped song starts without a slot and unheard', () => {
    const next = expectPhase(nextTurn(expectPhase(lockCard(chooseSlot(heard, 1)), 'reveal')), 'placing');
    const skipped = expectPhase(skipSong({ ...heard, slot: 1 }), 'placing');
    for (const state of [next, skipped]) {
      expect(state.slot).toBeNull();
      expect(state.songStarted).toBe(false);
    }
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

test('endsGame says exactly when the next step is the winner screen', () => {
  const four = [player('Ann', 1950, 1960, 1970, 1980), player('Ben', 1990)];
  for (const start of [placing(), placing({ players: four }), placing({ deck: [] })]) {
    for (const slot of [0, 1]) {
      const state = placeSong(start, slot);
      expect(endsGame(state)).toBe(nextTurn(state).phase === 'finished');
    }
  }
  expect(endsGame(placeSong(placing({ players: four }), 4))).toBe(true);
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

test('after the draw, the year of the hidden song is never read before the placement is made', () => {
  // The draw by decade reads the years once, when the game is created.
  let canReadYears = true;
  let reads = 0;
  const guarded = songs(45).map(
    (s): Song => ({
      deezerTrackId: s.deezerTrackId,
      title: s.title,
      artist: s.artist,
      get year() {
        if (!canReadYears) throw new Error('year read before placement');
        reads++;
        return s.year;
      },
    }),
  );

  const game = createGame(trio, 10, guarded, seededRandom(1));
  canReadYears = false;
  reads = 0;
  const chosen = expectPhase(chooseSlot(markSongStarted(game, game.song), 0), 'placing');
  expect(canLock(chosen)).toBe(true);
  const skipped = expectPhase(skipSong(game), 'placing');

  // The guard works: placing a song does read its year.
  expect(() => placeSong(skipped, 0)).toThrow('year read before placement');

  canReadYears = true;
  const revealed: RevealState = placeSong(skipped, 0);
  expect(reads).toBeGreaterThan(0);

  // Moving on to the next hidden song does not read its year either.
  canReadYears = false;
  expect(nextTurn(revealed).phase).toBe('placing');
});
