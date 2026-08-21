import { balance } from './content/balance';
import { heroDefinitions, type HeroContentId } from './content/heroes';
import { roomDefinitions } from './content/rooms';
import { trapDefinitions, type TrapContentId } from './content/traps';
import { findGridPath } from './simulation/pathfinding';

export type TileKind = 'rock' | 'dug' | 'heart';
export type RoomKind = 'treasury' | 'lair';
export type TrapKind = TrapContentId;
export type RoomCell = RoomKind | null;
export type TrapCell = { kind: TrapKind; usesRemaining: number } | null;
export type DoorCell = { state: 'closed' | 'open' } | null;
export type RoomGrid = RoomCell[][];
export type TrapGrid = TrapCell[][];
export type DoorGrid = DoorCell[][];
export type RoomCounts = Record<RoomKind, number>;
export type GuardZone = { row: number; col: number; radius: number; capacity: number };
export type GuardZoneCell = GuardZone | null;
export type GuardZoneGrid = GuardZoneCell[][];
export type Tile = { row: number; col: number; kind: TileKind };
export type GridPoint = { row: number; col: number };
export type Resources = { loot: number; materials: number; rumor: number };
export type HeroKind = HeroContentId;
export type RunStats = {
  heroesDefeated: number;
  ratsLost: number;
  lootGained: number;
  materialsGained: number;
  wavesSurvived: number;
  lastRewardedWave: number;
  rewardedHeroesDefeated: number;
};
export type WavePlan = { wave: number; heroesToSpawn: number; heroKinds: HeroKind[] };
export type WaveCompletion = { completed: boolean; message: string };

export const ROWS = 20;
export const COLS = 20;
export const HEART: GridPoint = { row: 10, col: 10 };
export const HERO_ENTRY: GridPoint = { row: 0, col: 0 };
export const MIN_CAMERA_ZOOM = 0.55;
export const MAX_CAMERA_ZOOM = 1.8;
export const ROOM_MATERIAL_COST: Record<RoomKind, number> = {
  treasury: roomDefinitions.treasury.materialCost,
  lair: roomDefinitions.lair.materialCost,
};
export const GUARD_ZONE_MATERIAL_COST = 2;
export const GUARD_ZONE_RADIUS = 3;
export const GUARD_ZONE_CAPACITY = 1;
export const BASE_RAT_CAPACITY = 2;

export const resourceLabels = {
  loot: 'Loot',
  materials: 'Materials',
  rumor: 'Rumor',
  turnipBox: 'Turnip Box',
} as const;

const starterRoute: GridPoint[] = [
  ...Array.from({ length: HEART.col + 1 }, (_, col) => ({ row: 0, col })),
  ...Array.from({ length: HEART.row }, (_, index) => ({ row: index + 1, col: HEART.col })),
  { row: HEART.row, col: HEART.col - 1 },
  { row: HEART.row, col: HEART.col - 2 },
  { row: HEART.row - 1, col: HEART.col },
  { row: HEART.row + 1, col: HEART.col },
];

export function createInitialResources(): Resources {
  return { ...balance.initialResources };
}

export function clampCameraZoom(zoom: number): number {
  return Math.min(MAX_CAMERA_ZOOM, Math.max(MIN_CAMERA_ZOOM, zoom));
}

export function nextCameraZoomFromWheel(currentZoom: number, deltaY: number): number {
  const direction = deltaY > 0 ? -1 : 1;
  return clampCameraZoom(currentZoom + direction * 0.1);
}

export function nextCameraZoomFromPinch(currentZoom: number, previousDistance: number, currentDistance: number): number {
  if (previousDistance <= 0 || currentDistance <= 0) return currentZoom;
  return clampCameraZoom(currentZoom * (currentDistance / previousDistance));
}

