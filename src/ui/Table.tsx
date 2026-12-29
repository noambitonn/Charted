import type { Player } from '../game/types';
import { decadeColors } from './Cassette';
import { camera, CLOTH, matCassettes, matSize, seats, TABLE, type Seat } from './tableLayout';

const SHIRTS = ['#7b1b1c', '#d9a441', '#3f8f86', '#c8662f', '#8a6aa0', '#496c89', '#c9566e', '#8f7460'];
const HAIR = ['#2b1d16', '#6b3a1f', '#1d1512', '#3a2a1e', '#2a1a14', '#24170f', '#5a3218', '#1e1410'];
const SKIN = ['#eab89b', '#c98e6b', '#f1c9ad', '#a8704f', '#e3a98a', '#f0c4a4', '#d9a07c', '#b77d5a'];

/** A player seen from above, on a chair, with both hands on the table. */
function Person({ index, seat }: { index: number; seat: Seat }) {
  const shirt = SHIRTS[index % SHIRTS.length];
  const skin = SKIN[index % SKIN.length];
  return (
    <g transform={`translate(${seat.person.x} ${seat.person.y}) rotate(${seat.turn})`}>
      <rect x="-26" y="8" width="52" height="20" rx="8" fill="#3a3840" />
      <path d="M-20-1-15-22M20-1 15-22" stroke={shirt} strokeWidth="10" strokeLinecap="round" transform="scale(1.05 1)" />
      <circle cx="-23" cy="-27" r="5" fill={skin} />
      <circle cx="23" cy="-27" r="5" fill={skin} />
      <ellipse cy="2" rx="27" ry="13" fill={shirt} />
      <circle cy="-2" r="12.5" fill={skin} />
      <path d="M-12.5-2A12.5 12.5 0 0 0 12.5-2Q10-9 0-7T-12.5-2Z" fill={HAIR[index % HAIR.length]} />
    </g>
  );
}

function Mat({ player, seat, size }: { player: Player; seat: Seat; size: { width: number; height: number } }) {
  const count = player.timeline.length;
  const { perRow, width } = matCassettes(count, size);
  const height = width * 0.62;
  const rows = Math.ceil(count / perRow);
  const top = -size.height / 2 + 8 + (size.height - 34 - rows * (height + 3) + 3) / 2;
  const letters = [...player.name];
  const name = letters.length > 11 ? `${letters.slice(0, 10).join('')}…` : player.name;
  const tag = Math.min(size.width - 14, 18 + [...name].length * 8);
  return (
    <g transform={`translate(${seat.mat.x} ${seat.mat.y})`}>
      <rect x={-size.width / 2 + 3} y={-size.height / 2 + 4} {...size} rx="10" fill="#3a1010" opacity="0.25" />
      <rect className="mat" x={-size.width / 2} y={-size.height / 2} {...size} rx="10" />
      {player.timeline.map((song, i) => {
        const row = Math.floor(i / perRow);
        const inRow = Math.min(perRow, count - row * perRow);
        const x = ((i % perRow) - inRow / 2) * (width + 3) + 1.5;
        const { body, stripe } = decadeColors(song.year);
        return (
          <g key={song.deezerTrackId} transform={`translate(${x} ${top + row * (height + 3)})`}>
            <rect className="shell" width={width} height={height} rx="2.5" fill={body} />
            <rect x="2.5" y="2" width={width - 5} height={height * 0.32} rx="1" fill="#f4ead5" />
            <rect x="2.5" y={height * 0.45} width={width - 5} height={height * 0.28} fill={stripe} />
            <circle cx={width * 0.33} cy={height * 0.59} r={height * 0.12} />
            <circle cx={width * 0.67} cy={height * 0.59} r={height * 0.12} />
          </g>
        );
      })}
      <rect className="tag" x={-tag / 2} y={size.height / 2 - 24} width={tag} height="19" rx="9.5" />
      <text y={size.height / 2 - 9.5}>{name}</text>
    </g>
  );
}

interface Props {
  players: readonly Player[];
  /** The player whose mat is marked. */
  current: number;
  /** The player seen from close up, or null for the whole table. */
  closeUp: number | null;
  label: string;
}

export function Table({ players, current, closeUp, label }: Props) {
  const places = seats(players.length);
  const size = matSize(players.length);
  return (
    <svg className="table" viewBox={`0 0 ${TABLE.width} ${TABLE.height}`} role="img" aria-label={label}>
      <defs>
        <pattern id="cloth" width="56" height="56" patternUnits="userSpaceOnUse">
          <rect width="56" height="56" fill="#f1e4cc" />
          <path d="M0 0H28V56H56V28H0Z" fill="#7b1b1c" />
        </pattern>
      </defs>
      <g className="camera" style={{ transform: camera(closeUp === null ? null : places[closeUp]!) }}>
        <rect {...CLOTH} x={CLOTH.x + 5} y={CLOTH.y + 9} rx="12" fill="#3a1010" opacity="0.2" />
        <rect {...CLOTH} rx="12" fill="url(#cloth)" stroke="#7b1b1c" strokeWidth="5" />
        {places.map((seat, i) => (
          <g key={i} className={i === current ? 'player current' : 'player'}>
            <Mat player={players[i]!} seat={seat} size={size} />
            <Person index={i} seat={seat} />
          </g>
        ))}
      </g>
    </svg>
  );
}
