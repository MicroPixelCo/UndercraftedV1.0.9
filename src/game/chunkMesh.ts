import * as THREE from 'three';
import { BlockType } from './blocks';
import { CHUNK_SIZE, CHUNK_HEIGHT, ChunkData, getBlock } from './worldgen';
import type { BlockTextures } from './textures';

const FACES: Array<{
  normal: [number, number, number];
  corners: [number, number, number][];
  faceIdx: number;
}> = [
  { normal: [1, 0, 0],  corners: [[1,0,0],[1,1,0],[1,1,1],[1,0,1]], faceIdx: 0 },
  { normal: [-1,0,0], corners: [[0,0,1],[0,1,1],[0,1,0],[0,0,0]], faceIdx: 1 },
  { normal: [0, 1, 0],  corners: [[0,1,1],[1,1,1],[1,1,0],[0,1,0]], faceIdx: 2 },
  { normal: [0,-1, 0], corners: [[0,0,0],[1,0,0],[1,0,1],[0,0,1]], faceIdx: 3 },
  { normal: [0, 0, 1],  corners: [[0,0,1],[1,0,1],[1,1,1],[0,1,1]], faceIdx: 4 },
  { normal: [0, 0,-1], corners: [[1,0,0],[0,0,0],[0,1,0],[1,1,0]], faceIdx: 5 },
];

const UV_CORNERS: [number, number][] = [[0,0],[1,0],[1,1],[0,1]];

function isOpaque(type: BlockType): boolean {
  return type !== BlockType.AIR && type !== BlockType.WATER && type !== BlockType.LEAVES;
}

function getTexture(bt: BlockType, faceIdx: number, tex: BlockTextures): THREE.CanvasTexture {
  switch (bt) {
    case BlockType.GRASS:
      if (faceIdx === 2) return tex.grassTop;
      if (faceIdx === 3) return tex.dirt;
      return tex.grassSide;
    case BlockType.DIRT: return tex.dirt;
    case BlockType.STONE: return tex.stone;
    case BlockType.SAND: return tex.sand;
    case BlockType.WATER: return tex.water;
    case BlockType.LOG:
      return (faceIdx === 2 || faceIdx === 3) ? tex.logTop : tex.logSide;
    case BlockType.LEAVES: return tex.leaves;
    case BlockType.SNOW:
      if (faceIdx === 2) return tex.snow;
      if (faceIdx === 3) return tex.dirt;
      return tex.grassSide;
    case BlockType.GRAVEL: return tex.gravel;
    case BlockType.COAL_ORE: return tex.coalOre;
    case BlockType.IRON_ORE: return tex.ironOre;
    case BlockType.CACTUS: return tex.cactusSide;
    case BlockType.BEDROCK: return tex.bedrock;
    default: return tex.stone;
  }
}

interface FaceGroup {
  positions: number[];
  normals: number[];
  uvs: number[];
  indices: number[];
  count: number;
  texture: THREE.CanvasTexture;
  transparent: boolean;
  blockType: BlockType;
}

export interface ChunkMeshResult {
  solidMesh: THREE.Mesh | null;
  transparentMesh: THREE.Mesh | null;
}

