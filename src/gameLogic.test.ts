import { describe, expect, it } from 'vitest';
import {
  COLS,
  HEART,
  ROWS,
  applyCameraPan,
  calculateRoomWaveRumor,
  canPlaceRat,
  canPlaceGuardZone,
  clampCameraZoom,
  createInitialGuardZones,
  createInitialResources,
  createInitialRooms,
  createInitialTraps,
  createInitialRunStats,
  createInitialTiles,
  createWavePlan,
  digTile,
  findPath,
  finishWave,
  getGuardZoneForPoint,
  getNearestGuardZone,
  markHeroDefeated,
  markRatLost,
  nextCameraZoomFromPinch,
  nextCameraZoomFromWheel,
  placeGuardZone,
  placeRoom,
  placeTrap,
  getRatCapacity,
  getRoomCounts,
  getNearestReachableTreasuryTarget,
  getTreasuryTargets,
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

  it('rejects non-free digging that is not adjacent to existing passable dungeon tiles', () => {
    const tiles = createInitialTiles();
    const resources = createInitialResources();
    const before = { ...resources };

    const result = digTile(tiles, resources, 5, 5);

    expect(result).toBe(false);
    expect(tiles[5][5].kind).toBe('rock');
    expect(resources).toEqual(before);
  });
});

describe('rooms', () => {
  it('creates an empty room overlay matching the tile grid', () => {
    const rooms = createInitialRooms();

    expect(rooms).toHaveLength(ROWS);
    expect(rooms.every(row => row.length === COLS)).toBe(true);
    expect(getRoomCounts(rooms)).toEqual({ treasury: 0, lair: 0 });
  });

  it('places treasury only on dug tiles and spends materials', () => {
    const tiles = createInitialTiles();
    const rooms = createInitialRooms();
    const resources = { ...createInitialResources(), materials: 5 };

    const placed = placeRoom(rooms, tiles, resources, 0, 1, 'treasury');
    const blockedByRock = placeRoom(rooms, tiles, resources, 2, 2, 'treasury');

    expect(placed).toBe(true);
    expect(blockedByRock).toBe(false);
    expect(rooms[0][1]).toBe('treasury');
    expect(resources.materials).toBe(1);
    expect(getRoomCounts(rooms)).toEqual({ treasury: 1, lair: 0 });
  });

  it('places lairs to increase rat capacity', () => {
    const tiles = createInitialTiles();
    const rooms = createInitialRooms();
    const resources = { ...createInitialResources(), materials: 6 };

    expect(placeRoom(rooms, tiles, resources, 0, 2, 'lair')).toBe(true);
    expect(placeRoom(rooms, tiles, resources, 0, 3, 'lair')).toBe(true);

    expect(getRoomCounts(rooms)).toEqual({ treasury: 0, lair: 2 });
    expect(getRatCapacity(rooms)).toBe(5);
    expect(canPlaceRat(4, rooms)).toBe(true);
    expect(canPlaceRat(5, rooms)).toBe(false);
  });

  it('grants a small rat-capacity bonus for connected Lair footprints', () => {
    const tiles = createInitialTiles();
    const connectedRooms = createInitialRooms();
    const separatedRooms = createInitialRooms();
    const connectedResources = { ...createInitialResources(), materials: 6 };
    const separatedResources = { ...createInitialResources(), materials: 6 };

    expect(placeRoom(connectedRooms, tiles, connectedResources, 0, 2, 'lair')).toBe(true);
    expect(placeRoom(connectedRooms, tiles, connectedResources, 0, 3, 'lair')).toBe(true);
    expect(placeRoom(separatedRooms, tiles, separatedResources, 0, 2, 'lair')).toBe(true);
    expect(placeRoom(separatedRooms, tiles, separatedResources, 0, 8, 'lair')).toBe(true);

    expect(getRatCapacity(connectedRooms)).toBe(5);
    expect(getRatCapacity(separatedRooms)).toBe(4);
  });

  it('adds rumor pressure from treasury tiles at wave start', () => {
    const rooms = createInitialRooms();
    const tiles = createInitialTiles();
    const resources = createInitialResources();
    resources.materials = 8;

    placeRoom(rooms, tiles, resources, 0, 1, 'treasury');
    placeRoom(rooms, tiles, resources, 0, 3, 'treasury');

    expect(calculateRoomWaveRumor(rooms)).toBe(2);
  });

  it('unlocks an extra treasury pressure bonus for connected vault footprints', () => {
    const rooms = createInitialRooms();
    const tiles = createInitialTiles();
    const resources = createInitialResources();
    resources.materials = 8;

    placeRoom(rooms, tiles, resources, 0, 1, 'treasury');
    placeRoom(rooms, tiles, resources, 0, 2, 'treasury');

    expect(calculateRoomWaveRumor(rooms)).toBe(3);
  });
});

