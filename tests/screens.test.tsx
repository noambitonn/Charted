import type { ComponentProps } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import type { SoundStatus } from '../src/audio/player';
import type { FinishedState, PlacingState, Player, RevealState } from '../src/game/types';
import { HowToPlay } from '../src/ui/HowToPlay';
import { RevealScreen } from '../src/ui/RevealScreen';
import { SetupScreen } from '../src/ui/SetupScreen';
import { TableScreen, type Step } from '../src/ui/TableScreen';
import { texts, type Language } from '../src/ui/text';
import { OpeningScreen } from '../src/ui/OpeningScreen';
import { keyAction, TurnScreen, turnView } from '../src/ui/TurnScreen';
import { WinnerScreen } from '../src/ui/WinnerScreen';
import { song, songs } from './helpers';

const noop = () => {};

function player(name: string, ...years: number[]): Player {
  return { name, timeline: years.map((year, i) => song(1000 + i, year)) };
}

const hidden = { deezerTrackId: 7, title: 'Secret Title', artist: 'Secret Artist', year: 1987 };

const placing: PlacingState = {
  phase: 'placing',
  players: [player('Ann', 1970, 1999), player('Ben', 1990)],
  target: 10,
  currentPlayerIndex: 0,
  deck: songs(5),
  song: hidden,
  slot: null,
  songStarted: false,
};

describe('SetupScreen', () => {
  const setup = (props: Partial<ComponentProps<typeof SetupScreen>> = {}) =>
    renderToStaticMarkup(<SetupScreen language="en" onStart={noop} onHowToPlay={noop} onBack={noop} {...props} />);
  const inputs = (html: string) => html.match(/<input[^>]*type="text"/g);

  test('has a button back to the opening screen', () => {
    expect(setup()).toContain('aria-label="Back"');
  });

  test('starts with two name fields and the default target of 10', () => {
    expect(inputs(setup())).toHaveLength(2);
    expect(setup()).toContain('<output>10</output>');
    expect(setup().match(/cassette mini/g)).toHaveLength(10);
  });

  test('two players cannot be removed, and a ninth cannot be added', () => {
    expect(setup()).not.toContain('Remove');
    expect(setup()).toContain('Add a player');
    const full = setup({ initialNames: Array(8).fill('') });
    expect(inputs(full)).toHaveLength(8);
    expect(full).toContain('Remove');
    expect(full).not.toContain('Add a player');
  });

  test('the target stops at 5 and at 15', () => {
    expect(setup({ initialTarget: 5 })).toMatch(/aria-label="Fewer" disabled/);
    expect(setup({ initialTarget: 15 })).toMatch(/aria-label="More" disabled/);
    expect(setup()).not.toContain('disabled');
  });

  test('shows a message it is given, such as a song pool that is too small', () => {
    expect(setup({ error: 'Too few songs' })).toContain('Too few songs');
  });
});

test('the rules are explained in both languages, step by step', () => {
  expect(texts.he.rules).toHaveLength(texts.en.rules.length);
  const html = renderToStaticMarkup(<HowToPlay language="en" onClose={noop} />);
  for (const rule of texts.en.rules) expect(html).toContain(rule.replaceAll("'", '&#x27;'));
});

const turnScreen = (sound: SoundStatus, overrides: Partial<PlacingState> = {}, language: Language = 'en') =>
  renderToStaticMarkup(
    <TurnScreen
      view={turnView({ ...placing, ...overrides })}
      sound={sound}
      language={language}
      onPlay={noop}
      onStop={noop}
      onChoose={noop}
      onLock={noop}
    />,
  );

const lockButton = (html: string) => html.match(/<button[^>]*class="main lock"[^>]*>/)![0];

