import React from 'react';
import { Inventory, matchRecipe, CRAFTING_RECIPES } from '../game/inventory';
import { BlockType, BLOCK_DISPLAY_NAME } from '../game/blocks';
import BlockIcon from './BlockIcon';

interface CraftingScreenProps {
  inventory: Inventory;
  onClose: () => void;
}

export default function CraftingScreen({ inventory, onClose }: CraftingScreenProps) {
  const [grid, setGrid] = React.useState<(BlockType | null)[][]>([
    [null, null],
    [null, null],
  ]);
  const [result, setResult] = React.useState<{ block: BlockType; count: number } | null>(null);
  const [message, setMessage] = React.useState('');

  const updateGrid = (newGrid: (BlockType | null)[][]) => {
    setGrid(newGrid);
    const recipe = matchRecipe(newGrid);
    setResult(recipe ? { block: recipe.result, count: recipe.count } : null);
  };

  const setGridCell = (r: number, c: number, block: BlockType | null) => {
    const newGrid = grid.map(row => [...row]);
    newGrid[r][c] = block;
    updateGrid(newGrid);
  };

  const clearGrid = () => {
    updateGrid([[null, null], [null, null]]);
    setMessage('');
  };

  const craft = () => {
    if (!result) return;
    const recipe = matchRecipe(grid);
    if (!recipe) return;

    // Check inventory has required blocks
    const needed: Record<number, number> = {};
    for (const row of grid) {
      for (const cell of row) {
        if (cell !== null) needed[cell] = (needed[cell] ?? 0) + 1;
      }
    }

    // Check availability
    for (const [blockStr, count] of Object.entries(needed)) {
      const block = parseInt(blockStr) as BlockType;
      let available = 0;
      for (const slot of inventory.slots) {
        if (slot.block === block) available += slot.count;
      }
      if (available < count) {
        setMessage(`❌ Not enough ${BLOCK_DISPLAY_NAME[block]}!`);
        return;
      }
    }

    // Consume materials
    for (const [blockStr, count] of Object.entries(needed)) {
      const block = parseInt(blockStr) as BlockType;
      let toRemove = count;
      for (let i = 0; i < inventory.slots.length && toRemove > 0; i++) {
        if (inventory.slots[i].block === block) {
          const remove = Math.min(toRemove, inventory.slots[i].count);
          inventory.removeBlock(i, remove);
          toRemove -= remove;
        }
      }
    }

    inventory.addBlock(recipe.result, recipe.count);
    setMessage(`✅ Crafted ${recipe.count}x ${BLOCK_DISPLAY_NAME[recipe.result]}!`);
    clearGrid();
  };

  const slotStyle = (hasBlock: boolean): React.CSSProperties => ({
    width: 52, height: 52,
    background: hasBlock ? '#5a4a33' : '#3a2a1a',
    border: '3px solid #6a5033',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer',
    boxSizing: 'border-box',
    position: 'relative',
    transition: 'background 0.1s',
    imageRendering: 'pixelated',
  });

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      backdropFilter: 'blur(4px)',
      zIndex: 300,
    }}>
      <div style={{
        background: 'linear-gradient(145deg, #3a2d1e, #2a1e0e)',
        border: '3px solid #8a7050',
        padding: 28,
        display: 'flex', flexDirection: 'column', gap: 16,
        boxShadow: '0 12px 40px rgba(0,0,0,0.9), inset 0 1px 0 rgba(255,200,100,0.15)',
        minWidth: 480,
      }}>
        {/* Title */}
        <div style={{
          fontFamily: 'monospace', fontSize: 20, fontWeight: 'bold',
          color: '#ffd280', letterSpacing: 3, textAlign: 'center',
          textShadow: '2px 2px 0 #000',
          borderBottom: '2px solid #6a5033', paddingBottom: 10,
        }}>
          🔨 CRAFTING TABLE
        </div>

        <div style={{ display: 'flex', gap: 28, alignItems: 'center', justifyContent: 'center' }}>
          {/* 2x2 Crafting Grid */}
          <div>
            <div style={{
              fontFamily: 'monospace', fontSize: 11, color: '#aaa',
              marginBottom: 6, textAlign: 'center', letterSpacing: 2,
            }}>
              INGREDIENTS
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {grid.map((row, r) => (
                <div key={r} style={{ display: 'flex', gap: 3 }}>
                  {row.map((cell, c) => (
                    <div
                      key={c}
                      style={slotStyle(cell !== null)}
                      onClick={() => setGridCell(r, c, null)}
                      title={cell !== null ? `Click to remove ${BLOCK_DISPLAY_NAME[cell]}` : 'Empty'}
                    >
                      {cell !== null && <BlockIcon block={cell} size={32} />}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <button
              onClick={clearGrid}
              style={{
                fontFamily: 'monospace', fontSize: 10, marginTop: 6,
                background: 'rgba(150,50,50,0.4)', border: '1px solid #aa4444',
                color: '#ff8888', padding: '4px 10px', cursor: 'pointer',
                letterSpacing: 1, width: '100%',
              }}
            >
              CLEAR
            </button>
          </div>

          {/* Arrow */}
          <div style={{
            fontSize: 28, color: result ? '#ffd280' : '#555',
            textShadow: result ? '0 0 10px rgba(255,210,128,0.5)' : 'none',
            transition: 'all 0.2s',
          }}>
            ➜
          </div>

          {/* Result */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <div style={{
              fontFamily: 'monospace', fontSize: 11, color: '#aaa',
              letterSpacing: 2,
            }}>
              RESULT
            </div>
            <div style={{
              ...slotStyle(result !== null),
              width: 64, height: 64,
              border: `3px solid ${result ? '#ffd280' : '#6a5033'}`,
              boxShadow: result ? '0 0 16px rgba(255,210,128,0.3)' : 'none',
            }}>
              {result && <BlockIcon block={result.block} size={44} />}
              {result && result.count > 1 && (
                <span style={{
                  position: 'absolute', bottom: 2, right: 3,
                  fontSize: 11, fontFamily: 'monospace',
                  color: '#fff', textShadow: '1px 1px 0 #000',
                  fontWeight: 'bold',
                }}>
                  {result.count}
                </span>
              )}
            </div>
            {result && (
              <div style={{
                fontFamily: 'monospace', fontSize: 10,
                color: '#ffd280', textAlign: 'center',
                maxWidth: 80,
              }}>
                {BLOCK_DISPLAY_NAME[result.block]}
              </div>
            )}
          </div>
        </div>

        {/* Recipe list */}
        <div style={{
          background: 'rgba(0,0,0,0.3)',
          border: '1px solid #6a5033',
          padding: 10,
          maxHeight: 140,
          overflowY: 'auto',
        }}>
          <div style={{
            fontFamily: 'monospace', fontSize: 10, color: '#aaa',
            letterSpacing: 2, marginBottom: 6,
          }}>
            KNOWN RECIPES:
          </div>
          {CRAFTING_RECIPES.map((recipe, i) => (
            <div
              key={i}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '3px 0', cursor: 'pointer',
                borderBottom: '1px solid rgba(106,80,51,0.3)',
              }}
              onClick={() => {
                // Auto-fill grid with this recipe
                updateGrid(recipe.pattern.map(row =>
                  row.map(cell => cell)
                ) as (BlockType | null)[][]);
              }}
            >
              <BlockIcon block={recipe.result} size={18} />
              <span style={{
                fontFamily: 'monospace', fontSize: 10,
                color: '#ccaa77',
              }}>
                {recipe.name} → {recipe.count}x {BLOCK_DISPLAY_NAME[recipe.result]}
              </span>
              <span style={{
                fontFamily: 'monospace', fontSize: 9, color: '#aaa',
                marginLeft: 'auto',
              }}>
                [Click to fill]
              </span>
            </div>
          ))}
        </div>

        {/* Place blocks in grid from inventory */}
        <div>
          <div style={{
            fontFamily: 'monospace', fontSize: 10, color: '#aaa',
            letterSpacing: 2, marginBottom: 6,
          }}>
            YOUR BLOCKS (click to place in grid):
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
            {inventory.slots
              .filter(s => s.block !== null && s.count > 0)
              .filter((s, i, arr) => arr.findIndex(x => x.block === s.block) === i)
              .map((slot, i) => (
                <div
                  key={i}
                  style={{
                    width: 36, height: 36,
                    background: '#5a4a33',
                    border: '2px solid #8a7050',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer',
                    position: 'relative',
                  }}
                  onClick={() => {
                    // Place in first empty grid cell
                    for (let r = 0; r < 2; r++) {
                      for (let c = 0; c < 2; c++) {
                        if (grid[r][c] === null) {
                          setGridCell(r, c, slot.block!);
                          return;
                        }
                      }
                    }
                  }}
                  title={BLOCK_DISPLAY_NAME[slot.block!]}
                >
                  <BlockIcon block={slot.block!} size={22} />
                </div>
              ))}
          </div>
        </div>

        {/* Status message */}
        {message && (
          <div style={{
            fontFamily: 'monospace', fontSize: 12,
            color: message.startsWith('✅') ? '#88ff88' : '#ff8888',
            textAlign: 'center', textShadow: '1px 1px 0 #000',
          }}>
            {message}
          </div>
        )}

        {/* Buttons */}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
          <button
            onClick={craft}
            disabled={!result}
            style={{
              fontFamily: 'monospace', fontSize: 14,
              background: result ? '#5a7a3a' : '#2a3a1a',
              border: `2px solid ${result ? '#8aaa5a' : '#3a4a2a'}`,
              color: result ? '#fff' : '#666', padding: '10px 24px',
              cursor: result ? 'pointer' : 'default',
              letterSpacing: 2, fontWeight: 'bold',
              textShadow: result ? '1px 1px 0 #000' : 'none',
              transition: 'all 0.1s',
            }}
          >
            ✨ CRAFT
          </button>
          <button
            onClick={onClose}
            style={{
              fontFamily: 'monospace', fontSize: 14,
              background: '#5a3a2a', border: '2px solid #aa6644',
              color: '#fff', padding: '10px 24px', cursor: 'pointer',
              letterSpacing: 2, fontWeight: 'bold',
              textShadow: '1px 1px 0 #000',
            }}
          >
            ← BACK
          </button>
        </div>
      </div>
    </div>
  );
}
