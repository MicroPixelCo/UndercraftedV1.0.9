import React, { useEffect, useRef, useState } from 'react';
import LobbyGlobe from './LobbyGlobe';
import SingleplayerMenu from './SingleplayerMenu';
import SettingsScreen from './SettingsScreen';
import { GameSettings, DEFAULT_SETTINGS } from '../game/engine';

interface MainMenuProps {
  onPlay: (seed?: number, settings?: GameSettings) => void;
}

// Animated pixel title
function UndercraftTitle() {
  const letters = ['U','N','D','E','R','C','R','A','F','T','E','D'];
  const colors = [
    '#ff6644','#ff8844','#ffcc44','#aaff44',
    '#44ffcc','#44aaff','#8844ff','#ff44ff',
    '#ff4488','#ff6644','#44ffaa','#44ccff'
  ];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
      <div style={{ display: 'flex', gap: 0 }}>
        {letters.map((l, i) => (
          <span key={i} style={{
            fontFamily: '"Courier New", monospace',
            fontSize: 68,
            fontWeight: 'bold',
            color: colors[i],
            textShadow: `5px 5px 0 #000, 3px 3px 0 rgba(0,0,0,0.6), 0 0 30px ${colors[i]}88`,
            display: 'inline-block',
            animation: `pixelBounce 1.6s ease-in-out ${i * 0.07}s infinite`,
            letterSpacing: 0,
            lineHeight: 1,
          }}>{l}</span>
        ))}
      </div>
      <div style={{
        fontFamily: 'monospace', fontSize: 12,
        color: '#aaa', letterSpacing: 5,
        textTransform: 'uppercase',
        textShadow: '1px 1px 0 #000',
        marginTop: 6,
      }}>
        v1.0.8 — Survival Edition
      </div>
    </div>
  );
}

// Animated pixel button
function MenuButton({
  onClick, children, color = '#44aa44', width = 280, disabled = false,
}: {
  onClick: () => void;
  children: React.ReactNode;
  color?: string;
  width?: number;
  disabled?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setPressed(false); }}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      style={{
        width,
        padding: '13px 0',
        fontFamily: '"Courier New", Courier, monospace',
        fontSize: 17,
        fontWeight: 'bold',
        letterSpacing: 3,
        color: disabled ? '#666' : '#fff',
        background: pressed ? color : hovered ? color + 'cc' : '#1e1e1e',
        border: `3px solid ${disabled ? '#333' : color}`,
        cursor: disabled ? 'not-allowed' : 'pointer',
        textShadow: '2px 2px 0 #000',
        boxShadow: hovered && !disabled
          ? `0 0 24px ${color}88, inset 0 -4px 0 rgba(0,0,0,0.5), inset 0 4px 0 rgba(255,255,255,0.08)`
          : `inset 0 -4px 0 rgba(0,0,0,0.4)`,
        transform: pressed ? 'translateY(3px)' : hovered ? 'translateY(-2px)' : 'none',
        transition: 'all 0.08s ease',
        imageRendering: 'pixelated',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Shimmer effect on hover */}
      {hovered && !disabled && (
        <div style={{
          position: 'absolute', inset: 0,
          background: `linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.08) 50%, transparent 100%)`,
          animation: 'shimmer 1.2s infinite',
          backgroundSize: '200% 100%',
          pointerEvents: 'none',
        }} />
      )}
      {children}
    </button>
  );
}

// Floating pixel blocks decoration
function FloatingBlocks() {
  const blocks = [
    { color: '#55aa22', shadow: '#336611', top: '#77cc44', x: 8, delay: 0 },
    { color: '#888888', shadow: '#555555', top: '#aaaaaa', x: 20, delay: 0.4 },
    { color: '#ddcc88', shadow: '#aa9966', top: '#eeddaa', x: 34, delay: 0.8 },
    { color: '#3355cc', shadow: '#223399', top: '#5577ee', x: 48, delay: 1.2 },
    { color: '#664422', shadow: '#442200', top: '#886644', x: 62, delay: 1.6 },
    { color: '#336622', shadow: '#224411', top: '#558833', x: 76, delay: 0.2 },
  ];

  return (
    <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginBottom: 4 }}>
      {blocks.map((b, i) => (
        <div key={i} style={{
          width: 32, height: 32,
          position: 'relative',
          imageRendering: 'pixelated',
          animation: `blockFloat 2.2s ease-in-out ${b.delay}s infinite`,
        }}>
          <div style={{
            position: 'absolute', inset: 0,
            background: b.color,
            border: '2px solid rgba(0,0,0,0.5)',
            boxShadow: `inset -6px -6px 0 ${b.shadow}, inset 6px 6px 0 ${b.top}`,
          }} />
        </div>
      ))}
    </div>
  );
}

