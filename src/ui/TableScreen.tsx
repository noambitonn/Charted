import { useEffect, useRef, useState } from 'react';
import type { Player } from '../game/types';
import { MainButton, Stage } from './Stage';
import { Table } from './Table';
import { texts, type Language } from './text';
import { isPressKey, useKeys } from './useKeys';

/** The turn change: the last player, the whole table, the next player, and then the turn starts. */
export type Step = 'last' | 'whole' | 'next' | 'arrived';

const TIMES: readonly (readonly [Step, number])[] = [
  ['whole', 100],
  ['next', 1200],
  ['arrived', 2200],
];
const TURN_STARTS = 3700;

/** The draw before the first turn: the mark jumps between the players, slower each time, and stops on the first one. */
function drawTimes(players: number): number[] {
  const jumps = players <= 3 ? players * 2 : players;
  let time = 300;
  return Array.from({ length: jumps }, (_, i) => (time += 170 * 1.12 ** i));
}

interface Props {
  players: readonly Player[];
  currentPlayerIndex: number;
  /** The player who just played, or null before the first turn. */
  lastPlayerIndex: number | null;
  language?: Language;
  initialStep?: Step;
  /** Starts the turn: by a tap before the first turn, and by itself after that. */
  onStart: () => void;
}

export function TableScreen({
  players,
  currentPlayerIndex,
  lastPlayerIndex,
  language = 'he',
  initialStep = 'last',
  onStart,
}: Props) {
  const text = texts[language];
  const first = lastPlayerIndex === null;
  const [step, setStep] = useState<Step>(first ? 'whole' : initialStep);
  const [jumps, setJumps] = useState(0);
  const count = players.length;
  const startRef = useRef(onStart);
  startRef.current = onStart;

  useEffect(() => {
    if (first) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setStep('arrived');
        return;
      }
      const times = drawTimes(count);
      const draw = times.map((time, i) => setTimeout(() => setJumps(i + 1), time));
      draw.push(setTimeout(() => setStep('arrived'), times.at(-1)! + 600));
      return () => draw.forEach(clearTimeout);
    }
    const timers = TIMES.map(([next, time]) => setTimeout(() => setStep(next), time));
    timers.push(setTimeout(() => startRef.current(), TURN_STARTS));
    return () => timers.forEach(clearTimeout);
  }, [first, count]);

  useKeys((key) => {
    if (!first || step !== 'arrived' || !isPressKey(key)) return false;
    onStart();
    return true;
  });

  const arrived = step === 'arrived';
  const moved = step === 'next' || arrived;
  const marked = moved ? currentPlayerIndex : first ? jumps % count : lastPlayerIndex;

  return (
    <Stage language={language} className="at-table">
      <Table
        players={players}
        current={marked}
        closeUp={step === 'whole' ? null : marked}
        label={text.table}
      />
      <div className={first && !arrived ? 'order drawing' : 'order'} role="status">
        <p className="order-head">{first ? text.picked : arrived ? text.turnOf : text.turnOrder}</p>
        {(first || arrived) && <h2><bdi>{players[currentPlayerIndex]!.name}</bdi></h2>}
        <ol>
          {players.map(({ name }, i) => (
            <li key={name} className={i === marked ? 'current' : undefined}>
              <b>{i + 1}</b> <bdi>{name}</bdi>
            </li>
          ))}
        </ol>
        {first && <MainButton onClick={onStart}>{text.ready}</MainButton>}
        {!first && <p className={arrived ? 'starts' : 'starts later'}>{text.startsNow}</p>}
      </div>
    </Stage>
  );
}
