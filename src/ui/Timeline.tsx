import type { Song } from '../game/types';

export function Card({ song }: { song: Song }) {
  return (
    <li className="card">
      <span className="year">{song.year}</span>
      <span className="title"><bdi>{song.title}</bdi></span>
      <span className="artist"><bdi>{song.artist}</bdi></span>
    </li>
  );
}
