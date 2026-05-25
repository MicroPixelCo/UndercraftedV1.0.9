import React from 'react';
import { Inventory } from '../game/inventory';
import { BLOCK_DISPLAY_NAME } from '../game/blocks';
import BlockIcon from './BlockIcon';

interface InventoryScreenProps {
  inventory: Inventory;
  selectedHotbar: number;
  onClose: () => void;
  onCraft: () => void;
}

function InvSlot({
  slot, index, selected, hovered,
  onHover, onDragStart, onDrop, dragFrom,
}: {
  slot: { block: number | null; count: number };
  index: number;
  selected: boolean;
  hovered: boolean;
  onHover: (i: number | null) => void;
  onDragStart: (i: number) => void;
  onDrop: (from: number, to: number) => void;
  dragFrom: number | null;
}) {
  return (
    <div
      onMouseEnter={() => onHover(index)}
      onMouseLeave={() => onHover(null)}
      onMouseDown={() => onDragStart(index)}
      onMouseUp={() => { if (dragFrom !== null && dragFrom !== index) onDrop(dragFrom, index); }}
      style={{
        width: 40, height: 40,
        background: selected ? '#ffe0a0' : hovered ? '#d4c88a' : '#5a4a33',
        border: `3px solid ${selected ? '#ffaa00' : hovered ? '#aa9966' : '#2a1f12'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative',
        cursor: 'pointer',
        boxSizing: 'border-box',
        boxShadow: selected ? '0 0 0 1px #ffaa00' : hovered ? 'inset 0 0 6px rgba(255,200,100,0.2)' : 'inset 0 2px 4px rgba(0,0,0,0.4)',
        transition: 'background 0.08s, border-color 0.08s',
        imageRendering: 'pixelated',
      }}
    >
      {slot.block !== null && slot.count > 0 && (
        <BlockIcon block={slot.block as any} size={26} />
      )}
      {slot.count > 1 && (
        <span style={{
          position: 'absolute', bottom: 1, right: 2,
          fontSize: 9, fontFamily: 'monospace',
          color: '#fff', textShadow: '1px 1px 0 #000',
          fontWeight: 'bold', pointerEvents: 'none',
        }}>
          {slot.count}
        </span>
      )}
    </div>
  );
}

export default function InventoryScreen({ inventory, selectedHotbar, onClose, onCraft }: InventoryScreenProps) {
  const [dragSlot, setDragSlot] = React.useState<number | null>(null);
  const [hoveredSlot, setHoveredSlot] = React.useState<number | null>(null);

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.65)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      backdropFilter: 'blur(3px)',
      zIndex: 200,
    }}>
      <div style={{
        background: 'linear-gradient(145deg, #3a2d1e, #2a1e0e)',
        border: '3px solid #6a5033',
        padding: 24,
        display: 'flex', flexDirection: 'column', gap: 12,
        boxShadow: '0 8px 32px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,200,100,0.1)',
        minWidth: 420,
      }}>
        <div style={{
          fontFamily: 'monospace', fontSize: 18, fontWeight: 'bold',
          color: '#ffd280', letterSpacing: 3,
          textShadow: '2px 2px 0 #000',
          textAlign: 'center',
          borderBottom: '2px solid #6a5033',
          paddingBottom: 8, marginBottom: 4,
        }}>
          📦 INVENTORY
        </div>

        {/* Main inventory (3 rows × 9) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {[0, 1, 2].map(row => (
            <div key={row} style={{ display: 'flex', gap: 3 }}>
              {Array(9).fill(0).map((_, col) => {
                const idx = row * 9 + col;
                const slot = inventory.slots[idx];
                return (
                  <InvSlot
                    key={idx}
                    slot={slot}
                    index={idx}
                    selected={false}
                    hovered={hoveredSlot === idx}
                    onHover={setHoveredSlot}
                    onDragStart={setDragSlot}
                    onDrop={(from, to) => { inventory.swapSlots(from, to); setDragSlot(null); }}
                    dragFrom={dragSlot}
                  />
                );
              })}
            </div>
          ))}
        </div>

        {/* Divider */}
        <div style={{ height: 2, background: '#6a5033', margin: '4px 0' }} />

        {/* Hotbar (indices 27-35) */}
        <div style={{ display: 'flex', gap: 3 }}>
          {Array(9).fill(0).map((_, col) => {
            const idx = 27 + col;
            const slot = inventory.slots[idx];
            return (
              <InvSlot
                key={idx}
                slot={slot}
                index={idx}
                selected={selectedHotbar === col}
                hovered={hoveredSlot === idx}
                onHover={setHoveredSlot}
                onDragStart={setDragSlot}
                onDrop={(from, to) => { inventory.swapSlots(from, to); setDragSlot(null); }}
                dragFrom={dragSlot}
              />
            );
          })}
        </div>

        {/* Tooltip */}
        <div style={{ minHeight: 20, textAlign: 'center' }}>
          {hoveredSlot !== null && inventory.slots[hoveredSlot]?.block !== null && (
            <span style={{
              fontFamily: 'monospace', fontSize: 11,
              color: '#ffd280', textShadow: '1px 1px 0 #000',
            }}>
              {BLOCK_DISPLAY_NAME[inventory.slots[hoveredSlot].block!]} × {inventory.slots[hoveredSlot].count}
            </span>
          )}
        </div>

        {/* Craft button */}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
          <button
            onClick={onCraft}
            style={{
              fontFamily: 'monospace', fontSize: 13,
              background: '#5a7a3a', border: '2px solid #7aaa5a',
              color: '#fff', padding: '8px 20px', cursor: 'pointer',
              letterSpacing: 2, fontWeight: 'bold',
              textShadow: '1px 1px 0 #000',
            }}
          >
            🔨 CRAFT
          </button>
          <button
            onClick={onClose}
            style={{
              fontFamily: 'monospace', fontSize: 13,
              background: '#5a3a2a', border: '2px solid #aa6644',
              color: '#fff', padding: '8px 20px', cursor: 'pointer',
              letterSpacing: 2, fontWeight: 'bold',
              textShadow: '1px 1px 0 #000',
            }}
          >
            ✕ CLOSE [E]
          </button>
        </div>
      </div>
    </div>
  );
}
