import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { middleSlot } from '../game/game';
import type { Song } from '../game/types';
import { Cassette, FaceDownCassette } from './Cassette';
import { Row, useRowLayout } from './Row';
import { cardAt, slotAt } from './rowLayout';

/** A finger that moved less than this is tapping or holding, not sliding. */
const SLIDE_PX = 10;
/** Holding a card this long enlarges it. */
const HOLD_MS = 450;

interface Props {
  timeline: readonly Song[];
  slot: number | null;
  label: string;
  onChoose: (slot: number) => void;
}

interface Touch {
  readonly startX: number;
  readonly startY: number;
  sliding: boolean;
}

/** The current player's row, where the face-down cassette can be moved. */
export function CassetteRow({ timeline, slot, label, onChoose }: Props) {
  const { ref: rowRef, layout } = useRowLayout(timeline.length + 1);
  const touchRef = useRef<Touch | null>(null);
  const [enlarged, setEnlarged] = useState<Song | null>(null);

  const holdRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const backdropPressed = useRef(false);

  useEffect(() => () => clearTimeout(holdRef.current), []);

  // While a card is enlarged, a key only closes it.
  useEffect(() => {
    if (!enlarged) return;
    const close = (event: KeyboardEvent) => {
      event.preventDefault();
      event.stopPropagation();
      setEnlarged(null);
    };
    window.addEventListener('keydown', close, true);
    return () => window.removeEventListener('keydown', close, true);
  }, [enlarged]);

  const faceDownIndex = slot ?? middleSlot(timeline.length);

  const pointIn = (event: PointerEvent) => {
    const row = rowRef.current!;
    const { left, top, width } = row.getBoundingClientRect();
    // On a big screen the row is drawn enlarged, but its layout is not.
    const scale = width / row.clientWidth;
    return { x: (event.clientX - left) / scale, y: (event.clientY - top) / scale };
  };

  const choose = (event: PointerEvent) => {
    const next = slotAt(pointIn(event).x, layout, faceDownIndex);
    if (next !== slot) onChoose(next);
  };

  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || touchRef.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    touchRef.current = { startX: event.clientX, startY: event.clientY, sliding: false };
    const { x, y } = pointIn(event);
    const card = cardAt(x, y, layout, faceDownIndex);
    if (card === null) return;
    holdRef.current = setTimeout(() => {
      touchRef.current = null;
      setEnlarged(timeline[card]!);
    }, HOLD_MS);
  };

  const move = (event: PointerEvent) => {
    const touch = touchRef.current;
    if (!touch) return;
    if (!touch.sliding) {
      if (Math.hypot(event.clientX - touch.startX, event.clientY - touch.startY) < SLIDE_PX) return;
      touch.sliding = true;
      clearTimeout(holdRef.current);
    }
    choose(event);
  };

  const release = () => {
    clearTimeout(holdRef.current);
    touchRef.current = null;
  };

  const up = (event: PointerEvent) => {
    if (!touchRef.current) return;
    release();
    choose(event);
  };

  return (
    <Row
      ref={rowRef}
      timeline={timeline}
      layout={layout}
      special={{
        index: faceDownIndex,
        className: slot === null ? 'waiting' : 'chosen',
        content: <FaceDownCassette />,
      }}
      aria-label={label}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={release}
      onContextMenu={(event) => event.preventDefault()}
    >
      {enlarged && (
        <div
          className="enlarged"
          onPointerDown={(event) => {
            event.stopPropagation();
            backdropPressed.current = true;
          }}
          onClick={() => {
            // The touch that opened the card can also send a click here, and it must not close it.
            if (backdropPressed.current) setEnlarged(null);
            backdropPressed.current = false;
          }}
        >
          <Cassette song={enlarged} />
        </div>
      )}
    </Row>
  );
}
