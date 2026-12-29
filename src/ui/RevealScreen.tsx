import { useRef } from 'react';
import { endsGame } from '../game/game';
import type { RevealState } from '../game/types';
import { BrokenCassette } from './BrokenCassette';
import { Cassette, FaceDownCassette } from './Cassette';
import { Row, useRowLayout } from './Row';
import { MainButton, Named, ScoreStrip, Stage } from './Stage';
import { texts, type Language } from './text';
import { isPressKey, useKeys } from './useKeys';

/** The answer covers the row after this long. The same times are in stage.css. */
const ANSWER_MS = { correct: 1000, wrong: 1500 } as const;

interface Props {
  state: RevealState;
  language?: Language;
  onNext: () => void;
}

export function RevealScreen({ state, language = 'he', onNext }: Props) {
  const { song, slot, correct, players, currentPlayerIndex, target } = state;
  const text = texts[language];
  const player = players[currentPlayerIndex]!;
  const nextPlayer = players[(currentPlayerIndex + 1) % players.length]!;
  const result = correct ? 'correct' : 'wrong';
  const others = correct ? player.timeline.filter((card) => card !== song) : player.timeline;
  const { ref, layout } = useRowLayout(others.length + 1);

  const shownAt = useRef(Date.now());
  useKeys((key) => {
    // The key that locked the card must not skip the answer.
    if (!isPressKey(key) || Date.now() - shownAt.current < ANSWER_MS[result]) return false;
    onNext();
    return true;
  });

  return (
    <Stage language={language}>
      <ScoreStrip
        players={players.map(({ name, timeline }) => ({ name, cards: timeline.length }))}
        current={currentPlayerIndex}
        target={target}
      />
      <header className="turn-bar">
        <h2>
          <Named phrase={text.turnOf} name={player.name} />
        </h2>
      </header>
      <Row
        ref={ref}
        timeline={others}
        layout={layout}
        aria-label={text.timeline}
        special={{
          index: slot,
          className: result,
          breaks: !correct,
          content: correct ? (
            <>
              <Cassette song={song} />
              <FaceDownCassette />
            </>
          ) : (
            <BrokenCassette />
          ),
        }}
      />
      <div className={`answer ${result}`} role="status">
        <div className="answer-card">
          <h2>
            {correct ? text.correct : text.wrong} <span className="released">{text.released(song.year)}</span>
          </h2>
          <p className="song"><bdi>{song.title}</bdi></p>
          <p className="singer"><bdi>{song.artist}</bdi></p>
          <MainButton onClick={onNext}>
            {endsGame(state) ? text.seeWinner : <Named phrase={text.turnOf} name={nextPlayer.name} />}
          </MainButton>
        </div>
      </div>
    </Stage>
  );
}
