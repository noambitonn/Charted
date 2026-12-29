/** The size the screens are designed for. Bigger screens show the same design, enlarged. */
const DESIGN = { width: 844, height: 390 } as const;
/** Room above an upright frame for the hint to turn the phone. */
const HINT = 48;

export interface Frame {
  readonly width: number;
  readonly height: number;
  readonly scale: number;
}

/** The biggest wide frame that fits in the space. Small phones use all of their screen, without shrinking the buttons. */
export function frameIn(width: number, height: number): Frame {
  if (height > width) return { width, height: Math.min(height - HINT, width * 1.6), scale: 1 };
  const scale = Math.max(1, Math.min(width / DESIGN.width, height / DESIGN.height));
  return {
    width: Math.min(width / scale, DESIGN.width * 1.08),
    height: Math.min(height / scale, DESIGN.height),
    scale,
  };
}