describe('guard zones', () => {
  it('creates an empty guard-zone overlay matching the tile grid', () => {
    const guardZones = createInitialGuardZones();

    expect(guardZones).toHaveLength(ROWS);
    expect(guardZones.every(row => row.length === COLS)).toBe(true);
    expect(guardZones.flat().every(cell => cell === null)).toBe(true);
  });

  it('places guard zones only on dug tiles and spends materials', () => {
    const tiles = createInitialTiles();
    const guardZones = createInitialGuardZones();
    const resources = { ...createInitialResources(), materials: 4 };

    const placed = placeGuardZone(guardZones, tiles, resources, 0, 1);
    const blockedByRock = placeGuardZone(guardZones, tiles, resources, 2, 2);

    expect(placed).toBe(true);
    expect(blockedByRock).toBe(false);
    expect(guardZones[0][1]).toEqual({ row: 0, col: 1, radius: 3, capacity: 1 });
    expect(resources.materials).toBe(2);
  });

  it('finds the nearest guard zone covering a hero position', () => {
    const tiles = createInitialTiles();
    const guardZones = createInitialGuardZones();
    const resources = { ...createInitialResources(), materials: 8 };

    placeGuardZone(guardZones, tiles, resources, 0, 2);
    placeGuardZone(guardZones, tiles, resources, 0, 8);

    expect(getGuardZoneForPoint(guardZones, { row: 0, col: 4 })).toEqual({ row: 0, col: 2, radius: 3, capacity: 1 });
    expect(getGuardZoneForPoint(guardZones, { row: 5, col: 5 })).toBeNull();
    expect(getNearestGuardZone(guardZones, { row: 0, col: 6 })).toEqual({ row: 0, col: 8, radius: 3, capacity: 1 });
  });

  it('blocks duplicate guard zones and respects zone capacity', () => {
    const tiles = createInitialTiles();
    const guardZones = createInitialGuardZones();
    const resources = { ...createInitialResources(), materials: 4 };

    expect(placeGuardZone(guardZones, tiles, resources, 0, 1)).toBe(true);
    expect(placeGuardZone(guardZones, tiles, resources, 0, 1)).toBe(false);

    expect(canPlaceGuardZone(guardZones, 0, 1)).toBe(false);
    expect(guardZones[0][1]?.capacity).toBe(1);
  });
});

describe('traps', () => {
  it('creates an empty trap overlay matching the tile grid', () => {
    const traps = createInitialTraps();

    expect(traps).toHaveLength(ROWS);
    expect(traps.every(row => row.length === COLS)).toBe(true);
    expect(traps.flat().every(cell => cell === null)).toBe(true);
  });

  it('places spike traps on dug tiles and spends materials', () => {
    const tiles = createInitialTiles();
    const traps = createInitialTraps();
    const resources = { ...createInitialResources(), materials: 4 };

    const placed = placeTrap(traps, tiles, resources, 0, 1, 'spike-trap');
    const blockedByRock = placeTrap(traps, tiles, resources, 2, 2, 'spike-trap');
    const blockedByDuplicate = placeTrap(traps, tiles, resources, 0, 1, 'spike-trap');

    expect(placed).toBe(true);
    expect(blockedByRock).toBe(false);
    expect(blockedByDuplicate).toBe(false);
    expect(traps[0][1]).toEqual({ kind: 'spike-trap', usesRemaining: 1 });
    expect(resources.materials).toBe(2);
  });
});

describe('camera controls', () => {
  it('clamps zoom to a playable mobile-friendly range', () => {
    expect(clampCameraZoom(0.2)).toBe(0.55);
    expect(clampCameraZoom(1.1)).toBe(1.1);
    expect(clampCameraZoom(2.5)).toBe(1.8);
  });

  it('zooms out on positive mouse-wheel delta and zooms in on negative delta', () => {
    expect(nextCameraZoomFromWheel(1, 100)).toBeCloseTo(0.9);
    expect(nextCameraZoomFromWheel(1, -100)).toBeCloseTo(1.1);
  });

  it('zooms proportionally from pinch distance changes', () => {
    expect(nextCameraZoomFromPinch(1, 100, 125)).toBeCloseTo(1.25);
    expect(nextCameraZoomFromPinch(1, 100, 80)).toBeCloseTo(0.8);
    expect(nextCameraZoomFromPinch(1, 0, 80)).toBe(1);
  });

  it('converts screen drag deltas into camera scroll changes at current zoom', () => {
    expect(applyCameraPan({ scrollX: 10, scrollY: 20 }, { dx: 30, dy: -15 }, 1)).toEqual({ scrollX: -20, scrollY: 35 });
    expect(applyCameraPan({ scrollX: 10, scrollY: 20 }, { dx: 30, dy: -15 }, 0.6)).toEqual({ scrollX: -40, scrollY: 45 });
  });
});

