import React from 'react';

interface SingleplayerMenuProps {
  onPlay: (seed?: number) => void;
  onBack: () => void;
}

const PRESET_SEEDS = [
  { name: 'Classic World', seed: 12345, icon: '🌿' },
  { name: 'Mountain Peak', seed: 77777, icon: '⛰️' },
  { name: 'Desert Oasis', seed: 99001, icon: '🌵' },
  { name: 'Deep Ocean', seed: 54321, icon: '🌊' },
  { name: 'Forest Land', seed: 11111, icon: '🌲' },
  { name: 'Frozen Tundra', seed: 88888, icon: '❄️' },
];

export default function SingleplayerMenu({ onPlay, onBack }: SingleplayerMenuProps) {
  const [seedInput, setSeedInput] = React.useState('');
  const [randomSeed] = React.useState(() => Math.floor(Math.random() * 999999));
  const [hovered, setHovered] = React.useState<number | null>(null);

  const handlePlay = (seed?: number) => {
    const s = seed ?? (seedInput ? parseInt(seedInput) || 0 : randomSeed);
    onPlay(s);
  };

  const btnBase: React.CSSProperties = {
    fontFamily: 'monospace',
    border: '3px solid',
    cursor: 'pointer',
    transition: 'all 0.1s ease',
    letterSpacing: 2,
    fontWeight: 'bold',
    textShadow: '1px 1px 0 #000',
    imageRendering: 'pixelated',
  };

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.88)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 400,
      backdropFilter: 'blur(6px)',
    }}>
      <div style={{
        background: 'linear-gradient(160deg, #2a1e0e 0%, #1a1208 100%)',
        border: '3px solid #8a6030',
        padding: 30,
        width: 560,
        boxShadow: '0 12px 40px rgba(0,0,0,0.9), inset 0 1px 0 rgba(255,200,100,0.1)',
        display: 'flex', flexDirection: 'column', gap: 16,
      }}>
        {/* Title */}
        <div style={{
          fontFamily: 'monospace', fontSize: 20, fontWeight: 'bold',
          color: '#ffd280', letterSpacing: 4,
          textShadow: '2px 2px 0 #000, 0 0 20px rgba(255,210,128,0.3)',
          textAlign: 'center',
          borderBottom: '2px solid #8a6030',
          paddingBottom: 12,
        }}>
          🗺 SINGLEPLAYER — SELECT WORLD
        </div>

        {/* Custom seed input */}
        <div style={{
          background: 'rgba(0,0,0,0.3)', border: '1px solid #6a5033',
          padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8,
        }}>
          <div style={{ fontFamily: 'monospace', fontSize: 11, color: '#aa8844', letterSpacing: 2 }}>
            CUSTOM SEED
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              value={seedInput}
              onChange={e => setSeedInput(e.target.value)}
              placeholder={`Random: ${randomSeed}`}
              style={{
                flex: 1,
                fontFamily: 'monospace', fontSize: 13,
                background: '#1a1208', border: '2px solid #6a5033',
                color: '#ffd280', padding: '8px 12px', outline: 'none',
              }}
            />
            <button
              onClick={() => handlePlay()}
              style={{
                ...btnBase,
                fontSize: 13, padding: '8px 18px',
                background: '#3a7a3a', borderColor: '#5aaa5a', color: '#fff',
              }}
            >
              ▶ PLAY
            </button>
          </div>
          <div style={{ fontFamily: 'monospace', fontSize: 9, color: '#888' }}>
            Leave empty to use a random seed. Enter any number for reproducible worlds.
          </div>
        </div>

        {/* Preset seeds grid */}
        <div>
          <div style={{ fontFamily: 'monospace', fontSize: 11, color: '#aa8844', letterSpacing: 2, marginBottom: 8 }}>
            PRESET WORLDS
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {PRESET_SEEDS.map((preset, i) => (
              <button
                key={i}
                onClick={() => handlePlay(preset.seed)}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  ...btnBase,
                  fontSize: 12,
                  padding: '10px 14px',
                  background: hovered === i ? '#5a4030' : '#3a2a1a',
                  borderColor: hovered === i ? '#ffd280' : '#6a5033',
                  color: hovered === i ? '#ffd280' : '#ccaa77',
                  display: 'flex', alignItems: 'center', gap: 8,
                  textAlign: 'left',
                  transform: hovered === i ? 'translateY(-2px)' : 'none',
                  boxShadow: hovered === i ? '0 4px 12px rgba(255,210,128,0.2)' : 'none',
                }}
              >
                <span style={{ fontSize: 18 }}>{preset.icon}</span>
                <div>
                  <div style={{ fontWeight: 'bold', letterSpacing: 1 }}>{preset.name}</div>
                  <div style={{ fontSize: 9, opacity: 0.7, letterSpacing: 1 }}>SEED: {preset.seed}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div style={{
          background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(106,80,51,0.4)',
          padding: '8px 12px',
          fontFamily: 'monospace', fontSize: 9, color: '#888',
          lineHeight: 1.8,
        }}>
          <div>🌍 Each seed generates a unique world with biomes, caves, and ores</div>
          <div>⛏ Gather resources, survive hunger & fall damage</div>
          <div>🌲 Worlds are infinite — explore in any direction!</div>
        </div>

        <button
          onClick={onBack}
          style={{
            ...btnBase,
            fontSize: 13, padding: '10px 0',
            background: '#2a1a0e', borderColor: '#6a5033',
            color: '#aa8844',
          }}
        >
          ← BACK TO MENU
        </button>
      </div>
    </div>
  );
}
