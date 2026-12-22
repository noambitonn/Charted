import { shuffle } from './draw';
import { insertCard, isPlacementCorrect } from './placement';
import { isValidTarget, MAX_TARGET, MIN_TARGET, minimumSongs, validateNames } from './setup';
import type {
  FinishedState,
  PlacingState,
  Player,
  Random,
  RevealState,
  Song,
} from './types';

export function createGame(
  names: readonly string[],
  target: number,
  songs: readonly Song[],
  random: Random,
): PlacingState {
  const nameError = validateNames(names);
  if (nameError) throw new Error(nameError);
  if (!isValidTarget(target)) {
    throw new Error(`The target must be a whole number from ${MIN_TARGET} to ${MAX_TARGET}.`);
  }

  const needed = minimumSongs(names.length);
  if (songs.length < needed) {
    throw new Error(
      `This song pool has ${songs.length} songs. A game for ${names.length} players needs at least ${needed}. Choose fewer players or a bigger pool.`,
    );
  }

  const shuffled = shuffle(songs, random);
  const startingCards = shuffled.slice(0, names.length);
  const [song, ...deck] = shuffled.slice(names.length);
  if (!song) throw new Error('There are not enough songs for this many players.');

  return {
    phase: 'placing',
    players: startingCards.map((card, i) => ({ name: names[i]!.trim(), timeline: [card] })),
    target,
    currentPlayerIndex: 0,
    deck,
    song,
  };
}

export function placeSong(state: PlacingState, slot: number): RevealState {
  const { players, currentPlayerIndex, song } = state;
  const correct = isPlacementCorrect(players[currentPlayerIndex]!.timeline, slot, song.year);
  return {
    ...state,
    phase: 'reveal',
    correct,
    players: correct
      ? players.map((player, i) =>
          i === currentPlayerIndex
            ? { ...player, timeline: insertCard(player.timeline, slot, song) }
            : player,
        )
      : players,
  };
}

export function nextTurn(state: RevealState): PlacingState | FinishedState {
  const { players, target, currentPlayerIndex, deck } = state;
  const reachedTarget = players.filter((player) => player.timeline.length >= target);
  if (reachedTarget.length > 0) return finish(players, target, reachedTarget);
  return startTurn(players, target, (currentPlayerIndex + 1) % players.length, deck);
}

/** Replaces a song that cannot be played. The same player stays on turn. */
export function skipSong(state: PlacingState): PlacingState | FinishedState {
  return startTurn(state.players, state.target, state.currentPlayerIndex, state.deck);
}

function startTurn(
  players: readonly Player[],
  target: number,
  currentPlayerIndex: number,
  deck: readonly Song[],
): PlacingState | FinishedState {
  const [song, ...rest] = deck;
  if (!song) {
    const most = Math.max(...players.map((player) => player.timeline.length));
    return finish(players, target, players.filter((player) => player.timeline.length === most));
  }
  return { phase: 'placing', players, target, currentPlayerIndex, deck: rest, song };
}

function finish(
  players: readonly Player[],
  target: number,
  winners: readonly Player[],
): FinishedState {
  return { phase: 'finished', players, target, winners };
}
