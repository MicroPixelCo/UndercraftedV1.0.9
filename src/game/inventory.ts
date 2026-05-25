import { BlockType, BLOCK_DISPLAY_NAME } from './blocks';

export interface InventorySlot {
  block: BlockType | null;
  count: number;
}

export const HOTBAR_SIZE = 9;
export const INVENTORY_ROWS = 4;
export const INVENTORY_COLS = 9;

// Crafting recipes: [input 2x2 grid flattened] -> output
export interface CraftingRecipe {
  pattern: (BlockType | null)[][];
  result: BlockType;
  count: number;
  name: string;
}

export const CRAFTING_RECIPES: CraftingRecipe[] = [
  {
    name: 'Dirt from Grass',
    pattern: [
      [BlockType.GRASS, null],
      [null, null],
    ],
    result: BlockType.DIRT,
    count: 1,
  },
  {
    name: 'Stone Stack',
    pattern: [
      [BlockType.STONE, BlockType.STONE],
      [null, null],
    ],
    result: BlockType.STONE,
    count: 4,
  },
  {
    name: 'Sand Pack',
    pattern: [
      [BlockType.SAND, BlockType.SAND],
      [BlockType.SAND, BlockType.SAND],
    ],
    result: BlockType.SAND,
    count: 8,
  },
  {
    name: 'Gravel to Sand',
    pattern: [
      [BlockType.GRAVEL, null],
      [null, null],
    ],
    result: BlockType.SAND,
    count: 1,
  },
];

export function matchRecipe(grid: (BlockType | null)[][]): CraftingRecipe | null {
  for (const recipe of CRAFTING_RECIPES) {
    let match = true;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const expected = recipe.pattern[r]?.[c] ?? null;
        const got = grid[r]?.[c] ?? null;
        if (expected !== got) { match = false; break; }
      }
      if (!match) break;
    }
    if (match) return recipe;
  }
  return null;
}

export class Inventory {
  slots: InventorySlot[] = [];

  constructor() {
    const total = INVENTORY_ROWS * INVENTORY_COLS;
    this.slots = Array(total).fill(null).map(() => ({ block: null, count: 0 }));
    this.addBlock(BlockType.DIRT, 32);
    this.addBlock(BlockType.STONE, 16);
    this.addBlock(BlockType.GRASS, 8);
  }

  getHotbarSlots(): InventorySlot[] {
    return this.slots.slice(27, 36);
  }

  getMainSlots(): InventorySlot[] {
    return this.slots.slice(0, 27);
  }

  addBlock(block: BlockType, count = 1): boolean {
    for (const slot of this.slots) {
      if (slot.block === block && slot.count < 64) {
        const canAdd = Math.min(count, 64 - slot.count);
        slot.count += canAdd;
        count -= canAdd;
        if (count === 0) return true;
      }
    }
    for (const slot of this.slots) {
      if (slot.block === null || slot.count === 0) {
        const canAdd = Math.min(count, 64);
        slot.block = block;
        slot.count = canAdd;
        count -= canAdd;
        if (count === 0) return true;
      }
    }
    return count === 0;
  }

  removeBlock(slotIndex: number, count = 1): boolean {
    const slot = this.slots[slotIndex];
    if (!slot || !slot.block || slot.count < count) return false;
    slot.count -= count;
    if (slot.count === 0) slot.block = null;
    return true;
  }

  getSelectedBlock(hotbarIndex: number): BlockType | null {
    const slot = this.getHotbarSlots()[hotbarIndex];
    return slot?.block ?? null;
  }

  swapSlots(a: number, b: number) {
    const tmp = { ...this.slots[a] };
    this.slots[a] = { ...this.slots[b] };
    this.slots[b] = tmp;
  }

  getDisplayName(block: BlockType | null): string {
    if (block === null) return '';
    return BLOCK_DISPLAY_NAME[block] ?? 'Unknown';
  }
}
