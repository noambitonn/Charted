import handWalkman from '../images/hand-walkman.webp';
import logoMarquee from '../images/logo-marquee.webp';
import { bulbDelay, BULBS, SIGN } from './signLayout';

/** The middle of the two reels, in the picture of the hand (740 wide and 1150 high). */
const REELS = [
  { x: 219, y: 330 },
  { x: 357, y: 257 },
];

/** A raised hand with a walkman. The reels of its cassette turn. */
export function Walkman() {
  return (
    <div className="walkman" aria-hidden="true">
      <img src={handWalkman} alt="" />
      <svg viewBox="0 0 740 1150">
        {REELS.map(({ x, y }) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <g className="reel">
              <circle r="18" fill="#3d3637" />
              {[0, 60, 120, 180, 240, 300].map((turn) => (
                <rect key={turn} x="-2.4" y="-16.6" width="4.8" height="7" fill="#c9c0b8" transform={`rotate(${turn})`} />
              ))}
              <circle r="6" fill="#c9c0b8" />
              <circle r="2.7" fill="#3d3637" />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}

/** Notes that rise from the headphones, one after the other. Places and sizes are in percent of the poster. */
const NOTES = [
  { left: 31, top: 81.5, size: 2.6, kind: 'one', way: 'left', color: '#7b1b1c' },
  { left: 32.2, top: 77, size: 3.2, kind: 'two', way: 'up', color: '#496c89' },
  { left: 30.2, top: 84.6, size: 3.8, kind: 'two', way: 'right', color: '#496c89' },
  { left: 31.7, top: 80, size: 2.6, kind: 'one', way: 'left', color: '#7b1b1c' },
  { left: 29.6, top: 82.5, size: 3.2, kind: 'one', way: 'up', color: '#496c89' },
  { left: 32.7, top: 76, size: 3.8, kind: 'two', way: 'right', color: '#7b1b1c' },
] as const;

export function Notes() {
  return NOTES.map(({ left, top, size, kind, way, color }, i) => (
    <span
      key={i}
      className="note"
      style={{
        left: `${left}%`,
        top: `${top}%`,
        width: `${size}%`,
        fill: color,
        animationName: `drift-${way}`,
        animationDelay: `${i * 0.6}s`,
      }}
    >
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
    </span>
  ));
}

/** The name of the game as a sign with bulbs that light up in waves. */
export function Sign() {
  return (
    <h1 className="sign">
      <img src={logoMarquee} alt="CHARTED" />
      <svg viewBox={`0 0 ${SIGN.width} ${SIGN.height}`} aria-hidden="true">
        <radialGradient id="bulb-light">
          <stop offset="0" stopColor="#fffbe6" />
          <stop offset="0.45" stopColor="#ffe27a" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffd24a" stopOpacity="0" />
        </radialGradient>
        {BULBS.map(([x, y], i) => (
          <circle key={i} className="bulb" cx={x} cy={y} r="13" style={{ animationDelay: `${bulbDelay(i)}s` }} />
        ))}
      </svg>
    </h1>
  );
}
