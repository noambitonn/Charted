import type { RevealState } from '../game/types';
import { Card } from './Timeline';

interface Props {
  state: RevealState;
  onNext: () => void;
}

export function RevealScreen({ state, onNext }: Props) {
  const { song, correct, players, currentPlayerIndex, target } = state;
  const player = players[currentPlayerIndex]!;
  return (
    <section>
      <h2 className={correct ? 'correct' : 'wrong'}>{correct ? 'Correct' : 'Wrong'}</h2>
      <div className="reveal">
        <span className="year">{song.year}</span>
        <span className="title"><bdi>{song.title}</bdi></span>
        <span className="artist"><bdi>{song.artist}</bdi></span>
      </div>
      <p>
        {player.name} has {player.timeline.length} of {target} cards.
      </p>
      <ol className="timeline">
        {player.timeline.map((card) => (
          <Card key={card.deezerTrackId} song={card} />
        ))}
      </ol>
      <button type="button" className="primary" onClick={onNext}>
        Next
      </button>
    </section>
  );
}