describe('TurnScreen', () => {
  test('shows whose turn it is, every card of that player and how many cards everyone has', () => {
    const html = turnScreen('playing');
    expect(html).toContain('<bdi>Ann</bdi>&#x27;s turn');
    expect(html.match(/data-card=/g)).toHaveLength(2);
    expect(html).toContain('1970');
    expect(html).toContain('1999');
    expect(html).toContain('2/10');
    expect(html).toContain('1/10');
  });

  test('lock is available once the song was heard, even if the card was not moved', () => {
    expect(lockButton(turnScreen('loading', { slot: 1 }))).toContain('disabled');
    expect(lockButton(turnScreen('playing', { songStarted: true }))).not.toContain('disabled');
    expect(lockButton(turnScreen('playing', { songStarted: true, slot: 1 }))).not.toContain('disabled');
  });

  test.each([
    [null, 'Where does this song go?'],
    [0, 'Before 1970'],
    [1, 'Between 1970 and 1999'],
    [2, 'After 1999'],
  ])('slot %s is described as "%s"', (slot, text) => {
    expect(turnScreen('playing', { slot })).toContain(text);
  });

  test('the face-down card is held above the row until it is moved', () => {
    expect(turnScreen('playing')).toContain('class="place waiting"');
    const chosen = turnScreen('playing', { slot: 1 });
    expect(chosen).toContain('class="place chosen"');
    expect(chosen).not.toContain('waiting');
  });

  test('is shown in Hebrew from right to left, with the years still from left to right', () => {
    const html = turnScreen('playing', { slot: 1 }, 'he');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('נעול');
    expect(html).toContain('בין 1970 ל-1999');
    expect(html).toMatch(/class="row" dir="ltr"/);
  });

  test('says when the song could not be loaded and offers to try again', () => {
    const html = turnScreen('failed');
    expect(html).toContain('Check your internet connection');
    expect(html).toContain('Try again');
  });

  test('the play button stops the song while it plays', () => {
    expect(turnScreen('playing')).toContain('Stop');
    expect(turnScreen('stopped')).toContain('Replay');
  });

  test('shows the tape only in a zigzag', () => {
    const many = [player('Ann', 1961, 1972, 1983, 1994, 2005, 2016), player('Ben', 1990)];
    expect(turnScreen('playing')).not.toContain('class="tape"');
    expect(turnScreen('playing', { players: many })).toContain('class="tape"');
  });

  test('shows nothing about tokens', () => {
    expect(turnScreen('playing')).not.toMatch(/token/i);
    expect(turnScreen('playing', {}, 'he')).not.toContain('טוקן');
  });

  test('the turn screen never receives the hidden song', () => {
    const view = turnView(placing);
    const text = JSON.stringify(view) + turnScreen('playing', { songStarted: true, slot: 1 });
    expect(text).not.toContain('Secret Title');
    expect(text).not.toContain('Secret Artist');
    expect(text).not.toContain('1987');
  });
});

describe('keyAction', () => {
  const view = (overrides: Partial<PlacingState> = {}) => turnView({ ...placing, songStarted: true, ...overrides });

  test('Enter and Space lock the card, but only when locking is allowed', () => {
    for (const key of ['Enter', ' ']) {
      expect(keyAction(key, view({ slot: 1 }))).toEqual({ type: 'lock' });
      expect(keyAction(key, view())).toEqual({ type: 'lock' });
      expect(keyAction(key, view({ slot: 1, songStarted: false }))).toBeNull();
    }
  });

  test('the arrow keys move the slot and stop at the ends', () => {
    expect(keyAction('ArrowLeft', view({ slot: 1 }))).toEqual({ type: 'choose', slot: 0 });
    expect(keyAction('ArrowRight', view({ slot: 1 }))).toEqual({ type: 'choose', slot: 2 });
    expect(keyAction('ArrowLeft', view({ slot: 0 }))).toEqual({ type: 'choose', slot: 0 });
    expect(keyAction('ArrowRight', view({ slot: 2 }))).toEqual({ type: 'choose', slot: 2 });
  });

  test('other keys do nothing', () => {
    expect(keyAction('a', view({ slot: 1 }))).toBeNull();
  });
});

const reveal = (overrides: Partial<RevealState> = {}): RevealState => ({
  phase: 'reveal',
  players: [{ name: 'Ann', timeline: [song(1, 1970), hidden, song(2, 1999)] }, player('Ben', 1990)],
  target: 10,
  currentPlayerIndex: 0,
  deck: songs(5),
  song: hidden,
  slot: 1,
  correct: true,
  ...overrides,
});
const wrong = { correct: false, players: placing.players };

const revealScreen = (state: RevealState, language: Language = 'en') =>
  renderToStaticMarkup(<RevealScreen state={state} language={language} onNext={noop} />);

describe('RevealScreen', () => {
  test('shows the song with Correct after a right placement', () => {
    const html = revealScreen(reveal());
    expect(html).toContain('Secret Title');
    expect(html).toContain('Secret Artist');
    expect(html).toContain('Released in 1987');
    expect(html).toContain('Correct');
    expect(html).not.toContain('Wrong');
  });

  test('shows Wrong after a wrong placement', () => {
    const html = revealScreen(reveal(wrong));
    expect(html).toContain('Wrong');
    expect(html).toContain('Released in 1987');
  });

  test('only a wrong placement breaks the cassette in two', () => {
    expect(revealScreen(reveal(wrong)).match(/class="half (left|right)"/g)).toHaveLength(2);
    expect(revealScreen(reveal())).not.toContain('class="half');
  });

  test('every card appears once in the row, and the new one has its own place', () => {
    for (const state of [reveal(), reveal(wrong)]) {
      const html = revealScreen(state);
      expect(html.match(/data-card=/g)).toHaveLength(2);
      expect(html.match(/class="place (correct|wrong)"/g)).toHaveLength(1);
    }
  });

  test('the button leads to the next player', () => {
    expect(revealScreen(reveal())).toContain('<bdi>Ben</bdi>&#x27;s turn');
    expect(revealScreen(reveal({ currentPlayerIndex: 1 }))).toContain('<bdi>Ann</bdi>&#x27;s turn<kbd');
  });

  test('after the winning card, or when no song is left, the button leads to the winner', () => {
    for (const state of [reveal({ target: 3 }), reveal({ deck: [] })]) {
      const html = revealScreen(state);
      expect(html).toContain('See who won');
      expect(html).not.toContain('<bdi>Ben</bdi>&#x27;s turn');
    }
  });
});

