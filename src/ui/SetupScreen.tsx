import { useState } from 'react';
import {
  DEFAULT_TARGET,
  MAX_NAME_LENGTH,
  MAX_PLAYERS,
  MAX_TARGET,
  MIN_PLAYERS,
  MIN_TARGET,
  nameProblem,
} from '../game/setup';
import { MiniCassette } from './Cassette';
import { Stage } from './Stage';
import { texts, type Language } from './text';

/** Years for the row of cassettes that shows how many are needed to win. */
const SAMPLE_YEARS = [1962, 1967, 1971, 1976, 1980, 1984, 1989, 1993, 1997, 2002, 2006, 2011, 2015, 2019, 2023];

interface Props {
  language?: Language;
  initialNames?: readonly string[];
  initialTarget?: number;
  /** A message from outside the screen, for example a song pool that is too small. */
  error?: string | null;
  onStart: (names: string[], target: number) => void;
  onHowToPlay: () => void;
  /** Goes back to the opening screen, with what was filled in so far. */
  onBack: (names: string[], target: number) => void;
}

export function SetupScreen({
  language = 'he',
  initialNames = ['', ''],
  initialTarget = DEFAULT_TARGET,
  error,
  onStart,
  onHowToPlay,
  onBack,
}: Props) {
  const text = texts[language];
  const [names, setNames] = useState<string[]>([...initialNames]);
  const [target, setTarget] = useState(initialTarget);
  const [tried, setTried] = useState(false);
  const problem = nameProblem(names);
  const message = tried && problem ? text.nameProblems[problem] : error;

  return (
    <Stage language={language} className="setup">
      <div className="who">
        <header>
          <button type="button" className="back" aria-label={text.back} onClick={() => onBack(names, target)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20 12H4M11 5 4 12 11 19" />
            </svg>
          </button>
          <h2>{text.whoPlays}</h2>
        </header>
        <ol className={names.length > 3 ? 'two-columns' : undefined}>
          {names.map((name, i) => (
            <li key={i}>
              <input
                type="text"
                value={name}
                maxLength={MAX_NAME_LENGTH}
                autoComplete="off"
                placeholder={text.nameOf(i + 1)}
                aria-label={text.nameOf(i + 1)}
                // An iPhone can leave the page shifted after its keyboard closes.
                onBlur={() => window.scrollTo(0, 0)}
                onChange={(event) => setNames(names.map((other, j) => (j === i ? event.target.value : other)))}
              />
              {names.length > MIN_PLAYERS && (
                <button
                  type="button"
                  className="remove"
                  aria-label={text.remove(name || text.nameOf(i + 1))}
                  onClick={() => setNames(names.filter((_, j) => j !== i))}
                >
                  ✕
                </button>
              )}
            </li>
          ))}
          {names.length < MAX_PLAYERS && (
            <li>
              <button type="button" className="add" onClick={() => setNames([...names, ''])}>
                {text.addPlayer}
              </button>
            </li>
          )}
        </ol>
        <p className="error" role="alert">
          {message}
        </p>
      </div>

      <div className="goal">
        <p id="goal-label">{text.howMany}</p>
        <div className="stepper" role="group" aria-labelledby="goal-label">
          <button type="button" aria-label={text.fewer} disabled={target <= MIN_TARGET} onClick={() => setTarget(target - 1)}>
            −
          </button>
          <output>{target}</output>
          <button type="button" aria-label={text.more} disabled={target >= MAX_TARGET} onClick={() => setTarget(target + 1)}>
            +
          </button>
          <span>{text.withStartingCard}</span>
        </div>
        <div className="tapes" dir="ltr" aria-hidden="true">
          {SAMPLE_YEARS.slice(0, target).map((year) => (
            <MiniCassette key={year} year={year} />
          ))}
        </div>
        <p className="listening">
          <b>{text.howToListen}</b> {text.listening}
        </p>
        <div className="buttons">
          <button
            type="button"
            className="main"
            onClick={() => {
              setTried(true);
              if (!problem) onStart(names, target);
            }}
          >
            {text.letsPlay}
          </button>
          <button type="button" className="quiet" onClick={onHowToPlay}>
            {text.howToPlay}
          </button>
        </div>
      </div>
    </Stage>
  );
}