// Creeper pixel art with caption
function CreeperDecal({ x, y, delay, text }: { x: number; y: number; delay: number; text: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShow(true), delay * 1000 + 2000);
    return () => clearTimeout(t);
  }, [delay]);

  return (
    <div style={{
      position: 'absolute', left: `${x}%`, top: `${y}%`,
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
      animation: `creepFloat ${2.5 + delay}s ease-in-out infinite`,
      opacity: show ? 1 : 0,
      transition: 'opacity 1s ease',
      pointerEvents: 'none',
    }}>
      {/* Creeper pixel art */}
      <div style={{ imageRendering: 'pixelated', width: 48, height: 56 }}>
        {/* Head */}
        <div style={{
          width: 48, height: 32,
          background: '#33aa33',
          position: 'relative',
          border: '2px solid rgba(0,0,0,0.4)',
        }}>
          {/* Eyes */}
          <div style={{ position: 'absolute', top: 8, left: 6, width: 8, height: 8, background: '#111' }} />
          <div style={{ position: 'absolute', top: 8, right: 6, width: 8, height: 8, background: '#111' }} />
          {/* Mouth - creeper pattern */}
          <div style={{ position: 'absolute', bottom: 6, left: 10, width: 6, height: 6, background: '#111' }} />
          <div style={{ position: 'absolute', bottom: 6, right: 10, width: 6, height: 6, background: '#111' }} />
          <div style={{ position: 'absolute', bottom: 0, left: 14, width: 6, height: 4, background: '#111' }} />
          <div style={{ position: 'absolute', bottom: 0, right: 14, width: 6, height: 4, background: '#111' }} />
        </div>
        {/* Body */}
        <div style={{
          width: 32, height: 24,
          background: '#2d9e2d',
          marginLeft: 8,
          border: '2px solid rgba(0,0,0,0.3)',
          position: 'relative',
        }}>
          <div style={{
            position: 'absolute', inset: 4,
            background: 'rgba(0,0,0,0.15)',
            backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(0,0,0,0.1) 4px, rgba(0,0,0,0.1) 8px)',
          }} />
        </div>
      </div>
      {/* Caption bubble */}
      <div style={{
        background: 'rgba(0,0,0,0.7)',
        border: '1px solid #33aa33',
        padding: '2px 8px',
        fontFamily: 'monospace', fontSize: 9,
        color: '#88ff88',
        whiteSpace: 'nowrap',
        textShadow: '0 0 6px #33aa33',
        letterSpacing: 1,
      }}>
        {text}
      </div>
    </div>
  );
}

