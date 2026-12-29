import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { OpeningScreen } from '../src/ui/OpeningScreen';
import { texts, type Language } from '../src/ui/text';
import { readLanguage } from '../src/ui/useLanguage';

const saved = (value: string | null) => readLanguage(() => ({ getItem: () => value }));

test('the app opens in Hebrew, and remembers English', () => {
  expect(saved(null)).toBe('he');
  expect(saved('something else')).toBe('he');
  expect(saved('en')).toBe('en');
  expect(
    readLanguage(() => {
      throw new Error('SecurityError');
    }),
  ).toBe('he');
});

const opening = (language: Language) =>
  renderToStaticMarkup(
    <OpeningScreen language={language} onStart={() => {}} onHowToPlay={() => {}} onSwitchLanguage={() => {}} />,
  );

test('the opening screen has a button to the other language, written in that language', () => {
  expect(opening('he')).toMatch(/<button[^>]*lang="en"[^>]*>EN</);
  expect(opening('en')).toMatch(/<button[^>]*lang="he"[^>]*>עב</);
});

test('both languages have the same texts, and none is empty', () => {
  const shape = (value: unknown): unknown =>
    typeof value === 'string'
      ? value.trim().length > 0
      : Array.isArray(value) && value.length === 2
        ? value.join('').trim().length > 0 // Around a name, one side can be empty.
      : typeof value === 'object' && value !== null
        ? Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, shape(inner)]))
        : typeof value;
  expect(shape(texts.en)).toEqual(shape(texts.he));
  expect(JSON.stringify(shape(texts.he))).not.toContain('false');
  expect(JSON.stringify(texts.en)).not.toMatch(/[\u0590-\u05ff]/);
});
