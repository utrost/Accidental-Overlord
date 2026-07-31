import { describe, expect, it } from 'vitest';
import {
  COLS,
  HEART,
  ROWS,
  createInitialResources,
  createInitialTiles,
  digTile,
  findPath,
  createInitialRunStats,
  createWavePlan,
  finishWave,
  markHeroDefeated,
  markRatLost,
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

describe('wave lifecycle', () => {
  it('scales the next hero count from wave number and rumor', () => {
    expect(createWavePlan(1, 0).heroesToSpawn).toBe(3);
    expect(createWavePlan(2, 11).heroesToSpawn).toBe(6);
    expect(createWavePlan(20, 100).heroesToSpawn).toBe(10);
  });

  it('records run summary counters for defeated heroes and lost rats', () => {
    const stats = createInitialRunStats();

    markHeroDefeated(stats);
    markHeroDefeated(stats);
    markRatLost(stats);

    expect(stats.heroesDefeated).toBe(2);
    expect(stats.ratsLost).toBe(1);
  });

  it('pays a wave completion reward exactly once from the defeated hero count', () => {
    const resources = createInitialResources();
    const stats = createInitialRunStats();
    markHeroDefeated(stats);
    markHeroDefeated(stats);
    const before = { ...resources };

    const result = finishWave(resources, stats, 1);
    const secondResult = finishWave(resources, stats, 1);

    expect(result.completed).toBe(true);
    expect(result.message).toContain('Wave 1 survived');
    expect(resources.loot).toBe(before.loot + 2);
    expect(resources.materials).toBe(before.materials + 2);
    expect(stats.wavesSurvived).toBe(1);
    expect(stats.lootGained).toBe(2);
    expect(stats.materialsGained).toBe(2);
    expect(secondResult.completed).toBe(false);
    expect(resources.loot).toBe(before.loot + 2);
  });

  it('uses only newly defeated heroes for later wave rewards', () => {
    const resources = createInitialResources();
    const stats = createInitialRunStats();
    markHeroDefeated(stats);
    markHeroDefeated(stats);
    finishWave(resources, stats, 1);
    const afterWaveOne = { ...resources };

    markHeroDefeated(stats);
    const result = finishWave(resources, stats, 2);

    expect(result.completed).toBe(true);
    expect(resources.loot).toBe(afterWaveOne.loot + 1);
    expect(resources.materials).toBe(afterWaveOne.materials + 1);
    expect(stats.wavesSurvived).toBe(2);
  });
});
