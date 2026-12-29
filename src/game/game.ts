import { drawOrder } from './draw';
import { insertCard, isPlacementCorrect } from './placement';
import { isValidTarget, MAX_TARGET, MIN_TARGET, minimumSongs, validateNames } from './setup';
import type {
  FinishedState,
  GameState,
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
  recent?: ReadonlySet<number>,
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

  const drawn = drawOrder(songs, random, recent);
  const startingCards = drawn.slice(0, names.length);
  const [song, ...deck] = drawn.slice(names.length);
  if (!song) throw new Error('There are not enough songs for this many players.');

  const starter = Math.floor(random() * names.length);
  const turnOrder = [...names.slice(starter), ...names.slice(0, starter)];

  return {
    phase: 'placing',
    players: startingCards.map((card, i) => ({ name: turnOrder[i]!.trim(), timeline: [card] })),
    target,
    currentPlayerIndex: 0,
    deck,
    song,
    slot: null,
    songStarted: false,
  };
}

/** Where the face-down card waits before the player moves it. */
export function middleSlot(cardCount: number): number {
  return Math.ceil(cardCount / 2);
}

/** Moves the face-down card. It can move freely until it is locked, and not after that. */
export function chooseSlot(state: GameState, slot: number): GameState {
  if (state.phase !== 'placing') return state;
  const { length } = state.players[state.currentPlayerIndex]!.timeline;
  if (!Number.isInteger(slot) || slot < 0 || slot > length) return state;
  return { ...state, slot };
}

/** Notes that a song was heard. Ignored when another song has replaced it. */
export function markSongStarted(state: GameState, song: Song): GameState {
  if (state.phase !== 'placing' || state.song !== song) return state;
  return { ...state, songStarted: true };
}

export function canLock(state: PlacingState): boolean {
  return state.songStarted;
}

/** Makes the card's slot final and reveals the song. A card that was not moved is locked where it waits. */
export function lockCard(state: GameState): GameState {
  if (state.phase !== 'placing' || !canLock(state)) return state;
  const { length } = state.players[state.currentPlayerIndex]!.timeline;
  return placeSong(state, state.slot ?? middleSlot(length));
}

export function placeSong(state: PlacingState, slot: number): RevealState {
  const { players, currentPlayerIndex, song, target, deck } = state;
  const correct = isPlacementCorrect(players[currentPlayerIndex]!.timeline, slot, song.year);
  return {
    phase: 'reveal',
    target,
    currentPlayerIndex,
    deck,
    song,
    slot,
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

/** Whether the winner screen comes after this reveal, and not another turn. */
export function endsGame({ players, target, deck }: RevealState): boolean {
  return deck.length === 0 || players.some((player) => player.timeline.length >= target);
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
  return {
    phase: 'placing',
    players,
    target,
    currentPlayerIndex,
    deck: rest,
    song,
    slot: null,
    songStarted: false,
  };
}

function finish(
  players: readonly Player[],
  target: number,
  winners: readonly Player[],
): FinishedState {
  return { phase: 'finished', players, target, winners };
}