// Animated star field background
function StarField() {
  const stars = useRef(
    Array(80).fill(0).map(() => ({
      x: Math.random() * 100,
      y: Math.random() * 70,
      size: Math.random() > 0.75 ? 2 : 1,
      opacity: 0.3 + Math.random() * 0.7,
      delay: Math.random() * 4,
      dur: 1.5 + Math.random() * 3,
    }))
  );

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {stars.current.map((s, i) => (
        <div key={i} style={{
          position: 'absolute',
          left: `${s.x}%`, top: `${s.y}%`,
          width: s.size, height: s.size,
          background: '#fff',
          opacity: s.opacity,
          animation: `twinkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
        }} />
      ))}
    </div>
  );
}

// Pixelated terrain strip at bottom
function TerrainStrip() {
  const strips = Array(56).fill(0).map((_, i) => ({
    h: 28 + Math.sin(i * 0.4) * 18 + Math.sin(i * 0.15) * 12,
    grass: i % 6 === 0,
    x: i,
  }));

  return (
    <div style={{
      position: 'absolute', bottom: 0, left: 0, right: 0, height: 100,
      display: 'flex', alignItems: 'flex-end',
      pointerEvents: 'none',
      background: 'linear-gradient(180deg, transparent 0%, rgba(10,30,10,0.85) 80%)',
    }}>
      {strips.map((s, i) => (
        <div key={i} style={{
          flex: 1, height: s.h,
          background: s.grass ? '#3a6e1a' : '#4a8a24',
          borderTop: `2px solid ${s.grass ? '#5aaa30' : '#66bb3a'}`,
        }}>
          {/* Pixel tree occasionally */}
          {i % 9 === 0 && (
            <div style={{
              width: 4, height: 12, background: '#2d6e1a',
              marginLeft: '40%', marginTop: -12,
              position: 'relative',
            }}>
              <div style={{
                position: 'absolute', bottom: 6,
                left: -4, width: 12, height: 8,
                background: '#22661a',
              }} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

type MenuScreen = 'main' | 'singleplayer' | 'settings';

export default function MainMenu({ onPlay }: MainMenuProps) {
  const [screen, setScreen] = useState<MenuScreen>('main');
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);

  const creeperMessages = [
    { x: 5, y: 25, delay: 0, text: 'YOU CAN PLAY ON THE BROWSER!' },
    { x: 80, y: 30, delay: 0.5, text: 'NO DOWNLOAD NEEDED! 🎮' },
    { x: 12, y: 65, delay: 1, text: 'FREE TO PLAY! ✨' },
    { x: 75, y: 60, delay: 1.5, text: 'BUILD ANYTHING! ⛏' },
  ];

  if (screen === 'singleplayer') {
    return (
      <SingleplayerMenu
        onPlay={(seed) => onPlay(seed, settings)}
        onBack={() => setScreen('main')}
      />
    );
  }

  if (screen === 'settings') {
    return (
      <SettingsScreen
        settings={settings}
        onSave={setSettings}
        onBack={() => setScreen('main')}
      />
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #060c18 0%, #0a1828 30%, #0d2040 60%, #0a1828 100%)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      fontFamily: '"Courier New", monospace',
      overflow: 'hidden',
      position: 'relative',
    }}>
      {/* Star field */}
      <StarField />

      {/* Creeper characters */}
      {creeperMessages.map((c, i) => (
        <CreeperDecal key={i} {...c} />
      ))}

      {/* Terrain bottom */}
      <TerrainStrip />

      {/* Left nebula glow */}
      <div style={{
        position: 'absolute', left: -80, top: '20%',
        width: 300, height: 300,
        background: 'radial-gradient(circle, rgba(60,30,120,0.25) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', right: -80, top: '40%',
        width: 280, height: 280,
        background: 'radial-gradient(circle, rgba(20,80,160,0.2) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Main content */}
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: 18, zIndex: 10, padding: '20px',
        animation: 'fadeInUp 0.6s ease both',
      }}>
        {/* Globe + Title side by side on large screens */}
        <div style={{
          display: 'flex', alignItems: 'center',
          gap: 32, marginBottom: 4,
          flexWrap: 'wrap', justifyContent: 'center',
        }}>
          {/* Spinning globe */}
          <div style={{
            animation: 'fadeInUp 0.8s ease 0.2s both',
            filter: 'drop-shadow(0 0 30px rgba(60,120,255,0.4))',
          }}>
            <LobbyGlobe />
          </div>

          {/* Title & version */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <UndercraftTitle />
            <div style={{
              fontFamily: 'monospace', fontSize: 11, color: '#556688',
              letterSpacing: 3, textTransform: 'uppercase',
            }}>
              ✦ VOXEL SURVIVAL ADVENTURE ✦
            </div>
          </div>
        </div>

        {/* Block decoration */}
        <FloatingBlocks />

        {/* Main buttons */}
        <div style={{
          display: 'flex', flexDirection: 'column',
          gap: 10, alignItems: 'center',
          animation: 'fadeInUp 0.8s ease 0.3s both',
        }}>
          <MenuButton onClick={() => setScreen('singleplayer')} color="#44aa44" width={300}>
            🗺  SINGLEPLAYER
          </MenuButton>

          <MenuButton onClick={() => setScreen('settings')} color="#4488cc" width={300}>
            ⚙  SETTINGS
          </MenuButton>

          <MenuButton
            onClick={() => {
              if (confirm('Quit Undercraft? (Close the browser tab to exit)')) {
                window.location.reload();
              }
            }}
            color="#cc4444"
            width={300}
          >
            ✕  QUIT
          </MenuButton>
        </div>

        {/* Info badges */}
        <div style={{
          display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center',
          animation: 'fadeInUp 0.8s ease 0.5s both',
        }}>
          {[
            { icon: '🌐', text: 'Browser Game' },
            { icon: '⛏', text: 'Block Breaking' },
            { icon: '🌍', text: 'Infinite World' },
            { icon: '📦', text: 'Inventory & Craft' },
            { icon: '❤️', text: 'Survival Mode' },
            { icon: '🔊', text: 'Procedural Sounds' },
          ].map((b, i) => (
            <div key={i} style={{
              fontFamily: 'monospace', fontSize: 10,
              color: '#8899bb',
              background: 'rgba(20,40,80,0.5)',
              border: '1px solid rgba(60,100,180,0.3)',
              padding: '4px 10px',
              display: 'flex', alignItems: 'center', gap: 4,
              letterSpacing: 1,
            }}>
              <span>{b.icon}</span>
              <span>{b.text}</span>
            </div>
          ))}
        </div>

        {/* Feature grid */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr',
          gap: '3px 20px',
          fontSize: 11, color: '#556677',
          textAlign: 'left', maxWidth: 380,
          animation: 'fadeInUp 0.8s ease 0.6s both',
        }}>
          {[
            '⛏ Block breaking & placing',
            '❤️ Health & hunger system',
            '📦 Full inventory & crafting',
            '🌍 Biome world generation',
            '🌊 Caves, ores & oceans',
            '💡 Procedural textures',
            '🔊 Real walking sounds',
            '🌱 Custom seeds',
          ].map((feat, i) => (
            <div key={i} style={{ fontFamily: 'monospace', lineHeight: 1.8 }}>{feat}</div>
          ))}
        </div>

        {/* Bottom credits */}
        <div style={{
          fontFamily: 'monospace', fontSize: 9,
          color: '#334455', letterSpacing: 2,
          textAlign: 'center', marginTop: 4,
        }}>
          MicroPixelCo © 2025 — UNDERCRAFT v1.0.8
        </div>
      </div>
    </div>
  );
}
