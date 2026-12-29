import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { fullScreenWay, type Device } from '../src/ui/fullScreen';
import { HomeScreenGuide } from '../src/ui/HomeScreenGuide';
import { OpeningScreen } from '../src/ui/OpeningScreen';

const noop = () => {};
const iPhone: Device = {
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) Version/26.0 Mobile/15E148 Safari/604.1',
  touch: true,
  full: false,
  allowed: false,
};
const android: Device = { userAgent: 'Mozilla/5.0 (Linux; Android 16) Chrome/140 Mobile', touch: true, full: false, allowed: true };

test('an iPhone gets the guide, and another phone fills the screen from the button', () => {
  expect(fullScreenWay(iPhone)).toBe('home-screen');
  expect(fullScreenWay(android)).toBe('button');
});

test('nothing is offered when the screen is already full, on a computer, or when it is not allowed', () => {
  expect(fullScreenWay({ ...iPhone, full: true })).toBeNull();
  expect(fullScreenWay({ ...android, full: true })).toBeNull();
  expect(fullScreenWay({ ...android, touch: false })).toBeNull();
  expect(fullScreenWay({ ...android, allowed: false })).toBeNull();
});

test('the opening screen shows the button only when it is given one', () => {
  const opening = (onFullScreen?: () => void) =>
    renderToStaticMarkup(
      <OpeningScreen language="en" onStart={noop} onHowToPlay={noop} onSwitchLanguage={noop} onFullScreen={onFullScreen} />,
    );
  expect(opening(noop)).toContain('Full screen');
  expect(opening()).not.toContain('Full screen');
});

test('the guide has three steps, with a picture of the share button in the first', () => {
  const html = renderToStaticMarkup(<HomeScreenGuide language="en" onClose={noop} />);
  expect(html.match(/<li>/g)).toHaveLength(3);
  expect(html).toMatch(/<li>[^<]*Share[^<]*<svg/);
  expect(html).toContain('Add to Home Screen');
});
