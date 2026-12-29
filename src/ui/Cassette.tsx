import type { Song } from '../game/types';

interface Colors {
  readonly body: string;
  readonly stripe: string;
}

const FACE_DOWN: Colors = { body: '#7b1b1c', stripe: '#c98a4b' };

/** One color for each decade. The first one also covers earlier years, and the last one later years. */
const DECADES: readonly Colors[] = [
  { body: '#d9a441', stripe: '#8a5a1c' },
  { body: '#c8662f', stripe: '#7a3216' },
  { body: '#c9566e', stripe: '#7c2335' },
  { body: '#3f8f86', stripe: '#1f5550' },
  { body: '#496c89', stripe: '#2c455b' },
  { body: '#8a6aa0', stripe: '#4e3563' },
  { body: '#d4523f', stripe: '#7d2318' },
];

export function decadeColors(year: number): Colors {
  const index = Math.floor(year / 10) - 196;
  return DECADES[Math.min(DECADES.length - 1, Math.max(0, index))]!;
}

function Shell({ body, stripe }: Colors) {
  return (
    <svg viewBox="0 0 150 100" aria-hidden="true">
      <rect x="1" y="1" width="148" height="98" rx="8" fill={body} stroke="#3a3633" strokeWidth="1.5" />
      <path d="M8 54H142M8 70H142" stroke={stripe} strokeWidth="5" />
      <rect x="37" y="49" width="76" height="26" rx="5" fill="#2b2a2c" />
      <rect x="64" y="54" width="22" height="16" rx="1.5" fill="#6b5545" />
      <circle cx="51" cy="62" r="5.5" fill="none" stroke="#f7f3ea" strokeWidth="5" />
      <circle cx="99" cy="62" r="5.5" fill="none" stroke="#f7f3ea" strokeWidth="5" />
      <path d="M40 99 46 82H104L110 99" fill="#0001" stroke="#3a3633" />
      <path d="M59 92h0M91 92h0M6 6h0M144 6h0M6 94h0M144 94h0" stroke="#3a3633" strokeWidth="3" strokeLinecap="round" />
      <rect x="8" y="7" width="134" height="38" rx="3" fill="#fbf7ee" stroke="#3a3633" />
    </svg>
  );
}

export function Cassette({ song }: { song: Song }) {
  return (
    <div className="cassette">
      <Shell {...decadeColors(song.year)} />
      <div className="label">
        <span className="year">{song.year}</span>
        <span className="names">
          <span className="title" dir="auto">{song.title}</span>
          <span className="artist" dir="auto">{song.artist}</span>
        </span>
      </div>
    </div>
  );
}

/** A small cassette that shows only the year. */
export function MiniCassette({ year }: { year: number }) {
  return (
    <div className="cassette mini">
      <Shell {...decadeColors(year)} />
      <div className="label">{year}</div>
    </div>
  );
}

export function FaceDownCassette() {
  return (
    <div className="cassette face-down">
      <Shell {...FACE_DOWN} />
      <div className="label">?</div>
    </div>
  );
}
