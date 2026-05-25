import * as THREE from 'three';
import type { BlockTextures } from './textures';

export enum BlockType {
  AIR = 0,
  GRASS = 1,
  DIRT = 2,
  STONE = 3,
  SAND = 4,
  WATER = 5,
  LOG = 6,
  LEAVES = 7,
  SNOW = 8,
  GRAVEL = 9,
  COAL_ORE = 10,
  IRON_ORE = 11,
  CACTUS = 12,
  BEDROCK = 13,
}

export interface BlockDef {
  name: string;
  solid: boolean;
  transparent: boolean;
  liquid: boolean;
  hardness: number;
  drop: BlockType;
  dropCount: [number, number];
  getMaterials: (tex: BlockTextures) => THREE.Material[];
}

function mat(texture: THREE.Texture, transparent = false) {
  return new THREE.MeshLambertMaterial({
    map: texture,
    transparent,
    alphaTest: transparent ? 0.1 : 0,
  });
}

export function getBlockDefs(_tex: BlockTextures): Record<number, BlockDef> {
  return {
    [BlockType.AIR]: {
      name: 'Air', solid: false, transparent: true, liquid: false,
      hardness: 0, drop: BlockType.AIR, dropCount: [0, 0],
      getMaterials: () => [],
    },
    [BlockType.GRASS]: {
      name: 'Grass', solid: true, transparent: false, liquid: false,
      hardness: 2, drop: BlockType.DIRT, dropCount: [1, 1],
      getMaterials: (t) => [
        mat(t.grassSide), mat(t.grassSide),
        mat(t.grassTop), mat(t.dirt),
        mat(t.grassSide), mat(t.grassSide),
      ],
    },
    [BlockType.DIRT]: {
      name: 'Dirt', solid: true, transparent: false, liquid: false,
      hardness: 2, drop: BlockType.DIRT, dropCount: [1, 1],
      getMaterials: (t) => Array(6).fill(null).map(() => mat(t.dirt)),
    },
    [BlockType.STONE]: {
      name: 'Stone', solid: true, transparent: false, liquid: false,
      hardness: 5, drop: BlockType.STONE, dropCount: [1, 1],
      getMaterials: (t) => Array(6).fill(null).map(() => mat(t.stone)),
    },
    [BlockType.SAND]: {
      name: 'Sand', solid: true, transparent: false, liquid: false,
      hardness: 2, drop: BlockType.SAND, dropCount: [1, 1],
      getMaterials: (t) => Array(6).fill(null).map(() => mat(t.sand)),
    },
    [BlockType.WATER]: {
      name: 'Water', solid: false, transparent: true, liquid: true,
      hardness: 0, drop: BlockType.AIR, dropCount: [0, 0],
      getMaterials: (t) => Array(6).fill(null).map(() => mat(t.water, true)),
    },
    [BlockType.LOG]: {
      name: 'Log', solid: true, transparent: false, liquid: false,
      hardness: 3, drop: BlockType.LOG, dropCount: [1, 1],
      getMaterials: (t) => [
        mat(t.logSide), mat(t.logSide),
        mat(t.logTop), mat(t.logTop),
        mat(t.logSide), mat(t.logSide),
      ],
    },
    [BlockType.LEAVES]: {
      name: 'Leaves', solid: true, transparent: true, liquid: false,
      hardness: 1, drop: BlockType.AIR, dropCount: [0, 0],
      getMaterials: (t) => Array(6).fill(null).map(() => mat(t.leaves, true)),
    },
    [BlockType.SNOW]: {
      name: 'Snow', solid: true, transparent: false, liquid: false,
      hardness: 1, drop: BlockType.SNOW, dropCount: [1, 1],
      getMaterials: (t) => [
        mat(t.grassSide), mat(t.grassSide),
        mat(t.snow), mat(t.dirt),
        mat(t.grassSide), mat(t.grassSide),
      ],
    },
    [BlockType.GRAVEL]: {
      name: 'Gravel', solid: true, transparent: false, liquid: false,
      hardness: 3, drop: BlockType.GRAVEL, dropCount: [1, 1],
      getMaterials: (t) => Array(6).fill(null).map(() => mat(t.gravel)),
    },
    [BlockType.COAL_ORE]: {
      name: 'Coal Ore', solid: true, transparent: false, liquid: false,
      hardness: 6, drop: BlockType.COAL_ORE, dropCount: [1, 3],
      getMaterials: (t) => Array(6).fill(null).map(() => mat(t.coalOre)),
    },
    [BlockType.IRON_ORE]: {
      name: 'Iron Ore', solid: true, transparent: false, liquid: false,
      hardness: 7, drop: BlockType.IRON_ORE, dropCount: [1, 1],
      getMaterials: (t) => Array(6).fill(null).map(() => mat(t.ironOre)),
    },
    [BlockType.CACTUS]: {
      name: 'Cactus', solid: true, transparent: false, liquid: false,
      hardness: 1, drop: BlockType.CACTUS, dropCount: [1, 1],
      getMaterials: (t) => Array(6).fill(null).map(() => mat(t.cactusSide)),
    },
    [BlockType.BEDROCK]: {
      name: 'Bedrock', solid: true, transparent: false, liquid: false,
      hardness: 999, drop: BlockType.AIR, dropCount: [0, 0],
      getMaterials: (t) => Array(6).fill(null).map(() => mat(t.bedrock)),
    },
  };
}

export const BLOCK_DISPLAY_NAME: Record<number, string> = {
  [BlockType.AIR]: 'Air',
  [BlockType.GRASS]: 'Grass Block',
  [BlockType.DIRT]: 'Dirt',
  [BlockType.STONE]: 'Stone',
  [BlockType.SAND]: 'Sand',
  [BlockType.WATER]: 'Water',
  [BlockType.LOG]: 'Oak Log',
  [BlockType.LEAVES]: 'Oak Leaves',
  [BlockType.SNOW]: 'Snow Block',
  [BlockType.GRAVEL]: 'Gravel',
  [BlockType.COAL_ORE]: 'Coal Ore',
  [BlockType.IRON_ORE]: 'Iron Ore',
  [BlockType.CACTUS]: 'Cactus',
  [BlockType.BEDROCK]: 'Bedrock',
};

export const BLOCK_COLOR: Record<number, string> = {
  [BlockType.AIR]: 'transparent',
  [BlockType.GRASS]: '#55aa22',
  [BlockType.DIRT]: '#886644',
  [BlockType.STONE]: '#888888',
  [BlockType.SAND]: '#ddcc88',
  [BlockType.WATER]: '#3355cc',
  [BlockType.LOG]: '#664422',
  [BlockType.LEAVES]: '#336622',
  [BlockType.SNOW]: '#eeeeff',
  [BlockType.GRAVEL]: '#999999',
  [BlockType.COAL_ORE]: '#444455',
  [BlockType.IRON_ORE]: '#bb9977',
  [BlockType.CACTUS]: '#336633',
  [BlockType.BEDROCK]: '#222222',
};

export const PLACEABLE_BLOCKS: BlockType[] = [
  BlockType.GRASS, BlockType.DIRT, BlockType.STONE, BlockType.SAND,
  BlockType.LOG, BlockType.LEAVES, BlockType.GRAVEL, BlockType.CACTUS,
];
