import type { PlacingState, Song } from '../game/types';
import { Card } from './Timeline';

/** Only what the turn screen may know. The hidden song is left out on purpose. */
export interface TurnView {
  readonly playerName: string;
  readonly timeline: readonly Song[];
}

export function turnView(state: PlacingState): TurnView {
  const player = state.players[state.currentPlayerIndex]!;
  return { playerName: player.name, timeline: player.timeline };
}

interface Props {
  view: TurnView;
  /** Set once the player has tapped Play. */
  playing?: boolean;
  onPlay: () => void;
  onPlace: (slot: number) => void;
}

function slotLabel(timeline: readonly Song[], slot: number): string {
  const before = timeline[slot - 1];
  const after = timeline[slot];
  if (!before) return `Before ${after!.year}`;
  if (!after) return `After ${before.year}`;
  return `Between ${before.year} and ${after.year}`;
}

export function TurnScreen({ view, playing = false, onPlay, onPlace }: Props) {
  const { playerName, timeline } = view;
  return (
    <section>
      <h2>{playerName}'s turn</h2>
      <button type="button" className="primary" onClick={onPlay}>
        Play
      </button>
      {playing && <p className="note">Placeholder: the song preview will play here once the Deezer step is built.</p>}

      <p>Where does this song go on your timeline?</p>
      <ol className="timeline">
        {timeline.map((song, i) => [
          <li key={`slot-${i}`} className="slot">
            <button type="button" data-slot={i} onClick={() => onPlace(i)}>
              {slotLabel(timeline, i)}
            </button>
          </li>,
          <Card key={song.deezerTrackId} song={song} />,
        ])}
        <li className="slot">
          <button type="button" data-slot={timeline.length} onClick={() => onPlace(timeline.length)}>
            {slotLabel(timeline, timeline.length)}
          </button>
        </li>
      </ol>
    </section>
  );
}
