import { BlockType, BLOCK_COLOR } from '../game/blocks';

interface BlockIconProps {
  block: BlockType;
  size?: number;
}

const BLOCK_ICONS: Record<number, { top: string; side: string; dark: string }> = {
  [BlockType.GRASS]: { top: '#5cb85c', side: '#4a7c3f', dark: '#2d4d27' },
  [BlockType.DIRT]:  { top: '#8B6347', side: '#7a5538', dark: '#5a3d28' },
  [BlockType.STONE]: { top: '#9e9e9e', side: '#757575', dark: '#4e4e4e' },
  [BlockType.SAND]:  { top: '#e8d87a', side: '#c9b85a', dark: '#a89240' },
  [BlockType.WATER]: { top: '#1565c0', side: '#0d47a1', dark: '#083378' },
  [BlockType.LOG]:   { top: '#5d4037', side: '#4e342e', dark: '#3e2723' },
  [BlockType.LEAVES]:{ top: '#388e3c', side: '#2e7d32', dark: '#1b5e20' },
  [BlockType.SNOW]:  { top: '#e0f0ff', side: '#bdd8f0', dark: '#90b8d8' },
  [BlockType.GRAVEL]:{ top: '#9e9e9e', side: '#757575', dark: '#555' },
  [BlockType.COAL_ORE]: { top: '#757575', side: '#555', dark: '#333' },
  [BlockType.IRON_ORE]: { top: '#9e9e9e', side: '#8d6e63', dark: '#5d4037' },
  [BlockType.CACTUS]:{ top: '#2e7d32', side: '#1b5e20', dark: '#0a3f0a' },
  [BlockType.BEDROCK]:{ top: '#212121', side: '#111', dark: '#000' },
};

export default function BlockIcon({ block, size = 24 }: BlockIconProps) {
  const colors = BLOCK_ICONS[block];
  if (!colors) {
    const fallback = BLOCK_COLOR[block] ?? '#888';
    return (
      <div style={{
        width: size, height: size,
        background: fallback,
        imageRendering: 'pixelated',
      }} />
    );
  }

  const s = size;
  const half = Math.floor(s * 0.35);

  return (
    <div style={{ width: s, height: s, position: 'relative', imageRendering: 'pixelated' }}>
      {/* Top face */}
      <div style={{
        position: 'absolute',
        left: half * 0.5, top: 0,
        width: s - half, height: half,
        background: colors.top,
        clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
        transform: 'scaleY(0.5)',
      }} />
      {/* Left face */}
      <div style={{
        position: 'absolute',
        left: 0, top: half * 0.5,
        width: half, height: s - half,
        background: colors.side,
      }} />
      {/* Right face */}
      <div style={{
        position: 'absolute',
        right: 0, top: half * 0.5,
        width: half, height: s - half,
        background: colors.dark,
      }} />
      {/* Center front */}
      <div style={{
        position: 'absolute',
        left: half * 0.5, top: half * 0.5,
        width: s - half, height: s - half,
        background: `linear-gradient(135deg, ${colors.side} 60%, ${colors.dark} 100%)`,
      }} />
    </div>
  );
}
