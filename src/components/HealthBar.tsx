interface HealthBarProps {
  health: number;
  hunger: number;
}

export default function HealthBar({ health, hunger }: HealthBarProps) {
  return (
    <div style={{ display: 'flex', gap: 32, alignItems: 'center' }}>
      {/* Health */}
      <div style={{ display: 'flex', gap: 2 }}>
        {Array(10).fill(0).map((_, i) => {
          const full = health >= (i + 1) * 2;
          const half = !full && health >= i * 2 + 1;
          return (
            <div key={i} style={{
              width: 16, height: 16, position: 'relative',
              imageRendering: 'pixelated',
            }}>
              {/* Empty heart */}
              <div style={{
                position: 'absolute', inset: 0,
                fontSize: 14, lineHeight: '16px', textAlign: 'center',
                filter: 'grayscale(1) brightness(0.4)',
              }}>❤️</div>
              {/* Filled / half */}
              {(full || half) && (
                <div style={{
                  position: 'absolute',
                  left: 0, top: 0,
                  width: half ? '50%' : '100%',
                  overflow: 'hidden',
                  fontSize: 14, lineHeight: '16px',
                }}>❤️</div>
              )}
            </div>
          );
        })}
      </div>

      {/* Hunger */}
      <div style={{ display: 'flex', gap: 2 }}>
        {Array(10).fill(0).map((_, i) => {
          const ri = 9 - i;
          const full = hunger >= (ri + 1) * 2;
          const half = !full && hunger >= ri * 2 + 1;
          return (
            <div key={i} style={{
              width: 16, height: 16, position: 'relative',
              imageRendering: 'pixelated',
            }}>
              <div style={{
                position: 'absolute', inset: 0,
                fontSize: 14, lineHeight: '16px', textAlign: 'center',
                filter: 'grayscale(1) brightness(0.4)',
              }}>🍗</div>
              {(full || half) && (
                <div style={{
                  position: 'absolute',
                  left: 0, top: 0,
                  width: half ? '50%' : '100%',
                  overflow: 'hidden',
                  fontSize: 14, lineHeight: '16px',
                }}>🍗</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