export function applyCameraPan(
  camera: { scrollX: number; scrollY: number },
  drag: { dx: number; dy: number },
  zoom: number,
): { scrollX: number; scrollY: number } {
  const safeZoom = Math.max(zoom, MIN_CAMERA_ZOOM);
  return {
    scrollX: camera.scrollX - drag.dx / safeZoom,
    scrollY: camera.scrollY - drag.dy / safeZoom,
  };
}

export function createInitialRunStats(): RunStats {
  return {
    heroesDefeated: 0,
    ratsLost: 0,
    lootGained: 0,
    materialsGained: 0,
    wavesSurvived: 0,
    lastRewardedWave: 0,
    rewardedHeroesDefeated: 0,
  };
}

export function createWavePlan(wave: number, rumor: number, treasuryCount = 0, armedTrapCount = 0, evidenceCount = 0): WavePlan {
  const heroesToSpawn = Math.min(2 + wave + Math.floor(rumor / balance.wave.rumorPerHero), balance.wave.maxHeroes);
  const scoutCap = wave >= balance.wave.doubleSpecialistMinWave && rumor >= balance.wave.doubleSpecialistRumor ? 2 : 1;
  const inspectorCount = wave >= 4 && rumor >= 12 && evidenceCount > 0 ? 1 : 0;
  const thiefCount = wave >= 2 && treasuryCount > 0
    ? Math.min(treasuryCount, rumor >= 10 ? 2 : 1, heroesToSpawn - inspectorCount)
    : 0;
  const scoutCount = wave >= 3 && armedTrapCount > 0
    ? Math.min(armedTrapCount, scoutCap, heroesToSpawn - inspectorCount - thiefCount)
    : 0;
  const fighterCount = Math.max(0, heroesToSpawn - inspectorCount - thiefCount - scoutCount);
  const heroKinds: HeroKind[] = [
    ...Array.from({ length: fighterCount }, () => heroDefinitions.fighter.id),
    ...Array.from({ length: scoutCount }, () => heroDefinitions.scout.id),
    ...Array.from({ length: thiefCount }, () => heroDefinitions.thief.id),
    ...Array.from({ length: inspectorCount }, () => heroDefinitions.inspector.id),
  ];
  return { wave, heroesToSpawn, heroKinds };
}

export function markHeroDefeated(stats: RunStats, lootGained = 0): void {
  stats.heroesDefeated += 1;
  stats.lootGained += lootGained;
}

export function markRatLost(stats: RunStats): void {
  stats.ratsLost += 1;
}

export function finishWave(resources: Resources, stats: RunStats, wave: number): WaveCompletion {
  if (wave <= 0 || stats.lastRewardedWave >= wave) return { completed: false, message: '' };

  const newlyDefeatedHeroes = Math.max(0, stats.heroesDefeated - stats.rewardedHeroesDefeated);
  const lootReward = Math.max(1, newlyDefeatedHeroes);
  const materialsReward = Math.max(1, newlyDefeatedHeroes);
  resources.loot += lootReward;
  resources.materials += materialsReward;
  stats.lootGained += lootReward;
  stats.materialsGained += materialsReward;
  stats.wavesSurvived = Math.max(stats.wavesSurvived, wave);
  stats.lastRewardedWave = wave;
  stats.rewardedHeroesDefeated = stats.heroesDefeated;

  return {
    completed: true,
    message: `Wave ${wave} survived. Aftermath: +${lootReward} loot, +${materialsReward} materials.`,
  };
}

export function createInitialRooms(): RoomGrid {
  return Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => null));
}

export function createInitialTraps(): TrapGrid {
  return Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => null));
}

export function createInitialDoors(): DoorGrid {
  return Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => null));
}

export function createInitialGuardZones(): GuardZoneGrid {
  return Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => null));
}

export function canPlaceGuardZone(guardZones: GuardZoneGrid, row: number, col: number): boolean {
  return inBounds(row, col) && guardZones[row][col] === null;
}

