import { useEffect, useRef, useState } from 'react';
import songs from '../data/songs.json';
import { fetchPreview, Player, type SoundStatus, type StartResult } from './audio/player';
import { chooseSlot, createGame, lockCard, markSongStarted, nextTurn, skipSong } from './game/game';
import { recentSongs, rememberNewGame, rememberSongs } from './game/recentSongs';
import { loadGame, saveGame, type SavedGame } from './game/savedGame';
import { DEFAULT_TARGET } from './game/setup';
import type { FinishedState, GameState, PlacingState, RevealState } from './game/types';
import { fillScreen, useFullScreenWay } from './ui/fullScreen';
import { HomeScreenGuide } from './ui/HomeScreenGuide';
import { HowToPlay } from './ui/HowToPlay';
import { OpeningScreen } from './ui/OpeningScreen';
import { RevealScreen } from './ui/RevealScreen';
import { SetupScreen } from './ui/SetupScreen';
import { TableScreen } from './ui/TableScreen';
import { TurnScreen, turnView } from './ui/TurnScreen';
import { useLanguage } from './ui/useLanguage';
import { WinnerScreen } from './ui/WinnerScreen';

interface Settings {
  names: string[];
  target: number;
}

/** The table is shown before every turn. `from` is the player who just played, or null at the start of a game. */
interface TurnChange {
  from: number | null;
}

const storage = () => window.localStorage;

export function App() {
  const { language, switchLanguage } = useLanguage();
  const [saved, setSaved] = useState(() => loadGame(storage));
  const [settings, setSettings] = useState<Settings>(saved?.settings ?? { names: ['', ''], target: DEFAULT_TARGET });
  const [game, setGame] = useState<GameState | null>(null);
  const [turnChange, setTurnChange] = useState<TurnChange | null>(null);
  const [sound, setSound] = useState<SoundStatus>('stopped');
  const [error, setError] = useState<string | null>(null);
  const [opened, setOpened] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const fullScreen = useFullScreenWay();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (game) saveGame(storage, { game, settings, turnChange });
  }, [game, settings, turnChange]);

  useEffect(() => {
    if (game) rememberSongs(storage, game, songs);
  }, [game]);

  const playerRef = useRef<Player | null>(null);
  const player = () => (playerRef.current ??= new Player(new Audio(), fetchPreview, setSound));

  const listen = async (state: PlacingState, starting: Promise<StartResult>) => {
    const result = await starting;
    if (result === 'started') setGame((current) => current && markSongStarted(current, state.song));
    if (result === 'missing') {
      const next: PlacingState | FinishedState = skipSong(state);
      setGame(next);
      if (next.phase === 'placing') startSong(next);
      else player().stop();
    }
  };

  const startSong = (state: PlacingState) => void listen(state, player().start(state.song.deezerTrackId));

  const startGame = (names: string[], target: number) => {
    setSettings({ names, target });
    try {
      setGame(createGame(names, target, songs, Math.random, recentSongs(storage)));
      rememberNewGame(storage);
      setTurnChange({ from: null });
      setSaved(null);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  /** Continues from the same point. The tap that calls it also lets the browser play sound. */
  const continueGame = ({ game: state, settings: chosen, turnChange: change }: SavedGame) => {
    setOpened(true);
    setSaved(null);
    setSettings(chosen);
    setGame(state);
    setTurnChange(change);
    if (state.phase !== 'placing') return;
    if (change) player().unlock();
    else startSong(state);
  };

  const startTurn = (state: PlacingState) => {
    setTurnChange(null);
    startSong(state);
  };

  const leaveReveal = (state: RevealState) => {
    const next = nextTurn(state);
    player().stop();
    if (next.phase === 'placing') {
      // The song starts only after the table, so the sound is unlocked during this tap.
      player().unlock();
      setTurnChange({ from: state.currentPlayerIndex });
    }
    setGame(next);
  };

  if (!game) {
    const openRules = () => setShowRules(true);
    return (
      <>
        {opened ? (
          <SetupScreen
            language={language}
            initialNames={settings.names}
            initialTarget={settings.target}
            error={error}
            onStart={startGame}
            onHowToPlay={openRules}
            onBack={(names, target) => {
              setSettings({ names, target });
              setError(null);
              setOpened(false);
            }}
          />
        ) : (
          <OpeningScreen
            language={language}
            onContinue={saved ? () => continueGame(saved) : undefined}
            onStart={() => setOpened(true)}
            onHowToPlay={openRules}
            onSwitchLanguage={switchLanguage}
            onFullScreen={fullScreen ? () => (fullScreen === 'button' ? fillScreen() : setShowGuide(true)) : undefined}
          />
        )}
        {showRules && <HowToPlay language={language} onClose={() => setShowRules(false)} />}
        {showGuide && <HomeScreenGuide language={language} onClose={() => setShowGuide(false)} />}
      </>
    );
  }
  if (game.phase === 'finished') {
    return (
      <WinnerScreen
        language={language}
        state={game}
        onPlayAgain={() => startGame(settings.names, settings.target)}
        onNewGame={() => setGame(null)}
      />
    );
  }
  if (game.phase === 'reveal') return <RevealScreen language={language} state={game} onNext={() => leaveReveal(game)} />;
  if (turnChange) {
    return (
      <TableScreen
        language={language}
        players={game.players}
        currentPlayerIndex={game.currentPlayerIndex}
        lastPlayerIndex={turnChange.from}
        onStart={() => startTurn(game)}
      />
    );
  }
  return (
    <TurnScreen
      language={language}
      view={turnView(game)}
      sound={sound}
      onPlay={() => void listen(game, player().replay())}
      onStop={() => player().pause()}
      onChoose={(slot) => setGame((current) => current && chooseSlot(current, slot))}
      onLock={() => setGame((current) => current && lockCard(current))}
    />
  );
}
