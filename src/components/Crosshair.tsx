export default function Crosshair() {
  return (
    <div style={{
      position: 'fixed',
      top: '50%', left: '50%',
      transform: 'translate(-50%, -50%)',
      pointerEvents: 'none',
      zIndex: 100,
    }}>
      <div style={{
        position: 'absolute',
        width: 20, height: 2,
        background: 'rgba(255,255,255,0.85)',
        top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        boxShadow: '0 0 2px rgba(0,0,0,0.8)',
      }} />
      <div style={{
        position: 'absolute',
        width: 2, height: 20,
        background: 'rgba(255,255,255,0.85)',
        top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        boxShadow: '0 0 2px rgba(0,0,0,0.8)',
      }} />
    </div>
  );
}