export function placeGuardZone(
  guardZones: GuardZoneGrid,
  tiles: Tile[][],
  resources: Resources,
  row: number,
  col: number,
): boolean {
  if (!canPlaceGuardZone(guardZones, row, col)) return false;
  if (tiles[row][col].kind !== 'dug') return false;
  if (resources.materials < GUARD_ZONE_MATERIAL_COST) return false;

  guardZones[row][col] = { row, col, radius: GUARD_ZONE_RADIUS, capacity: GUARD_ZONE_CAPACITY };
  resources.materials -= GUARD_ZONE_MATERIAL_COST;
  return true;
}

export function getGuardZoneForPoint(guardZones: GuardZoneGrid, point: GridPoint): GuardZone | null {
  const zones = guardZones.flat().filter((zone): zone is GuardZone => zone !== null);
  const covering = zones
    .filter(zone => manhattanDistance(zone, point) <= zone.radius)
    .sort((a, b) => manhattanDistance(a, point) - manhattanDistance(b, point));
  return covering[0] ?? null;
}

export function getNearestGuardZone(guardZones: GuardZoneGrid, point: GridPoint): GuardZone | null {
  const zones = guardZones.flat().filter((zone): zone is GuardZone => zone !== null);
  const sorted = zones.sort((a, b) => manhattanDistance(a, point) - manhattanDistance(b, point));
  return sorted[0] ?? null;
}

