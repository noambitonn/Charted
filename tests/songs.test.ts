import { describe, expect, test } from 'vitest';
import songs from '../data/songs.json';
import { MAX_PLAYERS, minimumSongs } from '../src/game/setup';

const STYLES = ['pop', 'rock', 'mizrahi', 'hiphop', 'dance', 'classics', 'eurovision'];

/** Titles of the songs that break a rule, so a failure names the songs to fix. */
function breaking(rule: (song: (typeof songs)[number]) => boolean): string[] {
  return songs.filter((song) => !rule(song)).map((song) => song.title);
}

describe('data/songs.json', () => {
  test('is big enough for the largest game', () => {
    expect(songs.length).toBeGreaterThanOrEqual(minimumSongs(MAX_PLAYERS));
  });

  test('is big enough for 4 players with only the Hebrew songs', () => {
    const hebrew = songs.filter((song) => song.language === 'he');
    expect(hebrew.length).toBeGreaterThanOrEqual(minimumSongs(4));
  });

  test('has no recording twice', () => {
    const ids = songs.map((song) => song.deezerTrackId);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  test('has no song by the same artist twice', () => {
    const names = songs.map((song) => `${song.title} - ${song.artist}`.toLowerCase());
    expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([]);
  });

  test('every song has a track id, a title, an artist and a year source', () => {
    expect(breaking((song) => Number.isInteger(song.deezerTrackId) && song.deezerTrackId > 0)).toEqual([]);
    expect(breaking((song) => [song.title, song.artist, song.yearSource].every((text) => text.trim() !== ''))).toEqual([]);
  });

  test('every year is a whole number from 1950 to this year', () => {
    const thisYear = new Date().getFullYear();
    expect(breaking((song) => Number.isInteger(song.year) && song.year >= 1950 && song.year <= thisYear)).toEqual([]);
  });

  test('every song has a known language and at least one known style', () => {
    expect(breaking((song) => ['he', 'en'].includes(song.language))).toEqual([]);
    expect(breaking((song) => song.styles.length > 0 && song.styles.every((style) => STYLES.includes(style)))).toEqual([]);
  });
});
