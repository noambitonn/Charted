import { useState } from 'react';
import type { SoundStatus } from '../audio/player';
import { canLock } from '../game/game';
import type { PlacingState, Song } from '../game/types';
import { CassetteRow } from './CassetteRow';
import { middleSlot } from './rowLayout';
import { MainButton, ScoreStrip, Stage, type Score } from './Stage';
import { slotText, texts, type Language } from './text';
import { isPressKey, useKeys } from './useKeys';

/** Only what the turn screen may know. The hidden song is left out on purpose. */
export interface TurnView {
  readonly players: readonly Score[];
  readonly currentPlayerIndex: number;
  readonly target: number;
  readonly timeline: readonly Song[];
  readonly slot: number | null;
  readonly canLock: boolean;
}

export function turnView(state: PlacingState): TurnView {
  return {
    players: state.players.map(({ name, timeline }) => ({ name, cards: timeline.length })),
    currentPlayerIndex: state.currentPlayerIndex,
    target: state.target,
    timeline: state.players[state.currentPlayerIndex]!.timeline,
    slot: state.slot,
    canLock: canLock(state),
  };
}

export type KeyAction = { readonly type: 'lock' } | { readonly type: 'choose'; readonly slot: number };

/** What a key does on the turn screen of a computer. */
export function keyAction(key: string, view: Pick<TurnView, 'timeline' | 'slot' | 'canLock'>): KeyAction | null {
  if (isPressKey(key)) return view.canLock ? { type: 'lock' } : null;
  if (key !== 'ArrowLeft' && key !== 'ArrowRight') return null;
  const last = view.timeline.length;
  const from = view.slot ?? middleSlot(last);
  const slot = Math.min(last, Math.max(0, from + (key === 'ArrowLeft' ? -1 : 1)));
  return { type: 'choose', slot };
}

interface Props {
  view: TurnView;
  sound: SoundStatus;
  language?: Language;
  onPlay: () => void;
  onStop: () => void;
  onChoose: (slot: number) => void;
  onLock: () => void;
}

export function TurnScreen({ view, sound, language = 'he', onPlay, onStop, onChoose, onLock }: Props) {
  const text = texts[language];
  const [nudges, setNudges] = useState(0);
  const years = view.timeline.map((song) => song.year);

  useKeys((key) => {
    const action = keyAction(key, view);
    if (action?.type === 'lock') onLock();
    if (action?.type === 'choose') onChoose(action.slot);
    return action !== null;
  });

  return (
    <Stage language={language}>
      <ScoreStrip players={view.players} current={view.currentPlayerIndex} target={view.target} />
      <header className="turn-bar">
        <h2>
          {text.turnOf} <bdi>{view.players[view.currentPlayerIndex]!.name}</bdi>
        </h2>
        <button
          type="button"
          className="play"
          disabled={sound === 'loading'}
          onClick={(event) => {
            // After a mouse click, Enter goes back to locking the card.
            if (event.detail > 0) event.currentTarget.blur();
            if (sound === 'playing') onStop();
            else onPlay();
          }}
        >
          {text.play[sound]}
        </button>
        <p
          key={nudges}
          className={`where${sound === 'failed' ? ' failed' : ''}${nudges > 0 ? ' nudge' : ''}`}
          role="status"
        >
          {sound === 'failed' ? text.loadFailed : slotText(years, view.slot, text)}
        </p>
        <MainButton
          className="lock"
          waiting={!view.canLock}
          onClick={() => (view.canLock ? onLock() : setNudges(nudges + 1))}
        >
          {text.lock}
        </MainButton>
      </header>
      <CassetteRow timeline={view.timeline} slot={view.slot} label={text.timeline} onChoose={onChoose} />
    </Stage>
  );
}