export function manhattanDistance(a: GridPoint, b: GridPoint): number {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

export function getRoomCounts(rooms: RoomGrid): RoomCounts {
  return rooms.flat().reduce<RoomCounts>((counts, room) => {
    if (room) counts[room] += 1;
    return counts;
  }, { treasury: 0, lair: 0 });
}

export function getTreasuryTargets(rooms: RoomGrid): GridPoint[] {
  const targets: GridPoint[] = [];
  for (let row = 0; row < rooms.length; row += 1) {
    for (let col = 0; col < rooms[row].length; col += 1) {
      if (rooms[row][col] === 'treasury') targets.push({ row, col });
    }
  }
  return targets;
}

export function getNearestReachableTreasuryTarget(
  tiles: Tile[][],
  rooms: RoomGrid,
  start: GridPoint = HERO_ENTRY,
): GridPoint | null {
  const reachable = getTreasuryTargets(rooms)
    .map(target => ({ target, path: findPath(tiles, start.row, start.col, target.row, target.col) }))
    .filter(item => item.path.length > 0)
    .sort((a, b) => a.path.length - b.path.length || manhattanDistance(start, a.target) - manhattanDistance(start, b.target));
  return reachable[0]?.target ?? null;
}

export function getRatCapacity(rooms: RoomGrid): number {
  return BASE_RAT_CAPACITY
    + getRoomCounts(rooms).lair * (roomDefinitions.lair.effects.ratCapacity ?? 0)
    + getConnectedRoomFootprintBonus(rooms, 'lair');
}

function getConnectedRoomFootprintBonus(rooms: RoomGrid, room: RoomKind): number {
  return getConnectedRoomFootprints(rooms, room).filter(size => size >= 2).length;
}

function getConnectedRoomFootprints(rooms: RoomGrid, room: RoomKind): number[] {
  const visited = new Set<string>();
  const footprints: number[] = [];

  for (let row = 0; row < rooms.length; row += 1) {
    for (let col = 0; col < rooms[row].length; col += 1) {
      if (rooms[row][col] !== room) continue;
      const startKey = `${row},${col}`;
      if (visited.has(startKey)) continue;
      footprints.push(floodRoomFootprint(rooms, room, row, col, visited));
    }
  }

  return footprints;
}

function floodRoomFootprint(rooms: RoomGrid, room: RoomKind, row: number, col: number, visited: Set<string>): number {
  const pending = [{ row, col }];
  let size = 0;

  while (pending.length > 0) {
    const current = pending.pop()!;
    const key = `${current.row},${current.col}`;
    if (visited.has(key)) continue;
    visited.add(key);
    if (rooms[current.row]?.[current.col] !== room) continue;
    size += 1;
    pending.push(
      { row: current.row - 1, col: current.col },
      { row: current.row + 1, col: current.col },
      { row: current.row, col: current.col - 1 },
      { row: current.row, col: current.col + 1 },
    );
  }

  return size;
}

export function canPlaceRat(currentRatCount: number, rooms: RoomGrid): boolean {
  return currentRatCount < getRatCapacity(rooms);
}

export function calculateRoomWaveRumor(rooms: RoomGrid): number {
  return getRoomCounts(rooms).treasury * (roomDefinitions.treasury.effects.waveRumor ?? 0)
    + getConnectedRoomFootprintBonus(rooms, 'treasury');
}

export function placeRoom(
  rooms: RoomGrid,
  tiles: Tile[][],
  resources: Resources,
  row: number,
  col: number,
  kind: RoomKind,
): boolean {
  if (!inBounds(row, col)) return false;
  if (tiles[row][col].kind !== 'dug') return false;
  if (rooms[row][col] !== null) return false;
  const cost = ROOM_MATERIAL_COST[kind];
  if (resources.materials < cost) return false;

  rooms[row][col] = kind;
  resources.materials -= cost;
  return true;
}

export function placeTrap(
  traps: TrapGrid,
  tiles: Tile[][],
  resources: Resources,
  row: number,
  col: number,
  kind: TrapKind,
): boolean {
  if (!inBounds(row, col)) return false;
  if (tiles[row][col].kind !== 'dug') return false;
  if (traps[row][col] !== null) return false;
  const definition = trapDefinitions[kind];
  if (resources.materials < definition.materialCost) return false;

  traps[row][col] = { kind, usesRemaining: definition.usesPerWave };
  resources.materials -= definition.materialCost;
  return true;
}

export function createInitialTiles(): Tile[][] {
  const tiles: Tile[][] = [];
  for (let row = 0; row < ROWS; row += 1) {
    const line: Tile[] = [];
    for (let col = 0; col < COLS; col += 1) line.push({ row, col, kind: 'rock' });
    tiles.push(line);
  }

  for (const point of starterRoute) {
    if (inBounds(point.row, point.col)) tiles[point.row][point.col].kind = 'dug';
  }
  tiles[HEART.row][HEART.col].kind = 'heart';
  return tiles;
}

export function digTile(tiles: Tile[][], resources: Resources, row: number, col: number, free = false): boolean {
  if (!inBounds(row, col)) return false;
  const tile = tiles[row][col];
  if (tile.kind !== 'rock') return false;
  if (!free && !isAdjacentToPassableTile(tiles, row, col)) return false;
  if (!free && resources.loot <= 0) return false;

  tile.kind = 'dug';
  if (!free) {
    resources.loot -= 1;
    resources.materials += 2;
    resources.rumor += 1;
  }
  return true;
}

function isAdjacentToPassableTile(tiles: Tile[][], row: number, col: number): boolean {
  const neighbors = [
    { row: row - 1, col },
    { row: row + 1, col },
    { row, col: col - 1 },
    { row, col: col + 1 },
  ];

  return neighbors.some(point => (
    inBounds(point.row, point.col)
    && tiles[point.row]?.[point.col]?.kind !== 'rock'
  ));
}

export function findPath(tiles: Tile[][], startRow: number, startCol: number, goalRow: number, goalCol: number): GridPoint[] {
  return findGridPath({
    start: { row: startRow, col: startCol },
    goal: { row: goalRow, col: goalCol },
    rows: tiles.length,
    cols: tiles[0]?.length ?? 0,
    isPassable: point => tiles[point.row][point.col].kind !== 'rock',
  });
}

export function inBounds(row: number, col: number): boolean {
  return row >= 0 && row < ROWS && col >= 0 && col < COLS;
}
