import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { App } from '../src/App';

test('the app opens with its name and a button to start', () => {
  const html = renderToStaticMarkup(<App />);
  expect(html).toContain('CHARTED');
  expect(html).toContain('להתחיל משחק');
});
