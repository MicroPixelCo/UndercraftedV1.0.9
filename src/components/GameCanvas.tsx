import { useEffect, useRef, useState, useCallback } from 'react';
import { GameEngine, GameState, GameSettings } from '../game/engine';
import HUD from './HUD';

interface GameCanvasProps {
  seed?: number;
  settings: GameSettings;
  onQuit: () => void;
}

export default function GameCanvas({ seed, settings, onQuit }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.style.width = '100%';
    canvas.style.height = '100%';

    const engine = new GameEngine(canvas, seed, settings);
    engineRef.current = engine;

    engine.onStateUpdate = (state) => {
      setGameState({ ...state });
    };

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    return () => {
      engine.destroy();
      window.removeEventListener('resize', handleResize);
      engineRef.current = null;
    };
  }, [seed]);

  const handleResume = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.resume();
    }
  }, []);

  const handleQuit = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.destroy();
      engineRef.current = null;
    }
    onQuit();
  }, [onQuit]);

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#000' }}>
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          cursor: 'crosshair',
          imageRendering: 'pixelated',
        }}
        onContextMenu={e => e.preventDefault()}
      />
      {gameState && (
        <HUD
          gameState={gameState}
          onResume={handleResume}
          onQuit={handleQuit}
        />
      )}
    </div>
  );
}
