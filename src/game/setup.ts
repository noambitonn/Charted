export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 8;
export const MAX_NAME_LENGTH = 20;
export const MIN_TARGET = 5;
export const MAX_TARGET = 15;
export const DEFAULT_TARGET = 10;
export const MIN_SONGS_PER_PLAYER = 15;

export type NameProblem = 'count' | 'length' | 'duplicate';

/** What is wrong with the names, or null when they are valid. */
export function nameProblem(names: readonly string[]): NameProblem | null {
  if (names.length < MIN_PLAYERS || names.length > MAX_PLAYERS) return 'count';
  const trimmed = names.map((name) => name.trim());
  if (trimmed.some((name) => name.length === 0 || name.length > MAX_NAME_LENGTH)) return 'length';
  if (new Set(trimmed.map((name) => name.toLowerCase())).size !== trimmed.length) return 'duplicate';
  return null;
}

const NAME_MESSAGES: Record<NameProblem, string> = {
  count: `Enter ${MIN_PLAYERS} to ${MAX_PLAYERS} players.`,
  length: `Each name must have 1 to ${MAX_NAME_LENGTH} characters.`,
  duplicate: 'Each player needs a different name.',
};

/** Returns a message, or null when the names are valid. */
export function validateNames(names: readonly string[]): string | null {
  const problem = nameProblem(names);
  return problem && NAME_MESSAGES[problem];
}

export function isValidTarget(target: number): boolean {
  return Number.isInteger(target) && target >= MIN_TARGET && target <= MAX_TARGET;
}

/** The smallest song pool a game for this many players may start with. */
export function minimumSongs(playerCount: number): number {
  return playerCount * MIN_SONGS_PER_PLAYER;
}