describe('wave lifecycle', () => {
  it('scales the next hero count from wave number and rumor', () => {
    expect(createWavePlan(1, 0).heroesToSpawn).toBe(3);
    expect(createWavePlan(2, 11).heroesToSpawn).toBe(4);
    expect(createWavePlan(20, 100).heroesToSpawn).toBe(10);
  });

  it('adds one thief to later waves when there is Treasury loot to steal', () => {
    const plan = createWavePlan(2, 5, 1);

    expect(plan.heroesToSpawn).toBe(4);
    expect(plan.heroKinds).toHaveLength(4);
    expect(plan.heroKinds.filter(kind => kind === 'thief')).toHaveLength(1);
  });

  it('adds one scout to later waves when armed traps exist', () => {
    const plan = createWavePlan(3, 5, 0, 1);

    expect(plan.heroesToSpawn).toBe(5);
    expect(plan.heroKinds).toHaveLength(5);
    expect(plan.heroKinds.filter(kind => kind === 'scout')).toHaveLength(1);
  });

  it('keeps early wave-three scout pressure to one scout even at high Rumor', () => {
    const plan = createWavePlan(3, 18, 0, 2);

    expect(plan.heroesToSpawn).toBe(6);
    expect(plan.heroKinds.filter(kind => kind === 'scout')).toHaveLength(1);
  });

  it('adds more specialist pressure at high Rumor when matching dungeon targets exist', () => {
    const plan = createWavePlan(4, 15, 2, 2);

    expect(plan.heroesToSpawn).toBe(7);
    expect(plan.heroKinds.filter(kind => kind === 'thief')).toHaveLength(2);
    expect(plan.heroKinds.filter(kind => kind === 'scout')).toHaveLength(2);
    expect(plan.heroKinds.filter(kind => kind === 'fighter')).toHaveLength(3);
  });

  it('adds one inspector to late waves when organized dungeon evidence is reachable', () => {
    const plan = createWavePlan(4, 12, 0, 0, 1);

    expect(plan.heroesToSpawn).toBe(6);
    expect(plan.heroKinds.filter(kind => kind === 'inspector')).toHaveLength(1);
    expect(plan.heroKinds.filter(kind => kind === 'fighter')).toHaveLength(5);
  });

  it('keeps inspectors out of early waves even when evidence exists', () => {
    const plan = createWavePlan(3, 12, 0, 0, 1);

    expect(plan.heroKinds).not.toContain('inspector');
  });

  it('does not add a scout when traps are only fired', () => {
    const plan = createWavePlan(3, 5, 0, 0);

    expect(plan.heroKinds).not.toContain('scout');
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

describe('thief objectives', () => {
  it('finds Treasury tiles as thief targets', () => {
    const tiles = createInitialTiles();
    const rooms = createInitialRooms();
    const resources = { loot: 20, materials: 4, rumor: 0 };

    expect(placeRoom(rooms, tiles, resources, 0, 2, 'treasury')).toBe(true);

    expect(getTreasuryTargets(rooms)).toEqual([{ row: 0, col: 2 }]);
  });

  it('selects the nearest reachable Treasury for thief objectives', () => {
    const tiles = createInitialTiles();
    const rooms = createInitialRooms();
    const resources = { loot: 20, materials: 8, rumor: 0 };
    digTile(tiles, resources, 1, 0, true);
    placeRoom(rooms, tiles, resources, 0, 10, 'treasury');
    placeRoom(rooms, tiles, resources, 1, 0, 'treasury');

    expect(getNearestReachableTreasuryTarget(tiles, rooms)).toEqual({ row: 1, col: 0 });
  });

  it('ignores unreachable Treasury tiles when selecting thief objectives', () => {
    const tiles = createInitialTiles();
    const rooms = createInitialRooms();
    const resources = { loot: 20, materials: 8, rumor: 0 };
    digTile(tiles, resources, 5, 5, true);
    placeRoom(rooms, tiles, resources, 5, 5, 'treasury');
    placeRoom(rooms, tiles, resources, 0, 3, 'treasury');

    expect(getNearestReachableTreasuryTarget(tiles, rooms)).toEqual({ row: 0, col: 3 });
  });
});
