import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import type { SoundStatus } from '../src/audio/player';
import type { FinishedState, PlacingState, Player, RevealState } from '../src/game/types';
import { RevealScreen } from '../src/ui/RevealScreen';
import { SetupScreen } from '../src/ui/SetupScreen';
import { TurnScreen, turnView } from '../src/ui/TurnScreen';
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
};

describe('SetupScreen', () => {
  test('starts with two name fields and the default target of 10', () => {
    const html = renderToStaticMarkup(<SetupScreen onStart={noop} />);
    expect(html.match(/<input[^>]*type="text"/g)).toHaveLength(2);
    expect(html).toContain('value="10"');
  });

  test('shows a message it is given, such as a song pool that is too small', () => {
    const html = renderToStaticMarkup(<SetupScreen onStart={noop} error="Too few songs" />);
    expect(html).toContain('Too few songs');
  });
});

const turnScreen = (sound: SoundStatus, canPlace: boolean) =>
  renderToStaticMarkup(
    <TurnScreen view={turnView(placing)} sound={sound} canPlace={canPlace} onPlay={noop} onPlace={noop} />,
  );

describe('TurnScreen', () => {
  test('shows whose turn it is and one place button for every gap in the timeline', () => {
    const html = turnScreen('playing', true);
    expect(html).toContain('Ann');
    expect(html.match(/data-slot=/g)).toHaveLength(3);
    expect(html).not.toContain('disabled');
  });

  test('a card cannot be placed before the song was heard', () => {
    const html = turnScreen('loading', false);
    expect(html.match(/data-slot="\d" disabled/g)).toHaveLength(3);
  });

  test('says when the song could not be loaded and offers to try again', () => {
    const html = turnScreen('failed', false);
    expect(html).toContain('could not be loaded');
    expect(html).toContain('Try again');
  });

  test('the turn screen never receives the hidden song', () => {
    const view = turnView(placing);
    const text = JSON.stringify(view) + turnScreen('playing', true);
    expect(text).not.toContain('Secret Title');
    expect(text).not.toContain('Secret Artist');
    expect(text).not.toContain('1987');
  });
});

describe('RevealScreen', () => {
  const reveal = (correct: boolean): RevealState => ({ ...placing, phase: 'reveal', correct });

  test('shows the song with Correct after a right placement', () => {
    const html = renderToStaticMarkup(<RevealScreen state={reveal(true)} onNext={noop} />);
    expect(html).toContain('Secret Title');
    expect(html).toContain('Secret Artist');
    expect(html).toContain('1987');
    expect(html).toContain('Correct');
  });

  test('shows Wrong after a wrong placement', () => {
    expect(renderToStaticMarkup(<RevealScreen state={reveal(false)} onNext={noop} />)).toContain('Wrong');
  });
});

describe('WinnerScreen', () => {
  const finished = (winners: Player[]): FinishedState => ({
    phase: 'finished',
    players: placing.players,
    target: 10,
    winners,
  });

  test('names a single winner', () => {
    const html = renderToStaticMarkup(<WinnerScreen state={finished([placing.players[0]!])} onPlayAgain={noop} onNewGame={noop} />);
    expect(html).toContain('Ann wins');
  });

  test('names shared winners when the deck ran out on a tie', () => {
    const html = renderToStaticMarkup(<WinnerScreen state={finished([...placing.players])} onPlayAgain={noop} onNewGame={noop} />);
    expect(html).toContain('Ann and Ben share the win');
  });
});
