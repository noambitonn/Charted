import type { SoundStatus } from '../audio/player';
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
  sound: SoundStatus;
  /** False until the player has heard the song. */
  canPlace: boolean;
  onPlay: () => void;
  onPlace: (slot: number) => void;
}

const PLAY_LABEL: Record<SoundStatus, string> = {
  loading: 'Loading the song…',
  playing: 'Play from the start',
  stopped: 'Play again',
  blocked: 'Play',
  failed: 'Try again',
};

function slotLabel(timeline: readonly Song[], slot: number): string {
  const before = timeline[slot - 1];
  const after = timeline[slot];
  if (!before) return `Before ${after!.year}`;
  if (!after) return `After ${before.year}`;
  return `Between ${before.year} and ${after.year}`;
}

export function TurnScreen({ view, sound, canPlace, onPlay, onPlace }: Props) {
  const { playerName, timeline } = view;
  return (
    <section>
      <h2>{playerName}'s turn</h2>
      <button type="button" className="primary" disabled={sound === 'loading'} onClick={onPlay}>
        {PLAY_LABEL[sound]}
      </button>
      {sound === 'failed' && <p className="error">The song could not be loaded. Check the internet connection and try again.</p>}

      <p>Where does this song go on your timeline?</p>
      <ol className="timeline">
        {timeline.map((song, i) => [
          <li key={`slot-${i}`} className="slot">
            <button type="button" data-slot={i} disabled={!canPlace} onClick={() => onPlace(i)}>
              {slotLabel(timeline, i)}
            </button>
          </li>,
          <Card key={song.deezerTrackId} song={song} />,
        ])}
        <li className="slot">
          <button type="button" data-slot={timeline.length} disabled={!canPlace} onClick={() => onPlace(timeline.length)}>
            {slotLabel(timeline, timeline.length)}
          </button>
        </li>
      </ol>
    </section>
  );
}
