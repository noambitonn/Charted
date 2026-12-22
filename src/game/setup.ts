export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 8;
export const MAX_NAME_LENGTH = 20;
export const MIN_TARGET = 5;
export const MAX_TARGET = 15;
export const DEFAULT_TARGET = 10;
export const MIN_SONGS_PER_PLAYER = 15;

/** Returns a message for the host, or null when the names are valid. */
export function validateNames(names: readonly string[]): string | null {
  if (names.length < MIN_PLAYERS || names.length > MAX_PLAYERS) {
    return `Enter ${MIN_PLAYERS} to ${MAX_PLAYERS} players.`;
  }
  const trimmed = names.map((name) => name.trim());
  if (trimmed.some((name) => name.length === 0 || name.length > MAX_NAME_LENGTH)) {
    return `Each name must have 1 to ${MAX_NAME_LENGTH} characters.`;
  }
  if (new Set(trimmed.map((name) => name.toLowerCase())).size !== trimmed.length) {
    return 'Each player needs a different name.';
  }
  return null;
}

export function isValidTarget(target: number): boolean {
  return Number.isInteger(target) && target >= MIN_TARGET && target <= MAX_TARGET;
}

/** The smallest song pool a game for this many players may start with. */
export function minimumSongs(playerCount: number): number {
  return playerCount * MIN_SONGS_PER_PLAYER;
}
