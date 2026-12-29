export const TABLE = { width: 600, height: 390 } as const;
/** The checked cloth, inside the picture of the table. */
export const CLOTH = { x: 72, y: 82, width: 456, height: 226 } as const;

const CENTER = { x: TABLE.width / 2, y: TABLE.height / 2 };
const ZOOM = 1.6;
/** The space between a player and the near side of their mat. */
const REACH = 50;

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Seat {
  /** Where the player sits, outside the edge of the table. */
  readonly person: Point;
  /** How far the player is turned, in degrees. A player at the bottom faces up and is not turned. */
  readonly turn: number;
  /** The middle of the player's mat, on the table in front of them. */
  readonly mat: Point;
}

/** Mats get smaller when more players share the table. */
export function matSize(count: number): { width: number; height: number } {
  if (count <= 4) return { width: 138, height: 84 };
  if (count <= 6) return { width: 118, height: 78 };
  return { width: 96, height: 68 };
}

/** Pulls the seats from an ellipse towards the corners, because the table is a rectangle. */
const spread = (value: number) => Math.sign(value) * Math.sqrt(Math.abs(value));

/** Seats the players around the table, clockwise in turn order. The first one sits at the bottom, in the middle. */
export function seats(count: number): Seat[] {
  const size = matSize(count);
  // Seven players do not fit at equal angles, so they take eight places and leave the top one empty.
  const places = count === 7 ? 8 : count;
  return Array.from({ length: count }, (_, i) => {
    const angle = Math.PI / 2 + ((i + (count === 7 && i >= 4 ? 1 : 0)) * 2 * Math.PI) / places;
    const person = { x: CENTER.x + 262 * spread(Math.cos(angle)), y: CENTER.y + 150 * spread(Math.sin(angle)) };
    const away = Math.hypot(CENTER.x - person.x, CENTER.y - person.y);
    const forward = { x: (CENTER.x - person.x) / away, y: (CENTER.y - person.y) / away };
    const distance = REACH + (size.width / 2) * Math.abs(forward.x) + (size.height / 2) * Math.abs(forward.y);
    return {
      person,
      turn: (Math.atan2(forward.x, -forward.y) * 180) / Math.PI,
      mat: { x: person.x + forward.x * distance, y: person.y + forward.y * distance },
    };
  });
}

/** The biggest small cassettes that fit on a mat, and how many of them stand in one line. */
export function matCassettes(cards: number, mat: { width: number; height: number }) {
  let best = { perRow: cards, width: 0 };
  for (let perRow = 1; perRow <= cards; perRow++) {
    const rows = Math.ceil(cards / perRow);
    const width = Math.min(30, (mat.width - 12) / perRow - 3, ((mat.height - 34) / rows - 3) / 0.62);
    if (width > best.width) best = { perRow, width };
  }
  return best;
}

/** The CSS transform that shows the whole table, or one seat from close up. */
export function camera(seat: Seat | null): string {
  if (!seat) return 'translate(0px, 0px) scale(1)';
  const shift = (middle: number, size: number) =>
    Math.round(Math.min(0, Math.max(size - size * ZOOM, size / 2 - middle * ZOOM)));
  const x = shift((seat.person.x + seat.mat.x) / 2, TABLE.width);
  const y = shift((seat.person.y + seat.mat.y) / 2, TABLE.height);
  return `translate(${x}px, ${y}px) scale(${ZOOM})`;
}
