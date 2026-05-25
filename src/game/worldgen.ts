import { createNoise2D, createNoise3D } from 'simplex-noise';
import { BlockType } from './blocks';

export const CHUNK_SIZE = 16;
export const CHUNK_HEIGHT = 128;
export const SEA_LEVEL = 42;

export type ChunkData = Uint8Array;

export function chunkIndex(x: number, y: number, z: number): number {
  return x * CHUNK_HEIGHT * CHUNK_SIZE + y * CHUNK_SIZE + z;
}

export function getBlock(chunk: ChunkData, x: number, y: number, z: number): BlockType {
  if (x < 0 || x >= CHUNK_SIZE || y < 0 || y >= CHUNK_HEIGHT || z < 0 || z >= CHUNK_SIZE)
    return BlockType.AIR;
  return chunk[chunkIndex(x, y, z)] as BlockType;
}

export function setBlock(chunk: ChunkData, x: number, y: number, z: number, type: BlockType) {
  if (x < 0 || x >= CHUNK_SIZE || y < 0 || y >= CHUNK_HEIGHT || z < 0 || z >= CHUNK_SIZE) return;
  chunk[chunkIndex(x, y, z)] = type;
}

export enum Biome {
  PLAINS = 0,
  FOREST = 1,
  DESERT = 2,
  TUNDRA = 3,
  MOUNTAINS = 4,
  SWAMP = 5,
  OCEAN = 6,
}

export const BIOME_NAMES: Record<Biome, string> = {
  [Biome.PLAINS]: 'Plains',
  [Biome.FOREST]: 'Forest',
  [Biome.DESERT]: 'Desert',
  [Biome.TUNDRA]: 'Tundra',
  [Biome.MOUNTAINS]: 'Mountains',
  [Biome.SWAMP]: 'Swamp',
  [Biome.OCEAN]: 'Ocean',
};

let _seed = Math.floor(Math.random() * 999999);

export function setSeed(s: number) { _seed = s; }
export function getSeed() { return _seed; }

function makeNoise2D(offset = 0) {
  const n = createNoise2D(() => Math.sin(_seed * 9301 + offset * 49297) * 0.5 + 0.5);
  return n;
}
function makeNoise3D(offset = 0) {
  const n = createNoise3D(() => Math.sin(_seed * 7331 + offset * 31337) * 0.5 + 0.5);
  return n;
}

export class WorldGenerator {
  private heightNoise: ReturnType<typeof createNoise2D>;
  private biomeNoise: ReturnType<typeof createNoise2D>;
  private detailNoise: ReturnType<typeof createNoise2D>;
  private caveNoise: ReturnType<typeof createNoise3D>;
  private oreNoise: ReturnType<typeof createNoise3D>;

  constructor() {
    this.heightNoise = makeNoise2D(1);
    this.biomeNoise = makeNoise2D(2);
    this.detailNoise = makeNoise2D(3);
    this.caveNoise = makeNoise3D(4);
    this.oreNoise = makeNoise3D(5);
  }

  getBiome(wx: number, wz: number): Biome {
    const bx = wx * 0.003;
    const bz = wz * 0.003;
    const temp = (this.biomeNoise(bx, bz) + 1) / 2;
    const humidity = (this.biomeNoise(bx + 100, bz + 100) + 1) / 2;
    const elev = this.getTerrainHeight(wx, wz);

    if (elev < SEA_LEVEL - 2) return Biome.OCEAN;
    if (temp < 0.25) return Biome.TUNDRA;
    if (temp > 0.75 && humidity < 0.3) return Biome.DESERT;
    if (temp > 0.5 && humidity > 0.6) return Biome.SWAMP;
    if (elev > SEA_LEVEL + 22) return Biome.MOUNTAINS;
    if (humidity > 0.5) return Biome.FOREST;
    return Biome.PLAINS;
  }

  getTerrainHeight(wx: number, wz: number): number {
    const x = wx * 0.008;
    const z = wz * 0.008;

    const continent = (this.heightNoise(x * 0.3, z * 0.3) + 1) / 2;
    const regional = (this.heightNoise(x, z) + 1) / 2;
    const detail = (this.detailNoise(x * 3, z * 3) + 1) / 2;
    const mountains = Math.max(0, (this.heightNoise(x * 0.5 + 50, z * 0.5 + 50) + 1) / 2 - 0.3) * 3;

    const blended = continent * 0.4 + regional * 0.35 + detail * 0.15 + mountains * 0.1;
    return Math.floor(SEA_LEVEL - 8 + blended * 48);
  }

  isCave(wx: number, y: number, wz: number): boolean {
    if (y <= 2) return false;
    const scale = 0.05;
    const v = this.caveNoise(wx * scale, y * scale * 1.5, wz * scale);
    return v > 0.55;
  }

  isOre(wx: number, y: number, wz: number, type: 'coal' | 'iron'): boolean {
    const scale = type === 'coal' ? 0.12 : 0.08;
    const threshold = type === 'coal' ? 0.72 : 0.78;
    const v = this.oreNoise(wx * scale + (type === 'iron' ? 200 : 0), y * scale, wz * scale);
    return v > threshold && y < (type === 'coal' ? 64 : 40);
  }

