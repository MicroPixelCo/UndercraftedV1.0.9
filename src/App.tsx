import { useState } from 'react';
import MainMenu from './components/MainMenu';
import GameCanvas from './components/GameCanvas';
import { GameSettings, DEFAULT_SETTINGS } from './game/engine';

type Screen = 'menu' | 'game';

export default function App() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [seed, setSeed] = useState<number | undefined>(undefined);
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);

  const handlePlay = (s?: number, gs?: GameSettings) => {
    setSeed(s);
    if (gs) setSettings(gs);
    setScreen('game');
  };

  const handleQuit = () => {
    setScreen('menu');
  };

  return (
    <>
      {screen === 'menu' && <MainMenu onPlay={handlePlay} />}
      {screen === 'game' && (
        <GameCanvas seed={seed} settings={settings} onQuit={handleQuit} />
      )}
    </>
  );
}
