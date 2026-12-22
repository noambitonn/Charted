import { useState } from 'react';
import {
  DEFAULT_TARGET,
  MAX_NAME_LENGTH,
  MAX_PLAYERS,
  MAX_TARGET,
  MIN_PLAYERS,
  MIN_TARGET,
  validateNames,
} from '../game/setup';

interface Props {
  initialNames?: readonly string[];
  initialTarget?: number;
  /** A message from outside the screen, for example a song pool that is too small. */
  error?: string | null;
  onStart: (names: string[], target: number) => void;
}

export function SetupScreen({ initialNames = ['', ''], initialTarget = DEFAULT_TARGET, error, onStart }: Props) {
  const [names, setNames] = useState<string[]>([...initialNames]);
  const [target, setTarget] = useState(initialTarget);
  const [tried, setTried] = useState(false);
  const nameError = validateNames(names);

  const setName = (index: number, value: string) =>
    setNames(names.map((name, i) => (i === index ? value : name)));

  const targets = Array.from({ length: MAX_TARGET - MIN_TARGET + 1 }, (_, i) => MIN_TARGET + i);

  return (
    <section>
      <h2>Players</h2>
      <ol className="names">
        {names.map((name, i) => (
          <li key={i}>
            <input
              type="text"
              value={name}
              maxLength={MAX_NAME_LENGTH}
              placeholder={`Player ${i + 1}`}
              aria-label={`Player ${i + 1} name`}
              onChange={(event) => setName(i, event.target.value)}
            />
            {names.length > MIN_PLAYERS && (
              <button type="button" className="secondary" onClick={() => setNames(names.filter((_, j) => j !== i))}>
                Remove
              </button>
            )}
          </li>
        ))}
      </ol>
      {names.length < MAX_PLAYERS && (
        <button type="button" className="secondary" onClick={() => setNames([...names, ''])}>
          Add player
        </button>
      )}

      <label className="target">
        Cards to win{' '}
        <select value={target} onChange={(event) => setTarget(Number(event.target.value))}>
          {targets.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </label>

      {tried && nameError && <p className="error">{nameError}</p>}
      {error && <p className="error">{error}</p>}

      <button
        type="button"
        className="primary"
        onClick={() => {
          setTried(true);
          if (!nameError) onStart(names, target);
        }}
      >
        Start
      </button>
    </section>
  );
}