  generateChunk(cx: number, cz: number): ChunkData {
    const chunk = new Uint8Array(CHUNK_SIZE * CHUNK_HEIGHT * CHUNK_SIZE);
    const wx0 = cx * CHUNK_SIZE;
    const wz0 = cz * CHUNK_SIZE;

    for (let lx = 0; lx < CHUNK_SIZE; lx++) {
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        const wx = wx0 + lx;
        const wz = wz0 + lz;
        const biome = this.getBiome(wx, wz);
        const surfaceY = this.getTerrainHeight(wx, wz);

        for (let y = 0; y < CHUNK_HEIGHT; y++) {
          let blockType = BlockType.AIR;

          if (y === 0) {
            blockType = BlockType.BEDROCK;
          } else if (y === 1 && Math.random() < 0.5) {
            blockType = BlockType.BEDROCK;
          } else if (y < surfaceY - 4) {
            if (this.isCave(wx, y, wz)) {
              blockType = BlockType.AIR;
            } else if (this.isOre(wx, y, wz, 'iron')) {
              blockType = BlockType.IRON_ORE;
            } else if (this.isOre(wx, y, wz, 'coal')) {
              blockType = BlockType.COAL_ORE;
            } else {
              blockType = BlockType.STONE;
            }
          } else if (y < surfaceY - 1) {
            if (this.isCave(wx, y, wz)) {
              blockType = BlockType.AIR;
            } else {
              switch (biome) {
                case Biome.DESERT: blockType = BlockType.SAND; break;
                case Biome.OCEAN: blockType = y < surfaceY - 3 ? BlockType.STONE : BlockType.GRAVEL; break;
                default: blockType = BlockType.DIRT; break;
              }
            }
          } else if (y === surfaceY - 1) {
            switch (biome) {
              case Biome.DESERT: blockType = BlockType.SAND; break;
              case Biome.OCEAN: blockType = BlockType.GRAVEL; break;
              default: blockType = BlockType.DIRT; break;
            }
          } else if (y === surfaceY) {
            if (y < SEA_LEVEL) {
              blockType = BlockType.DIRT;
            } else {
              switch (biome) {
                case Biome.DESERT: blockType = BlockType.SAND; break;
                case Biome.TUNDRA: blockType = BlockType.SNOW; break;
                case Biome.OCEAN: blockType = BlockType.GRAVEL; break;
                default: blockType = BlockType.GRASS; break;
              }
            }
          } else if (y <= SEA_LEVEL && surfaceY < SEA_LEVEL) {
            blockType = BlockType.WATER;
          }

          setBlock(chunk, lx, y, lz, blockType);
        }
      }
    }

    // Trees
    if ([Biome.FOREST, Biome.PLAINS, Biome.SWAMP].includes(this.getBiome(wx0 + 8, wz0 + 8))) {
      this.placeFeatures(chunk, cx, cz, wx0, wz0);
    }

    // Cacti in desert
    if (this.getBiome(wx0 + 8, wz0 + 8) === Biome.DESERT) {
      this.placeCacti(chunk, wx0, wz0);
    }

    return chunk;
  }

  private placeFeatures(chunk: ChunkData, _cx: number, _cz: number, wx0: number, wz0: number) {
    const rand = this.detailNoise;
    const treeCount = Math.floor((rand(wx0 * 0.1, wz0 * 0.1) + 1) * 2);

    for (let t = 0; t < treeCount; t++) {
      const lx = Math.floor((rand(wx0 + t * 7, wz0 + t * 3) + 1) * 6) + 2;
      const lz = Math.floor((rand(wx0 + t * 5, wz0 + t * 9) + 1) * 6) + 2;
      if (lx < 2 || lx > 13 || lz < 2 || lz > 13) continue;

      const wx = wx0 + lx;
      const wz = wz0 + lz;
      const sy = this.getTerrainHeight(wx, wz);
      if (sy < SEA_LEVEL) continue;

      const surfBlock = getBlock(chunk, lx, sy, lz);
      if (surfBlock !== BlockType.GRASS && surfBlock !== BlockType.DIRT) continue;

      const h = 4 + Math.floor((rand(wx * 0.3, wz * 0.3) + 1) * 2);

      for (let dy = 1; dy <= h; dy++) {
        if (sy + dy < CHUNK_HEIGHT) setBlock(chunk, lx, sy + dy, lz, BlockType.LOG);
      }

      // Leaves
      for (let dy = h - 2; dy <= h + 1; dy++) {
        const r = dy >= h ? 1 : 2;
        for (let dx = -r; dx <= r; dx++) {
          for (let dz = -r; dz <= r; dz++) {
            if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
            const nx = lx + dx, nz = lz + dz, ny = sy + dy;
            if (nx < 0 || nx >= CHUNK_SIZE || nz < 0 || nz >= CHUNK_SIZE || ny >= CHUNK_HEIGHT) continue;
            if (getBlock(chunk, nx, ny, nz) === BlockType.AIR) {
              setBlock(chunk, nx, ny, nz, BlockType.LEAVES);
            }
          }
        }
      }
    }
  }

  private placeCacti(chunk: ChunkData, wx0: number, wz0: number) {
    const rand = this.detailNoise;
    const count = Math.floor((rand(wx0 * 0.2, wz0 * 0.2) + 1) * 1.5);

    for (let i = 0; i < count; i++) {
      const lx = Math.floor((rand(wx0 + i * 11, wz0 + i * 7) + 1) * 6) + 2;
      const lz = Math.floor((rand(wx0 + i * 3, wz0 + i * 13) + 1) * 6) + 2;
      if (lx < 1 || lx > 14 || lz < 1 || lz > 14) continue;

      const wx = wx0 + lx, wz = wz0 + lz;
      const sy = this.getTerrainHeight(wx, wz);
      if (getBlock(chunk, lx, sy, lz) !== BlockType.SAND) continue;

      const h = 2 + Math.floor(rand(wx * 0.5, wz * 0.5) + 1);
      for (let dy = 1; dy <= h; dy++) {
        if (sy + dy < CHUNK_HEIGHT) setBlock(chunk, lx, sy + dy, lz, BlockType.CACTUS);
      }
    }
  }
}
