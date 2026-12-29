import type { GameStorage } from './savedGame';
import type { GameState, Song } from './types';

const KEY = 'charted-recent-songs';

/** Songs from this many games, the current one included, are drawn last in the next game. */
export const KEPT_GAMES = 3;

/** One list of Deezer track IDs for each game, from the oldest game to the newest. */
type RecentGames = readonly (readonly number[])[];

function load(storage: () => GameStorage): RecentGames {
  try {
    const games: unknown = JSON.parse(storage().getItem(KEY) ?? '[]');
    return Array.isArray(games) && games.every(Array.isArray) ? games : [];
  } catch {
    return [];
  }
}

function save(storage: () => GameStorage, games: RecentGames): void {
  try {
    storage().setItem(KEY, JSON.stringify(games.slice(-KEPT_GAMES)));
  } catch {
    // Without storage, songs from earlier games can come back sooner.
  }
}

/** The songs of the last games on this phone. */
export function recentSongs(storage: () => GameStorage): ReadonlySet<number> {
  return new Set(load(storage).flat());
}

/** Opens a new list, so the songs of the new game are not added to the game before it. */
export function rememberNewGame(storage: () => GameStorage): void {
  save(storage, [...load(storage), []]);
}

/** Notes the songs that the current game has drawn so far. */
export function rememberSongs(storage: () => GameStorage, state: GameState, songs: readonly Song[]): void {
  if (state.phase === 'finished') return;
  const left = new Set(state.deck.map((song) => song.deezerTrackId));
  const drawn = songs.map((song) => song.deezerTrackId).filter((id) => !left.has(id));
  save(storage, [...load(storage).slice(0, -1), drawn]);
}
