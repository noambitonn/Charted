import boombox from '../images/boombox.png';
import microphone from '../images/microphone.png';
import speakerLeft from '../images/speaker-left.png';
import speakerRight from '../images/speaker-right.png';
import tape from '../images/tape.png';

const TILES = ['#cfc9bd', '#958f88', '#e6dfd0', '#b3ada4', '#d9a441', '#7b766f', '#fbf6ea'];

const NOTES = [
  { left: '44%', top: '64%', path: 'one' },
  { left: '84%', top: '36%', path: 'two' },
  { left: '50%', top: '58%', path: 'two' },
  { left: '88%', top: '42%', path: 'one' },
] as const;

function Note({ kind }: { kind: 'one' | 'two' }) {
  return (
    <svg viewBox="0 0 30 32" aria-hidden="true">
      <ellipse cx="7" cy="26" rx="6" ry="4.6" transform="rotate(-18 7 26)" />
      {kind === 'one' ? (
        <path d="M10 26V3h3q9 3 8 11-3-5-8-5V26Z" />
      ) : (
        <>
          <ellipse cx="23" cy="21" rx="6" ry="4.6" transform="rotate(-18 23 21)" />
          <path d="M10 26V6L29 1V21H26V9L13 12V26Z" />
        </>
      )}
    </svg>
  );
}

/** The boombox, with speakers that move to a beat and notes that rise from it. */
export function Boombox() {
  return (
    <div className="boombox" aria-hidden="true">
      <img src={boombox} alt="" />
      <img className="speaker left" src={speakerLeft} alt="" />
      <img className="speaker right" src={speakerRight} alt="" />
      {NOTES.map(({ left, top, path }, i) => (
        <span key={i} className="note" style={{ left, top, animationDelay: `${i * 0.9}s` }}>
          <Note kind={path} />
        </span>
      ))}
    </div>
  );
}

export function LooseTape() {
  return <img className="loose-tape" src={tape} alt="" />;
}

export function Microphone() {
  return <img className="microphone" src={microphone} alt="" />;
}

export function DiscoBall() {
  const rows = 9;
  const tiles = [];
  for (let row = 0; row < rows; row++) {
    // Tiles get narrower towards the top, the bottom and the sides, so the ball looks round.
    const top = 48 * Math.sin(((row / rows) * 2 - 1) * (Math.PI / 2));
    const bottom = 48 * Math.sin((((row + 1) / rows) * 2 - 1) * (Math.PI / 2));
    for (let column = 0; column < 12; column++) {
      const left = 48 * Math.sin(((column / 12) * 2 - 1) * (Math.PI / 2));
      const right = 48 * Math.sin((((column + 1) / 12) * 2 - 1) * (Math.PI / 2));
      tiles.push(
        <rect
          key={`${row}-${column}`}
          x={left}
          y={top}
          width={Math.max(0.5, right - left - 0.9)}
          height={Math.max(0.5, bottom - top - 0.9)}
          fill={TILES[(row * 5 + column * 3 + ((row * column) % 4)) % TILES.length]}
        />,
      );
    }
  }
  return (
    <svg className="disco" viewBox="-52 -62 104 114" aria-hidden="true">
      <clipPath id="ball">
        <circle r="46.5" />
      </clipPath>
      <path d="M0-62V-46" stroke="#57504a" strokeWidth="1.5" />
      <circle r="49" fill="#7b1b1c" />
      <g clipPath="url(#ball)">{tiles}</g>
      <path d="M-33-16Q-25-32-9-37" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}
