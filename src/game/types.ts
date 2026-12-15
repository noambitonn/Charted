export interface Song {
  readonly deezerTrackId: number;
  readonly title: string;
  readonly artist: string;
  /** Original release year. */
  readonly year: number;
}

export interface Player {
  readonly name: string;
  /** Cards sorted by year, earliest first. */
  readonly timeline: readonly Song[];
}

interface BaseState {
  readonly players: readonly Player[];
  /** Number of cards on a timeline needed to win, starting card included. */
  readonly target: number;
}

interface TurnState extends BaseState {
  readonly currentPlayerIndex: number;
  /** Shuffled songs not used yet in this game. */
  readonly deck: readonly Song[];
  readonly song: Song;
}

/** The current player is listening and choosing a slot. `song` is still hidden. */
export interface PlacingState extends TurnState {
  readonly phase: 'placing';
}

/** The placement was checked and the song is shown. */
export interface RevealState extends TurnState {
  readonly phase: 'reveal';
  readonly correct: boolean;
}

export interface FinishedState extends BaseState {
  readonly phase: 'finished';
  /** More than one when the deck ran out and players tied. */
  readonly winners: readonly Player[];
}

export type GameState = PlacingState | RevealState | FinishedState;

/** Returns a number in [0, 1), like Math.random. */
export type Random = () => number;
