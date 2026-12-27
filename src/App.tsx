import { useRef, useState } from 'react';
import songs from '../data/songs.json';
import { fetchPreview, Player, type SoundStatus, type StartResult } from './audio/player';
import { createGame, nextTurn, placeSong, skipSong } from './game/game';
import { DEFAULT_TARGET } from './game/setup';
import type { FinishedState, GameState, PlacingState } from './game/types';
import { RevealScreen } from './ui/RevealScreen';
import { SetupScreen } from './ui/SetupScreen';
import { TurnScreen, turnView } from './ui/TurnScreen';
import { WinnerScreen } from './ui/WinnerScreen';

interface Settings {
  names: string[];
  target: number;
}

export function App() {
  const [settings, setSettings] = useState<Settings>({ names: ['', ''], target: DEFAULT_TARGET });
  const [game, setGame] = useState<GameState | null>(null);
  const [sound, setSound] = useState<SoundStatus>('stopped');
  /** Whether the current song was heard. A card can be placed only after that. */
  const [heard, setHeard] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const playerRef = useRef<Player | null>(null);
  const player = () => (playerRef.current ??= new Player(new Audio(), fetchPreview, setSound));

  /** Shows the next state. A new turn starts playing its song right away. */
  const show = (state: PlacingState | FinishedState) => {
    setGame(state);
    setHeard(false);
    if (state.phase === 'placing') void afterStart(state, player().start(state.song.deezerTrackId));
    else player().stop();
  };

  const afterStart = async (state: PlacingState, starting: Promise<StartResult>) => {
    const result = await starting;
    if (result === 'started') setHeard(true);
    if (result === 'missing') show(skipSong(state));
  };

  const start = (names: string[], target: number) => {
    setSettings({ names, target });
    try {
      const state = createGame(names, target, songs, Math.random);
      setError(null);
      show(state);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  let screen;
  if (!game) {
    screen = <SetupScreen initialNames={settings.names} initialTarget={settings.target} error={error} onStart={start} />;
  } else if (game.phase === 'placing') {
    screen = (
      <TurnScreen
        view={turnView(game)}
        sound={sound}
        canPlace={heard}
        onPlay={() => void afterStart(game, player().replay())}
        onPlace={(slot) => setGame(placeSong(game, slot))}
      />
    );
  } else if (game.phase === 'reveal') {
    screen = <RevealScreen state={game} onNext={() => show(nextTurn(game))} />;
  } else {
    screen = (
      <WinnerScreen
        state={game}
        onPlayAgain={() => start(settings.names, settings.target)}
        onNewGame={() => setGame(null)}
      />
    );
  }

  return (
    <main>
      <h1>Charted</h1>
      {screen}
    </main>
  );
}