describe('TableScreen', () => {
  const trio = [player('Ann', 1970), player('Ben', 1990), player('Cat', 2001)];
  const table = (last: number | null, step?: Step, language: Language = 'en') =>
    renderToStaticMarkup(
      <TableScreen
        players={trio}
        currentPlayerIndex={last === null ? 0 : last + 1}
        lastPlayerIndex={last}
        initialStep={step}
        language={language}
        onStart={noop}
      />,
    );
  const marked = (html: string) => html.match(/<li class="current"><b>(\d)<\/b> <bdi>(\w+)/)!.slice(1);

  test('before the first turn it shows who was picked, with a button to start', () => {
    const html = table(null);
    expect(html).toContain('First up');
    expect(html).toContain('Ready, let&#x27;s go');
    expect(marked(html)).toEqual(['1', 'Ann']);
    expect(table(null, undefined, 'he')).toContain('מוכנים, להתחיל');
  });

  test('the mark in the numbered list moves from the last player to the next one', () => {
    expect(marked(table(0, 'last'))).toEqual(['1', 'Ann']);
    expect(marked(table(0, 'whole'))).toEqual(['1', 'Ann']);
    expect(marked(table(0, 'next'))).toEqual(['2', 'Ben']);
    expect(marked(table(0, 'arrived'))).toEqual(['2', 'Ben']);
  });

  test('between turns there is no button, because the turn starts by itself', () => {
    const html = table(0, 'arrived');
    expect(html).not.toContain('<button');
    expect(html).toContain('Starting now');
  });
});

describe('WinnerScreen', () => {
  const winner = (state: Partial<FinishedState>, language: Language = 'en') =>
    renderToStaticMarkup(
      <WinnerScreen
        state={{ phase: 'finished', players: placing.players, target: 2, winners: [placing.players[0]!], ...state }}
        language={language}
        onPlayAgain={noop}
        onNewGame={noop}
      />,
    );

  test('names a single winner and shows all of their cards', () => {
    const html = winner({});
    expect(html).toContain('<bdi>Ann</bdi> wins!');
    expect(html.match(/cassette mini/g)).toHaveLength(2);
    expect(html).not.toContain('ran out');
  });

  test('shows the hand with the disco ball and two cones of light, hidden from screen readers', () => {
    const html = winner({});
    expect(html).toMatch(/class="disco-lights"[^>]*aria-hidden="true"/);
    expect(html).toContain('hand-disco');
    expect(html.match(/class="cone"/g)).toHaveLength(2);
  });

  test('names shared winners when the deck ran out on a tie', () => {
    const html = winner({ target: 10, winners: placing.players });
    expect(html).toContain('It&#x27;s a tie! <bdi>Ann</bdi>, <bdi>Ben</bdi>');
    expect(html).toContain('ran out');
  });
});

test('no screen shows anything about tokens', () => {
  const html = [
    revealScreen(reveal(), 'he') + revealScreen(reveal(wrong), 'en'),
    ...(['he', 'en'] as const).map((language) => Object.values(texts[language]).join()),
  ].join();
  expect(html).not.toMatch(/token|טוקן/i);
});

describe('OpeningScreen', () => {
  const opening = (onContinue?: () => void) =>
    renderToStaticMarkup(<OpeningScreen language="en" onContinue={onContinue} onStart={noop} onHowToPlay={noop} onSwitchLanguage={noop} />);

  test('offers to start a game and to read the rules', () => {
    expect(opening()).toContain('Start a game');
    expect(opening()).toContain('How to play');
    expect(opening()).not.toContain('Continue');
  });

  test('offers to continue a saved game or start a new one', () => {
    expect(opening(noop)).toMatch(/class="main">New game</);
    expect(opening(noop)).toMatch(/class="quiet">Continue</);
    expect(opening(noop)).toContain('How to play');
    expect(opening(noop)).not.toContain('Start a game');
  });
});
