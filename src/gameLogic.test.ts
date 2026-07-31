import { describe, expect, it } from 'vitest';
import {
  COLS,
  HEART,
  ROWS,
  createInitialResources,
  createInitialTiles,
  digTile,
  findPath,
  resourceLabels,
} from './gameLogic';

describe('starter scenario', () => {
  it('creates a known-good dug route from the hero entry to the Turnip Box Heart', () => {
    const tiles = createInitialTiles();
    const path = findPath(tiles, 0, 0, HEART.row, HEART.col);

    expect(path.length).toBeGreaterThan(1);
    expect(path[0]).toEqual({ row: 0, col: 0 });
    expect(path[path.length - 1]).toEqual(HEART);
  });

  it('keeps the map dimensions stable for rendering and mobile tests', () => {
    const tiles = createInitialTiles();

    expect(tiles).toHaveLength(ROWS);
    expect(tiles.every(row => row.length === COLS)).toBe(true);
  });
});

describe('pathfinding', () => {
  it('does not route through rock tiles', () => {
    const tiles = createInitialTiles();
    const path = findPath(tiles, 0, 0, HEART.row, HEART.col);

    expect(path.every(point => tiles[point.row][point.col].kind !== 'rock')).toBe(true);
  });
});

describe('resource labels', () => {
  it('uses the economy design language in the app-facing labels', () => {
    expect(resourceLabels.loot).toBe('Loot');
    expect(resourceLabels.materials).toBe('Materials');
    expect(resourceLabels.rumor).toBe('Rumor');
    expect(resourceLabels.turnipBox).toBe('Turnip Box');
  });
});

describe('dig economy', () => {
  it('converts loot into rumor and materials when digging rock', () => {
    const tiles = createInitialTiles();
    const resources = createInitialResources();
    const before = { ...resources };

    const result = digTile(tiles, resources, 1, 0);

    expect(result).toBe(true);
    expect(tiles[1][0].kind).toBe('dug');
    expect(resources.loot).toBe(before.loot - 1);
    expect(resources.materials).toBe(before.materials + 2);
    expect(resources.rumor).toBe(before.rumor + 1);
  });

  it('does not charge resources when digging an already dug starter tile', () => {
    const tiles = createInitialTiles();
    const resources = createInitialResources();
    const before = { ...resources };

    const result = digTile(tiles, resources, 0, 0);

    expect(result).toBe(false);
    expect(resources).toEqual(before);
  });
});
