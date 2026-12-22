import { useState } from 'react';
import { placeholderSongs } from './data/placeholderSongs';
import { createGame, nextTurn, placeSong } from './game/game';
import { DEFAULT_TARGET } from './game/setup';
import type { GameState } from './game/types';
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
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const start = (names: string[], target: number) => {
    setSettings({ names, target });
    try {
      setGame(createGame(names, target, placeholderSongs, Math.random));
      setPlaying(false);
      setError(null);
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
        playing={playing}
        onPlay={() => setPlaying(true)}
        onPlace={(slot) => setGame(placeSong(game, slot))}
      />
    );
  } else if (game.phase === 'reveal') {
    screen = (
      <RevealScreen
        state={game}
        onNext={() => {
          setPlaying(false);
          setGame(nextTurn(game));
        }}
      />
    );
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
