import type { GameState } from './types';

/** Goes up when the shape of the saved data changes, so an old game is not read by mistake. */
const VERSION = 1;
const KEY = 'charted-game';

/** Everything needed to continue from the same point. */
export interface SavedGame {
  readonly game: GameState;
  /** The names in the order they were entered, and the target, for another round. */
  readonly settings: { readonly names: string[]; readonly target: number };
  /** Set while the table is shown between two turns. */
  readonly turnChange: { readonly from: number | null } | null;
}

export type GameStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Some browsers refuse storage, for example in a private window. The game still works, without saving. */
export function saveGame(storage: () => GameStorage, saved: SavedGame): void {
  try {
    storage().setItem(KEY, JSON.stringify({ version: VERSION, ...saved }));
  } catch {
    // Playing matters more than saving.
  }
}

export function clearGame(storage: () => GameStorage): void {
  try {
    storage().removeItem(KEY);
  } catch {
    // Nothing was saved.
  }
}

/** Returns null when there is no saved game, or when it cannot be read. */
export function loadGame(storage: () => GameStorage): SavedGame | null {
  try {
    const { version, game, settings, turnChange } = JSON.parse(storage().getItem(KEY) ?? 'null');
    if (version !== VERSION || !isGame(game) || !Array.isArray(settings.names)) return null;
    return { game, settings, turnChange };
  } catch {
    return null;
  }
}

function isGame(game: GameState): boolean {
  if (!Array.isArray(game.players) || game.players.length === 0) return false;
  if (game.phase === 'finished') return Array.isArray(game.winners);
  return (game.phase === 'placing' || game.phase === 'reveal') && Array.isArray(game.deck) && Boolean(game.song);
}
