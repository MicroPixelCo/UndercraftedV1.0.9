import { InventorySlot } from '../game/inventory';
import BlockIcon from './BlockIcon';

interface HotbarProps {
  slots: InventorySlot[];
  selected: number;
}

export default function Hotbar({ slots, selected }: HotbarProps) {
  return (
    <div style={{
      display: 'flex', gap: 3,
      background: 'rgba(0,0,0,0.6)',
      padding: '4px',
      border: '2px solid rgba(255,255,255,0.2)',
      backdropFilter: 'blur(2px)',
    }}>
      {slots.map((slot, i) => (
        <div key={i} style={{
          width: 44, height: 44,
          background: i === selected ? 'rgba(255,220,100,0.25)' : 'rgba(80,60,40,0.7)',
          border: `3px solid ${i === selected ? '#ffcc00' : '#4a3f2f'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          position: 'relative',
          boxSizing: 'border-box',
          boxShadow: i === selected ? '0 0 8px rgba(255,200,0,0.6), inset 0 0 4px rgba(255,200,0,0.2)' : 'none',
          transition: 'all 0.08s ease',
        }}>
          {slot.block !== null && slot.count > 0 && (
            <>
              <BlockIcon block={slot.block} size={28} />
              {slot.count > 1 && (
                <span style={{
                  position: 'absolute', bottom: 1, right: 3,
                  fontSize: 9, fontFamily: 'monospace',
                  color: '#fff', textShadow: '1px 1px 0 #000',
                  fontWeight: 'bold',
                }}>
                  {slot.count}
                </span>
              )}
            </>
          )}
          {/* Slot number */}
          <span style={{
            position: 'absolute', top: 1, left: 3,
            fontSize: 8, fontFamily: 'monospace',
            color: 'rgba(255,255,255,0.4)',
          }}>
            {i + 1}
          </span>
        </div>
      ))}
    </div>
  );
}
