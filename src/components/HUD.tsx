import React from 'react';
import { GameState } from '../game/engine';
import { BLOCK_DISPLAY_NAME } from '../game/blocks';
import Hotbar from './Hotbar';
import HealthBar from './HealthBar';
import InventoryScreen from './InventoryScreen';
import CraftingScreen from './CraftingScreen';
import PauseMenu from './PauseMenu';
import Crosshair from './Crosshair';

interface HUDProps {
  gameState: GameState;
  onResume: () => void;
  onQuit: () => void;
}

export default function HUD({ gameState, onResume, onQuit }: HUDProps) {
  if (!gameState) return null;

  const [showCrafting, setShowCrafting] = React.useState(false);
  const selectedBlock = gameState.inventory.getSelectedBlock(gameState.selectedHotbar);
  const blockName = selectedBlock ? BLOCK_DISPLAY_NAME[selectedBlock] : '';

  return (
    <>
      {/* Crosshair */}
      {!gameState.inInventory && !gameState.paused && <Crosshair />}

      {/* Debug info */}
      <div style={{
        position: 'fixed', top: 8, left: 8,
        fontFamily: 'monospace', fontSize: 11,
        color: '#fff', textShadow: '1px 1px 0 #000',
        pointerEvents: 'none', lineHeight: 1.6,
        background: 'rgba(0,0,0,0.25)',
        padding: '4px 8px',
      }}>
        <div>FPS: {gameState.fps}</div>
        <div>Biome: {gameState.biome}</div>
        <div>Chunks: {gameState.chunkCount}</div>
        <div>X: {gameState.player.position.x.toFixed(1)} Y: {gameState.player.position.y.toFixed(1)} Z: {gameState.player.position.z.toFixed(1)}</div>
      </div>

      {/* Damage overlay */}
      {gameState.damageFade > 0 && (
        <div style={{
          position: 'fixed', inset: 0,
          background: `rgba(200,0,0,${gameState.damageFade * 0.4})`,
          pointerEvents: 'none',
          boxShadow: `inset 0 0 ${80 * gameState.damageFade}px rgba(200,0,0,0.8)`,
          transition: 'opacity 0.1s',
        }} />
      )}

      {/* Bottom HUD */}
      {!gameState.inInventory && (
        <div style={{
          position: 'fixed', bottom: 0, left: 0, right: 0,
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          paddingBottom: 12, gap: 6, pointerEvents: 'none',
        }}>
          <HealthBar health={gameState.player.health} hunger={gameState.player.hunger} />

          {blockName && (
            <div style={{
              fontFamily: 'monospace', fontSize: 12,
              color: '#fff', textShadow: '1px 1px 0 #000',
              background: 'rgba(0,0,0,0.4)',
              padding: '2px 8px',
            }}>
              {blockName}
            </div>
          )}

          <Hotbar
            slots={gameState.inventory.getHotbarSlots()}
            selected={gameState.selectedHotbar}
          />
        </div>
      )}

      {/* Controls hint */}
      {!gameState.inInventory && !gameState.paused && (
        <div style={{
          position: 'fixed', bottom: 8, right: 8,
          fontFamily: 'monospace', fontSize: 10,
          color: 'rgba(255,255,255,0.5)',
          textAlign: 'right',
          lineHeight: 1.7,
          textShadow: '1px 1px 0 #000',
          pointerEvents: 'none',
        }}>
          <div>WASD – Move · Space – Jump</div>
          <div>Shift – Sprint · Ctrl – Sneak</div>
          <div>Left Click – Break · Right Click – Place</div>
          <div>E – Inventory · Q – Drop · 1-9 – Hotbar</div>
          <div>Esc – Pause</div>
        </div>
      )}

      {/* Inventory screen */}
      {gameState.inInventory && !showCrafting && (
        <InventoryScreen
          inventory={gameState.inventory}
          selectedHotbar={gameState.selectedHotbar}
          onClose={() => {}}
          onCraft={() => setShowCrafting(true)}
        />
      )}

      {/* Crafting screen */}
      {gameState.inInventory && showCrafting && (
        <CraftingScreen
          inventory={gameState.inventory}
          onClose={() => setShowCrafting(false)}
        />
      )}

      {/* Pause menu */}
      {gameState.paused && !gameState.inInventory && (
        <PauseMenu onResume={onResume} onQuit={onQuit} />
      )}

      {/* Death screen */}
      {gameState.player.dead && (
        <div style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.85)',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', gap: 24,
        }}>
          <div style={{
            fontFamily: 'monospace', fontSize: 48, fontWeight: 'bold',
            color: '#ff4444',
            textShadow: '4px 4px 0 #660000, 0 0 30px #ff000088',
            letterSpacing: 4,
          }}>
            YOU DIED!
          </div>
          <button
            onClick={onQuit}
            style={{
              fontFamily: 'monospace', fontSize: 18, fontWeight: 'bold',
              color: '#fff', background: '#c04040',
              border: '3px solid #ff6666', padding: '12px 32px',
              cursor: 'pointer', letterSpacing: 2,
            }}
          >
            🏠 BACK TO MENU
          </button>
        </div>
      )}
    </>
  );
}
