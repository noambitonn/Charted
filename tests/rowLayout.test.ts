import { describe, expect, test } from 'vitest';
import { middleSlot } from '../src/game/game';
import { cardAt, REELS, rowLayout, slotAt, tapePieces } from '../src/ui/rowLayout';

const WIDTH = 780;
const HEIGHT = 250;
const counts = Array.from({ length: 14 }, (_, i) => i + 2);

describe('rowLayout', () => {
  test('up to 6 cassettes stand in one straight row, and 7 or more in a zigzag', () => {
    expect(new Set(rowLayout(6, WIDTH, HEIGHT).boxes.map((box) => box.y)).size).toBe(1);
    const ys = rowLayout(7, WIDTH, HEIGHT).boxes.map((box) => box.y);
    expect(new Set(ys).size).toBe(2);
    ys.forEach((y, i) => expect(y).toBe(ys[i % 2]));
  });

  test.each(counts)('%i cassettes go from left to right, stay inside the area and never overlap', (count) => {
    const { boxes, width, height } = rowLayout(count, WIDTH, HEIGHT);
    expect(boxes).toHaveLength(count);
    boxes.forEach((a, i) => {
      expect(a.x).toBeGreaterThanOrEqual(0);
      expect(a.y).toBeGreaterThanOrEqual(0);
      expect(a.x + width).toBeLessThanOrEqual(WIDTH);
      expect(a.y + height).toBeLessThanOrEqual(HEIGHT);
      for (const b of boxes.slice(i + 1)) {
        expect(b.x).toBeGreaterThan(a.x);
        expect(b.x >= a.x + width || Math.abs(a.y - b.y) >= height).toBe(true);
      }
    });
  });
});

test.each([2, 6, 7, 11])('the tape of %i cassettes goes from the right reel of each one to the left reel of the next', (count) => {
  const layout = rowLayout(count, WIDTH, HEIGHT);
  const { boxes, width, height } = layout;
  const pieces = tapePieces(layout);
  expect(pieces).toHaveLength(count - 1);
  pieces.forEach(({ from, to }, i) => {
    expect((from.x - boxes[i]!.x) / width).toBeCloseTo(REELS.right);
    expect((from.y - boxes[i]!.y) / height).toBeCloseTo(REELS.y);
    expect((to.x - boxes[i + 1]!.x) / width).toBeCloseTo(REELS.left);
    expect((to.y - boxes[i + 1]!.y) / height).toBeCloseTo(REELS.y);
  });
});

describe('slotAt', () => {
  test.each([3, 10])('with %i cards, a touch on either half of a card chooses the slot on that side', (cards) => {
    for (let faceDown = 0; faceDown <= cards; faceDown++) {
      const layout = rowLayout(cards + 1, WIDTH, HEIGHT);
      for (let card = 0; card < cards; card++) {
        const box = layout.boxes[card < faceDown ? card : card + 1]!;
        expect(slotAt(box.x + layout.width * 0.4, layout, faceDown)).toBe(card);
        expect(slotAt(box.x + layout.width * 0.6, layout, faceDown)).toBe(card + 1);
      }
    }
  });

  test('a touch on the face-down cassette keeps its slot, and the edges choose the first and last slots', () => {
    const layout = rowLayout(5, WIDTH, HEIGHT);
    const middle = layout.boxes[2]!.x + layout.width / 2;
    expect(slotAt(middle, layout, 2)).toBe(2);
    expect(slotAt(0, layout, 2)).toBe(0);
    expect(slotAt(WIDTH, layout, 2)).toBe(4);
  });
});

test.each([3, 10])('with %i cards, a tap finds the card under it, and not the face-down cassette or a space', (cards) => {
  const faceDown = 1;
  const layout = rowLayout(cards + 1, WIDTH, HEIGHT);
  const { boxes, width, height } = layout;
  const middleOf = (index: number) => [boxes[index]!.x + width / 2, boxes[index]!.y + height / 2] as const;
  for (let card = 0; card < cards; card++) {
    expect(cardAt(...middleOf(card < faceDown ? card : card + 1), layout, faceDown)).toBe(card);
  }
  expect(cardAt(...middleOf(faceDown), layout, faceDown)).toBeNull();
  // The space next to the first card, and just inside its side.
  expect(cardAt(boxes[0]!.x + width + 5, middleOf(0)[1], layout, faceDown)).toBeNull();
  expect(cardAt(boxes[0]!.x + width - 5, middleOf(0)[1], layout, faceDown)).toBeNull();
});

test('the face-down cassette waits in the middle of the row', () => {
  expect([1, 2, 3, 4].map(middleSlot)).toEqual([1, 1, 2, 2]);
});
