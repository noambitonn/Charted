/** Width divided by height of a cassette. */
export const CASSETTE_RATIO = 1.5;

/** Up to this many cassettes stand in one straight row, more than that in a zigzag. */
export const MAX_STRAIGHT = 6;

const GAP = 14;
/** The two rows of a zigzag move further apart when there is room, so more of the tape shows. */
const MAX_ROW_GAP = 36;
/** Room for the frame around the face-down cassette. */
const EDGE = 8;
const MAX_WIDTH = 190;

export interface Box {
  readonly x: number;
  readonly y: number;
}

export interface RowLayout {
  readonly zigzag: boolean;
  readonly width: number;
  readonly height: number;
  /** The top left corner of each cassette, from the oldest to the newest. */
  readonly boxes: readonly Box[];
}

/** Places `count` cassettes, the face-down one included, in the middle of the given area. */
export function rowLayout(count: number, areaWidth: number, areaHeight: number): RowLayout {
  const zigzag = count > MAX_STRAIGHT;
  const rows = zigzag ? 2 : 1;
  const usableWidth = areaWidth - 2 * EDGE;
  const usableHeight = areaHeight - 2 * EDGE;

  // In a zigzag each cassette starts half a cassette after the one before it.
  const widthsAcross = zigzag ? (count + 1) / 2 : count;
  const gapsAcross = widthsAcross - 1;
  const width = Math.max(
    1,
    Math.min(
      MAX_WIDTH,
      (usableWidth - gapsAcross * GAP) / widthsAcross,
      ((usableHeight - (rows - 1) * GAP) / rows) * CASSETTE_RATIO,
    ),
  );
  const height = width / CASSETTE_RATIO;
  const rowGap = Math.min(MAX_ROW_GAP, Math.max(GAP, usableHeight - rows * height));
  const step = (width + GAP) / rows;

  const left = (areaWidth - (width + (count - 1) * step)) / 2;
  const top = (areaHeight - (rows * height + (rows - 1) * rowGap)) / 2;
  const boxes = Array.from({ length: count }, (_, i) => ({
    x: left + i * step,
    y: top + (zigzag && i % 2 === 1 ? height + rowGap : 0),
  }));
  return { zigzag, width, height, boxes };
}

/** The middle of the two reels, as parts of the width and height of a cassette. */
export const REELS = { left: 51 / 150, right: 99 / 150, y: 62 / 100 } as const;

export interface TapePiece {
  readonly from: Box;
  readonly to: Box;
}

/** The tape between the cassettes: from the right reel of each one to the left reel of the next one. */
export function tapePieces({ boxes, width, height }: RowLayout): readonly TapePiece[] {
  return boxes.slice(1).map((next, i) => {
    const box = boxes[i]!;
    return {
      from: { x: box.x + width * REELS.right, y: box.y + height * REELS.y },
      to: { x: next.x + width * REELS.left, y: next.y + height * REELS.y },
    };
  });
}

/**
 * The slot a touch points at: after every card whose middle is left of the touch.
 * `faceDownIndex` is the place of the face-down cassette in the row.
 */
export function slotAt(x: number, layout: RowLayout, faceDownIndex: number): number {
  return layout.boxes.filter((box, i) => i !== faceDownIndex && box.x + layout.width / 2 < x).length;
}

/** A tap this close to the side of a card, as a part of its width, means the space next to it. */
const SIDE = 0.12;

/** The open card a tap points at, or null when it is on the face-down cassette or between the cards. */
export function cardAt(x: number, y: number, layout: RowLayout, faceDownIndex: number): number | null {
  const { boxes, width, height } = layout;
  const index = boxes.findIndex(
    (box) => x >= box.x + width * SIDE && x <= box.x + width * (1 - SIDE) && y >= box.y && y <= box.y + height,
  );
  if (index === -1 || index === faceDownIndex) return null;
  return index < faceDownIndex ? index : index - 1;
}

/** Where the face-down cassette waits before the player chooses a slot. */
export function middleSlot(cardCount: number): number {
  return Math.ceil(cardCount / 2);
}
