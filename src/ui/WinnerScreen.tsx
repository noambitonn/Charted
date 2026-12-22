import type { FinishedState } from '../game/types';

interface Props {
  state: FinishedState;
  onPlayAgain: () => void;
  onNewGame: () => void;
}

function joinNames(names: readonly string[]): string {
  return names.length <= 1 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}

export function WinnerScreen({ state, onPlayAgain, onNewGame }: Props) {
  const names = state.winners.map((player) => player.name);
  return (
    <section>
      <h2>{names.length === 1 ? `${names[0]} wins!` : `${joinNames(names)} share the win!`}</h2>
      <ol className="scores">
        {[...state.players]
          .sort((a, b) => b.timeline.length - a.timeline.length)
          .map((player) => (
            <li key={player.name}>
              {player.name}: {player.timeline.length} cards
            </li>
          ))}
      </ol>
      <button type="button" className="primary" onClick={onPlayAgain}>
        Play again
      </button>
      <button type="button" className="secondary" onClick={onNewGame}>
        New players
      </button>
    </section>
  );
}
