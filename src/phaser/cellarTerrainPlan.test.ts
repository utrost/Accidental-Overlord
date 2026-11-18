import { describe, expect, it } from 'vitest';
import { createInitialTiles, type Tile } from '../gameLogic';
import { createCellarTerrainPlan } from './cellarTerrainPlan';

describe('cellar terrain presentation', () => {
  it('shows every playable tile and diggable frontier without a distant rock carpet', () => {
    const tiles = createInitialTiles();
    const plan = createCellarTerrainPlan(tiles);
    const visible = new Set(plan.map(({ tile }) => `${tile.row},${tile.col}`));
    for (const tile of tiles.flat()) {
      const adjacent = tiles.flat().some(point => point.kind !== 'rock' && Math.abs(point.row - tile.row) + Math.abs(point.col - tile.col) === 1);
      expect(visible.has(`${tile.row},${tile.col}`)).toBe(tile.kind !== 'rock' || adjacent);
    }
    expect(visible.has('19,19')).toBe(false);
  });

  it('updates the frontier after an edit without changing tiles or caching old geometry', () => {
    const tiles = createInitialTiles();
    const before = structuredClone(tiles);
    const first = createCellarTerrainPlan(tiles);
    expect(tiles).toEqual(before);
    tiles[1][1].kind = 'dug';
    expect(createCellarTerrainPlan(tiles).some(({ tile }) => tile.row === 2 && tile.col === 1)).toBe(true);
    expect(first.some(({ tile }) => tile.row === 2 && tile.col === 1)).toBe(false);
  });

  it('uses low cutaway faces only on the back edges of excavated cells', () => {
    const tiles: Tile[][] = Array.from({ length: 3 }, (_, row) => Array.from({ length: 3 }, (_, col) => ({ row, col, kind: row === 1 && col === 1 ? 'dug' : 'rock' })));
    expect(createCellarTerrainPlan(tiles).find(({ tile }) => tile.kind === 'dug')).toMatchObject({ northWall: true, westWall: true });
    expect(createCellarTerrainPlan(tiles).filter(({ tile }) => tile.kind === 'rock').every(cell => !cell.northWall && !cell.westWall)).toBe(true);
    expect(createCellarTerrainPlan([])).toEqual([]);
  });
});
