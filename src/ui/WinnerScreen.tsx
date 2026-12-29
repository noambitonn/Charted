import { Fragment } from 'react';
import type { FinishedState } from '../game/types';
import { MiniCassette } from './Cassette';
import { DiscoLights } from './DiscoLights';
import { Named, Stage } from './Stage';
import { texts, type Language } from './text';

const SPARKLE_COLORS = ['#d9a441', '#7b1b1c', '#496c89', '#a9c0d4'];
const SPARKLES = Array.from({ length: 36 }, (_, i) => ({
  left: `${(i * 37 + 5) % 100}%`,
  top: `${(i * 53 + 11) % 100}%`,
  size: 8 + ((i * 5) % 9),
  color: SPARKLE_COLORS[i % SPARKLE_COLORS.length],
  // A negative delay starts each sparkle in the middle of its fall.
  duration: 6 + (i % 5),
  delay: -((i * 7) % 11),
}));

/** Small stars and paper strips that fall behind the results. */
function Sparkles() {
  return (
    <div className="sparkles" aria-hidden="true">
      {SPARKLES.map(({ left, top, size, color, duration, delay }, i) => (
        <span
          key={i}
          className={i % 3 === 0 ? 'strip' : 'star'}
          style={{
            left,
            top,
            width: size,
            height: size,
            background: color,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
          }}
        />
      ))}
    </div>
  );
}

interface Props {
  state: FinishedState;
  language?: Language;
  onPlayAgain: () => void;
  onNewGame: () => void;
}

export function WinnerScreen({ state, language = 'he', onPlayAgain, onNewGame }: Props) {
  const { winners, players, target } = state;
  const text = texts[language];
  const ranked = [...players].sort((a, b) => b.timeline.length - a.timeline.length);
  const isWinner = (name: string) => winners.some((winner) => winner.name === name);
  const deckRanOut = winners.every((winner) => winner.timeline.length < target);

  return (
    <Stage language={language} className="finished">
      <DiscoLights />
      <Sparkles />
      <div className="results">
        <h2>
          {winners.length === 1 ? (
            <Named phrase={text.wins} name={winners[0]!.name} />
          ) : (
            <>
              {text.tie}{' '}
              {winners.map(({ name }, i) => (
                <Fragment key={name}>
                  {i > 0 && ', '}
                  <bdi>{name}</bdi>
                </Fragment>
              ))}
            </>
          )}
        </h2>
        {deckRanOut && <p>{text.deckRanOut}</p>}
        <ol>
          {ranked.map(({ name, timeline }) => (
            <li key={name} className={isWinner(name) ? 'current' : undefined}>
              <b>{1 + ranked.filter((other) => other.timeline.length > timeline.length).length}.</b>
              <bdi>{name}</bdi> <span>{timeline.length}</span>
            </li>
          ))}
        </ol>
        <div className="buttons">
          <button type="button" className="main" onClick={onPlayAgain}>
            {text.playAgain}
          </button>
          <button type="button" className="quiet" onClick={onNewGame}>
            {text.newPlayers}
          </button>
        </div>
      </div>
      <div className="mixtapes">
        {winners.map(({ name, timeline }) => (
          <div key={name} className="mixtape">
            <h3>
              <Named phrase={text.mixtapeOf} name={name} />
            </h3>
            <div className="tapes" dir="ltr">
              {timeline.map((song) => (
                <MiniCassette key={song.deezerTrackId} year={song.year} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </Stage>
  );
}
