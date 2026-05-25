interface PauseMenuProps {
  onResume: () => void;
  onQuit: () => void;
}

function PauseButton({ onClick, children, color = '#555' }: {
  onClick: () => void;
  children: React.ReactNode;
  color?: string;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        width: 260,
        padding: '13px 0',
        fontFamily: 'monospace',
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 3,
        color: '#fff',
        background: color,
        border: `3px solid ${color}cc`,
        cursor: 'pointer',
        textShadow: '2px 2px 0 #000',
        boxShadow: `0 4px 0 rgba(0,0,0,0.4), 0 0 12px ${color}44`,
        transition: 'all 0.08s',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)';
        (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 6px 0 rgba(0,0,0,0.4), 0 0 24px ${color}88`;
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLButtonElement).style.transform = '';
        (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 4px 0 rgba(0,0,0,0.4), 0 0 12px ${color}44`;
      }}
      onMouseDown={e => {
        (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(2px)';
      }}
      onMouseUp={e => {
        (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)';
      }}
    >
      {children}
    </button>
  );
}

export default function PauseMenu({ onResume, onQuit }: PauseMenuProps) {
  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.7)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: 14,
      backdropFilter: 'blur(4px)',
      zIndex: 200,
    }}>
      <div style={{
        fontFamily: 'monospace', fontSize: 28, fontWeight: 'bold',
        color: '#ffd280', letterSpacing: 6,
        textShadow: '3px 3px 0 #000, 0 0 20px rgba(255,210,128,0.4)',
        marginBottom: 12,
      }}>
        ⏸ PAUSED
      </div>

      <PauseButton onClick={onResume} color="#3a7a3a">
        ▶ RESUME
      </PauseButton>
      <PauseButton onClick={onQuit} color="#7a3a3a">
        🏠 BACK TO MENU
      </PauseButton>
    </div>
  );
}
