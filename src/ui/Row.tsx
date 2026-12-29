import { useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import type { Song } from '../game/types';
import { Cassette } from './Cassette';
import { rowLayout, tapePieces, type RowLayout } from './rowLayout';

/** Lays out `count` cassettes in the measured size of the row. */
export function useRowLayout(count: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 800, height: 260 });
  useLayoutEffect(() => {
    const row = ref.current!;
    const measure = () => setSize({ width: row.clientWidth, height: row.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    return () => observer.disconnect();
  }, []);
  return { ref, layout: rowLayout(count, size.width, size.height) };
}

interface Props extends ComponentProps<'div'> {
  timeline: readonly Song[];
  layout: RowLayout;
  /** A place in the row that holds something other than an open card. */
  special?: {
    readonly index: number;
    readonly className: string;
    readonly content: ReactNode;
    /** Whether it breaks, and the tape to its neighbours comes off. */
    readonly breaks?: boolean;
  };
  children?: ReactNode;
}

/** The cards from the oldest to the newest, always from left to right. */
export function Row({ timeline, layout, special, children, ...rest }: Props) {
  const place = (index: number) => ({
    left: layout.boxes[index]!.x,
    top: layout.boxes[index]!.y,
    width: layout.width,
    height: layout.height,
  });
  const pieces = tapePieces(layout);
  const isLoose = (piece: number) =>
    special?.breaks === true && (piece === special.index || piece === special.index - 1);
  const pathOf = (loose: boolean) =>
    pieces
      .filter((_, i) => isLoose(i) === loose)
      .map(({ from, to }) => `M${from.x} ${from.y}L${to.x} ${to.y}`)
      .join('');

  return (
    <div className="row" dir="ltr" role="group" {...rest}>
      {layout.zigzag && (
        <svg className="tape" aria-hidden="true">
          {[false, true].map((loose) => (
            <g key={String(loose)} className={loose ? 'loose' : undefined}>
              <path d={pathOf(loose)} />
              <path className="shine" d={pathOf(loose)} />
            </g>
          ))}
        </svg>
      )}
      {timeline.map((song, i) => (
        <div
          key={song.deezerTrackId}
          className="place"
          data-card={i}
          style={place(special && i >= special.index ? i + 1 : i)}
        >
          <Cassette song={song} />
        </div>
      ))}
      {special && (
        <div className={`place ${special.className}`} style={place(special.index)}>
          {special.content}
        </div>
      )}
      {children}
    </div>
  );
}
