import { expect, test } from 'vitest';
import { camera, CLOTH, matCassettes, matSize, seats, TABLE } from '../src/ui/tableLayout';

const COUNTS = [2, 3, 4, 5, 6, 7, 8];

test.each(COUNTS)('%i mats stay in the picture and never overlap', (count) => {
  const places = seats(count);
  const { width, height } = matSize(count);
  expect(places).toHaveLength(count);
  places.forEach(({ mat }, i) => {
    expect(mat.x - width / 2).toBeGreaterThanOrEqual(0);
    expect(mat.x + width / 2).toBeLessThanOrEqual(TABLE.width);
    expect(mat.y - height / 2).toBeGreaterThanOrEqual(0);
    expect(mat.y + height / 2).toBeLessThanOrEqual(TABLE.height);
    for (const other of places.slice(i + 1)) {
      expect(Math.abs(mat.x - other.mat.x) >= width || Math.abs(mat.y - other.mat.y) >= height).toBe(true);
    }
  });
});

test.each(COUNTS)('%i players sit around the table, outside the cloth', (count) => {
  for (const { person } of seats(count)) {
    const inside =
      person.x > CLOTH.x && person.x < CLOTH.x + CLOTH.width && person.y > CLOTH.y && person.y < CLOTH.y + CLOTH.height;
    expect(inside).toBe(false);
  }
});

test('the first player sits at the bottom, and the turns go around the table clockwise', () => {
  const [first, second, third, fourth] = seats(4);
  expect(first!.person.y).toBeGreaterThan(CLOTH.y + CLOTH.height);
  expect(second!.person.x).toBeLessThan(CLOTH.x);
  expect(third!.person.y).toBeLessThan(CLOTH.y);
  expect(fourth!.person.x).toBeGreaterThan(CLOTH.x + CLOTH.width);
});

test.each(COUNTS)('up to 15 cassettes fit on the mats of %i players', (count) => {
  const mat = matSize(count);
  for (let cards = 1; cards <= 15; cards++) {
    const { perRow, width } = matCassettes(cards, mat);
    expect(width).toBeGreaterThan(10);
    expect(perRow * (width + 3)).toBeLessThanOrEqual(mat.width);
    expect(Math.ceil(cards / perRow) * (width * 0.62 + 3)).toBeLessThanOrEqual(mat.height - 30);
  }
});

test('the camera shows the whole table, or comes closer to one seat', () => {
  expect(camera(null)).toContain('scale(1)');
  const views = seats(6).map(camera);
  expect(new Set(views).size).toBe(6);
  views.forEach((view) => expect(view).toContain('scale(1.6)'));
});