export function buildChunkMesh(
  chunk: ChunkData,
  neighbors: { px?: ChunkData; nx?: ChunkData; pz?: ChunkData; nz?: ChunkData },
  tex: BlockTextures,
  chunkX: number,
  chunkZ: number
): ChunkMeshResult {
  function getWorldBlock(lx: number, ly: number, lz: number): BlockType {
    if (ly < 0 || ly >= CHUNK_HEIGHT) return BlockType.AIR;
    if (lx < 0) {
      if (!neighbors.nx) return BlockType.STONE;
      return getBlock(neighbors.nx, lx + CHUNK_SIZE, ly, lz);
    }
    if (lx >= CHUNK_SIZE) {
      if (!neighbors.px) return BlockType.STONE;
      return getBlock(neighbors.px, lx - CHUNK_SIZE, ly, lz);
    }
    if (lz < 0) {
      if (!neighbors.nz) return BlockType.STONE;
      return getBlock(neighbors.nz, lx, ly, lz + CHUNK_SIZE);
    }
    if (lz >= CHUNK_SIZE) {
      if (!neighbors.pz) return BlockType.STONE;
      return getBlock(neighbors.pz, lx, ly, lz - CHUNK_SIZE);
    }
    return getBlock(chunk, lx, ly, lz);
  }

  const groups = new Map<string, FaceGroup>();
  const solidGroups: FaceGroup[] = [];
  const transGroups: FaceGroup[] = [];

  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    for (let ly = 0; ly < CHUNK_HEIGHT; ly++) {
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        const bt = getBlock(chunk, lx, ly, lz);
        if (bt === BlockType.AIR) continue;

        const isWater = bt === BlockType.WATER;
        const isLeaves = bt === BlockType.LEAVES;
        const isTrans = isWater || isLeaves;

        for (const face of FACES) {
          const nx = lx + face.normal[0];
          const ny = ly + face.normal[1];
          const nz = lz + face.normal[2];
          const neighbor = getWorldBlock(nx, ny, nz);

          // Culling
          if (isOpaque(neighbor)) continue;
          if (isWater && neighbor === BlockType.WATER) continue;
          if (isLeaves && neighbor === BlockType.LEAVES) continue;

          const texture = getTexture(bt, face.faceIdx, tex);
          const key = `${bt}_${face.faceIdx}_${isTrans}`;

          if (!groups.has(key)) {
            const group: FaceGroup = {
              positions: [], normals: [], uvs: [], indices: [],
              count: 0, texture, transparent: isTrans, blockType: bt,
            };
            groups.set(key, group);
            if (isTrans) transGroups.push(group);
            else solidGroups.push(group);
          }

          const g = groups.get(key)!;
          const base = g.count * 4;

          for (let i = 0; i < 4; i++) {
            const c = face.corners[i];
            g.positions.push(lx + c[0], ly + c[1], lz + c[2]);
            g.normals.push(...face.normal);
            g.uvs.push(...UV_CORNERS[i]);
          }

          g.indices.push(base, base+1, base+2, base, base+2, base+3);
          g.count++;
        }
      }
    }
  }

  function buildMultiMaterialMesh(faceGroups: FaceGroup[]): THREE.Mesh | null {
    if (faceGroups.length === 0) return null;

    const allPositions: number[] = [];
    const allNormals: number[] = [];
    const allUVs: number[] = [];
    const allIndices: number[] = [];
    const materials: THREE.Material[] = [];

    let vertexOffset = 0;
    let indexOffset = 0;

    const geo = new THREE.BufferGeometry();

    for (let gi = 0; gi < faceGroups.length; gi++) {
      const g = faceGroups[gi];
      if (g.count === 0) continue;

      materials.push(new THREE.MeshLambertMaterial({
        map: g.texture,
        transparent: g.transparent,
        alphaTest: g.transparent ? 0.1 : 0,
      }));

      const startIndex = allIndices.length;
      allPositions.push(...g.positions);
      allNormals.push(...g.normals);
      allUVs.push(...g.uvs);
      allIndices.push(...g.indices.map(i => i + vertexOffset));
      geo.addGroup(startIndex, g.indices.length, gi);
      vertexOffset += g.count * 4;
      indexOffset += g.indices.length;
    }

    // suppress unused var warning
    void indexOffset;

    geo.setAttribute('position', new THREE.Float32BufferAttribute(allPositions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(allNormals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(allUVs, 2));
    geo.setIndex(allIndices);

    const mesh = new THREE.Mesh(geo, materials);
    mesh.position.set(chunkX * CHUNK_SIZE, 0, chunkZ * CHUNK_SIZE);
    return mesh;
  }

  return {
    solidMesh: buildMultiMaterialMesh(solidGroups),
    transparentMesh: buildMultiMaterialMesh(transGroups),
  };
}
