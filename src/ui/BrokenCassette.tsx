import { useEffect, useState } from 'react';
import { breakAt, DRAWING, type Half } from './breakLayout';
import { FaceDownCassette } from './Cassette';

/** The cassette shakes first, and then breaks. The shake is in stage.css. */
const SHAKE_MS = 400;
const BREAK_MS = 600;

const easeOut = (part: number) => 1 - (1 - part) ** 3;

const move = ({ x, y, turn }: Half) => ({
  transform: `translate(${(x / DRAWING.width) * 100}%, ${(y / DRAWING.height) * 100}%) rotate(${turn}deg)`,
});

/** A face-down cassette that cracks in two, with the tape still attached to both halves. */
export function BrokenCassette() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setProgress(1);
      return;
    }
    const start = performance.now() + SHAKE_MS;
    let frame = 0;
    const draw = (now: number) => {
      const part = Math.min(1, Math.max(0, (now - start) / BREAK_MS));
      setProgress(easeOut(part));
      if (part < 1) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  const { left, right, strands } = breakAt(progress);
  return (
    <>
      <div className="half left" style={move(left)}>
        <FaceDownCassette />
      </div>
      <div className="half right" style={move(right)}>
        <FaceDownCassette />
      </div>
      {progress > 0 && (
        <svg className="strands" viewBox={`0 0 ${DRAWING.width} ${DRAWING.height}`} aria-hidden="true">
          {strands.map((path, i) => (
            <path key={i} d={path} />
          ))}
        </svg>
      )}
    </>
  );
}
