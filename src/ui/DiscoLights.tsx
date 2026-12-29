import hand from '../images/hand-disco.png';
import { BALL, cone, LAMPS, PICTURE, SPOTS } from './lightLayout';

/** The size of the hand in the picture, and the middle of its ball compared with its top left corner. */
const HAND = { width: 176, height: 331, ballX: 92.5, ballY: 80 };

/** A hand with a disco ball in the corner, two spotlights on the ball, and its light moving around. */
export function DiscoLights() {
  return (
    <svg
      className="disco-lights"
      viewBox={`0 0 ${PICTURE.width} ${PICTURE.height}`}
      preserveAspectRatio="xMinYMax slice"
      aria-hidden="true"
    >
      <g transform={`translate(${BALL.x} ${BALL.y})`}>
        <g className="spots">
          {SPOTS.map(({ x, y, size, turn, color }, i) => (
            <rect
              key={i}
              x={x - size / 2}
              y={y - size * 0.4}
              width={size}
              height={size * 0.8}
              rx="2"
              fill={color}
              transform={`rotate(${turn} ${x} ${y})`}
            />
          ))}
        </g>
      </g>
      {LAMPS.map((lamp, i) => (
        <polygon
          key={i}
          className="cone"
          points={cone(lamp).map(({ x, y }) => `${x},${y}`).join(' ')}
          style={{ transformOrigin: `${lamp.x}px ${lamp.y}px` }}
        />
      ))}
      {LAMPS.map(({ x, y }, i) => (
        <rect
          key={i}
          x={x - 12}
          y={y - 8}
          width="24"
          height="18"
          rx="4"
          fill="#3a3633"
          transform={`rotate(${(Math.atan2(BALL.y - y, BALL.x - x) * 180) / Math.PI - 90} ${x} ${y})`}
        />
      ))}
      <image
        href={hand}
        x={BALL.x - HAND.ballX}
        y={BALL.y - HAND.ballY}
        width={HAND.width}
        height={HAND.height}
      />
    </svg>
  );
}
