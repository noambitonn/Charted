import type { GameState, PlacingState, RevealState } from './types';

/** Goes up when the shape of the saved data changes, so an old game is not read by mistake. */
const VERSION = 1;
const KEY = 'charted-game';

/** Long enough for a phone call or a break in one evening. An older game is deleted. */
export const KEPT_MS = 12 * 60 * 60 * 1000;

type UnfinishedGame = PlacingState | RevealState;

/** Everything needed to continue from the same point. */
export interface SavedGame {
  readonly game: UnfinishedGame;
  /** The names in the order they were entered, and the target, for another round. */
  readonly settings: { readonly names: string[]; readonly target: number };
  /** Set while the table is shown between two turns. */
  readonly turnChange: { readonly from: number | null } | null;
}

export type GameStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/**
 * Saves a game that can be continued, and forgets it once it is finished.
 * Some browsers refuse storage, for example in a private window. The game still works, without saving.
 */
export function saveGame(
  storage: () => GameStorage,
  saved: Omit<SavedGame, 'game'> & { readonly game: GameState },
  now = Date.now(),
): void {
  try {
    if (saved.game.phase === 'finished') storage().removeItem(KEY);
    else storage().setItem(KEY, JSON.stringify({ version: VERSION, savedAt: now, ...saved }));
  } catch {
    // Playing matters more than saving.
  }
}

/** Returns null when there is no saved game, when it is too old, or when it cannot be read. */
export function loadGame(storage: () => GameStorage, now = Date.now()): SavedGame | null {
  try {
    const { version, savedAt, game, settings, turnChange } = JSON.parse(storage().getItem(KEY) ?? 'null');
    if (version !== VERSION || !isGame(game) || !Array.isArray(settings.names)) return null;
    if (!(now - savedAt < KEPT_MS)) {
      storage().removeItem(KEY);
      return null;
    }
    return { game, settings, turnChange };
  } catch {
    return null;
  }
}

function isGame(game: UnfinishedGame): boolean {
  if (!Array.isArray(game.players) || game.players.length === 0) return false;
  return (game.phase === 'placing' || game.phase === 'reveal') && Array.isArray(game.deck) && Boolean(game.song);
}
