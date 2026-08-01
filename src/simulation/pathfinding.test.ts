import { describe, expect, it } from 'vitest';
import { HEART, HERO_ENTRY, createInitialTiles } from '../gameLogic';
import { findGridPath } from './pathfinding';

describe('findGridPath', () => {
  it('finds the starter route with injected bounds and passability', () => {
    const tiles = createInitialTiles();

    const path = findGridPath({
      start: HERO_ENTRY,
      goal: HEART,
      rows: tiles.length,
      cols: tiles[0].length,
      isPassable: point => tiles[point.row][point.col].kind !== 'rock',
    });

    expect(path[0]).toEqual(HERO_ENTRY);
    expect(path[path.length - 1]).toEqual(HEART);
    expect(path.every(point => tiles[point.row][point.col].kind !== 'rock')).toBe(true);
  });

  it('returns an empty path when custom passability blocks the goal', () => {
    const path = findGridPath({
      start: { row: 0, col: 0 },
      goal: { row: 0, col: 2 },
      rows: 1,
      cols: 3,
      isPassable: point => point.col !== 1,
    });

    expect(path).toEqual([]);
  });

  it('supports weighted movement costs for future path steering', () => {
    const path = findGridPath({
      start: { row: 0, col: 0 },
      goal: { row: 0, col: 2 },
      rows: 2,
      cols: 3,
      isPassable: () => true,
      movementCost: point => (point.row === 0 && point.col === 1 ? 10 : 1),
    });

    expect(path).toEqual([
      { row: 0, col: 0 },
      { row: 1, col: 0 },
      { row: 1, col: 1 },
      { row: 1, col: 2 },
      { row: 0, col: 2 },
    ]);
  });
});
