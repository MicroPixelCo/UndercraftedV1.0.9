import React from 'react';
import { GameSettings } from '../game/engine';

interface SettingsScreenProps {
  settings: GameSettings;
  onSave: (s: GameSettings) => void;
  onBack: () => void;
}

function SettingRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '10px 0',
      borderBottom: '1px solid rgba(106,80,51,0.4)',
      gap: 16,
    }}>
      <span style={{
        fontFamily: 'monospace', fontSize: 13, color: '#ffd280',
        textShadow: '1px 1px 0 #000', letterSpacing: 1,
        flexShrink: 0,
      }}>{label}</span>
      {children}
    </div>
  );
}

function SliderSetting({ value, min, max, step, onChange, format }: {
  value: number; min: number; max: number; step: number;
  onChange: (v: number) => void; format?: (v: number) => string;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        style={{
          width: 140, accentColor: '#ffd280',
          cursor: 'pointer',
        }}
      />
      <span style={{
        fontFamily: 'monospace', fontSize: 12,
        color: '#ffd280', minWidth: 40, textAlign: 'right',
        textShadow: '1px 1px 0 #000',
      }}>
        {format ? format(value) : value}
      </span>
    </div>
  );
}

function SelectSetting({ value, options, onChange }: {
  value: string;
  options: { label: string; value: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <div style={{ display: 'flex', gap: 4 }}>
      {options.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          style={{
            fontFamily: 'monospace', fontSize: 11,
            padding: '6px 12px',
            background: value === opt.value ? '#8a6030' : '#3a2a1a',
            border: `2px solid ${value === opt.value ? '#ffd280' : '#6a5033'}`,
            color: value === opt.value ? '#ffd280' : '#aaa',
            cursor: 'pointer',
            transition: 'all 0.1s',
            letterSpacing: 1,
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export default function SettingsScreen({ settings, onSave, onBack }: SettingsScreenProps) {
  const [local, setLocal] = React.useState<GameSettings>({ ...settings });

  const update = <K extends keyof GameSettings>(key: K, val: GameSettings[K]) => {
    setLocal(prev => ({ ...prev, [key]: val }));
  };

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.85)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 500,
      backdropFilter: 'blur(6px)',
    }}>
      <div style={{
        background: 'linear-gradient(160deg, #2a1e0e 0%, #1a1208 100%)',
        border: '3px solid #8a6030',
        padding: 32,
        width: 520,
        boxShadow: '0 12px 40px rgba(0,0,0,0.9), inset 0 1px 0 rgba(255,200,100,0.1)',
      }}>
        {/* Title */}
        <div style={{
          fontFamily: 'monospace', fontSize: 22, fontWeight: 'bold',
          color: '#ffd280', letterSpacing: 4,
          textShadow: '2px 2px 0 #000, 0 0 20px rgba(255,210,128,0.3)',
          textAlign: 'center',
          borderBottom: '2px solid #8a6030',
          paddingBottom: 14, marginBottom: 20,
        }}>
          ⚙ SETTINGS
        </div>

        {/* Render Quality */}
        <div style={{
          fontFamily: 'monospace', fontSize: 11, color: '#aa8844',
          letterSpacing: 3, marginBottom: 8, marginTop: 4,
        }}>
          — RENDERING —
        </div>
        <SettingRow label="Render Quality">
          <SelectSetting
            value={local.renderQuality}
            options={[
              { label: 'LOW', value: 'low' },
              { label: 'MEDIUM', value: 'medium' },
              { label: 'HIGH', value: 'high' },
            ]}
            onChange={v => update('renderQuality', v as GameSettings['renderQuality'])}
          />
        </SettingRow>

        <SettingRow label="Render Distance">
          <SliderSetting
            value={local.renderDistance}
            min={2} max={8} step={1}
            onChange={v => update('renderDistance', v)}
            format={v => `${v} chunks`}
          />
        </SettingRow>

        <SettingRow label="Field of View">
          <SliderSetting
            value={local.fov}
            min={60} max={120} step={5}
            onChange={v => update('fov', v)}
            format={v => `${v}°`}
          />
        </SettingRow>

        {/* Audio */}
        <div style={{
          fontFamily: 'monospace', fontSize: 11, color: '#aa8844',
          letterSpacing: 3, marginBottom: 8, marginTop: 16,
        }}>
          — AUDIO —
        </div>
        <SettingRow label="Sound Volume">
          <SliderSetting
            value={local.sfxVolume}
            min={0} max={1} step={0.05}
            onChange={v => update('sfxVolume', v)}
            format={v => `${Math.round(v * 100)}%`}
          />
        </SettingRow>

        {/* Hints */}
        <div style={{
          marginTop: 12,
          background: 'rgba(0,0,0,0.3)',
          border: '1px solid rgba(106,80,51,0.5)',
          padding: '8px 12px',
        }}>
          <div style={{ fontFamily: 'monospace', fontSize: 9, color: '#888', lineHeight: 1.8 }}>
            <div>💡 Low quality = better performance on older hardware</div>
            <div>💡 High quality = anti-aliasing + shadow maps (GPU intensive)</div>
            <div>💡 Changes apply on next game start</div>
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 20 }}>
          <button
            onClick={() => { onSave(local); onBack(); }}
            style={{
              fontFamily: 'monospace', fontSize: 14, fontWeight: 'bold',
              background: '#5a7a3a', border: '3px solid #8aaa5a',
              color: '#fff', padding: '11px 28px', cursor: 'pointer',
              letterSpacing: 2, textShadow: '1px 1px 0 #000',
              boxShadow: '0 4px 0 rgba(0,0,0,0.4)',
            }}
          >
            ✓ SAVE
          </button>
          <button
            onClick={onBack}
            style={{
              fontFamily: 'monospace', fontSize: 14, fontWeight: 'bold',
              background: '#5a3a2a', border: '3px solid #aa6644',
              color: '#fff', padding: '11px 28px', cursor: 'pointer',
              letterSpacing: 2, textShadow: '1px 1px 0 #000',
              boxShadow: '0 4px 0 rgba(0,0,0,0.4)',
            }}
          >
            ← BACK
          </button>
        </div>
      </div>
    </div>
  );
}
