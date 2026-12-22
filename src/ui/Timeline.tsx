import type { Song } from '../game/types';

export function Card({ song }: { song: Song }) {
  return (
    <li className="card">
      <span className="year">{song.year}</span>
      <span className="title">{song.title}</span>
      <span className="artist">{song.artist}</span>
    </li>
  );
}
