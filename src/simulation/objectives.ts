import { HEART, HERO_ENTRY, findPath, getNearestReachableTreasuryTarget, manhattanDistance, type GridPoint, type HeroKind, type TrapGrid, type Tile } from '../gameLogic';
import type { GameState, HeroState } from './state';

export function resolveSpawnObjective(state: Pick<GameState, 'tiles' | 'rooms' | 'traps' | 'guardZones'>, heroKind: HeroKind): GridPoint {
  if (heroKind === 'thief') return getNearestReachableTreasuryTarget(state.tiles, state.rooms) ?? HEART;
  if (heroKind === 'scout') return getNearestReachableArmedTrapTarget(state.tiles, state.traps) ?? HEART;
  if (heroKind === 'inspector') return getNearestReachableInspectorEvidenceTarget(state) ?? HEART;
  return HEART;
}

export function resolveActiveHeroObjective(_state: GameState, hero: HeroState): GridPoint {
  if ((hero.kind === 'thief' || hero.kind === 'scout' || hero.kind === 'inspector') && hero.escaping) return HERO_ENTRY;
  return hero.objective;
}

export function getNearestReachableArmedTrapTarget(tiles: Tile[][], traps: TrapGrid): GridPoint | null {
  let best: { target: GridPoint; distance: number } | null = null;

  for (let row = 0; row < traps.length; row += 1) {
    for (let col = 0; col < traps[row].length; col += 1) {
      const trap = traps[row][col];
      if (!trap || trap.usesRemaining <= 0) continue;
      const path = findPath(tiles, HERO_ENTRY.row, HERO_ENTRY.col, row, col);
      if (path.length === 0) continue;
      const distance = path.length - 1;
      if (!best || distance < best.distance) best = { target: { row, col }, distance };
    }
  }

  return best?.target ?? null;
}

export function getNearestReachableInspectorEvidenceTarget(state: Pick<GameState, 'tiles' | 'rooms' | 'traps' | 'guardZones'>): GridPoint | null {
  return getReachableInspectorEvidenceTargets(state)
    .sort((a, b) => a.distance - b.distance || manhattanDistance(HERO_ENTRY, a.target) - manhattanDistance(HERO_ENTRY, b.target))[0]?.target ?? null;
}

export function countReachableInspectorEvidenceTargets(state: Pick<GameState, 'tiles' | 'rooms' | 'traps' | 'guardZones'>): { reachable: number; total: number } {
  const targets = getInspectorEvidenceTargets(state);
  return {
    reachable: targets.filter(target => findPath(state.tiles, HERO_ENTRY.row, HERO_ENTRY.col, target.row, target.col).length > 0).length,
    total: targets.length,
  };
}

function getReachableInspectorEvidenceTargets(state: Pick<GameState, 'tiles' | 'rooms' | 'traps' | 'guardZones'>): Array<{ target: GridPoint; distance: number }> {
  return getInspectorEvidenceTargets(state)
    .map(target => ({ target, path: findPath(state.tiles, HERO_ENTRY.row, HERO_ENTRY.col, target.row, target.col) }))
    .filter(item => item.path.length > 0)
    .map(item => ({ target: item.target, distance: item.path.length - 1 }));
}

function getInspectorEvidenceTargets(state: Pick<GameState, 'rooms' | 'traps' | 'guardZones'>): GridPoint[] {
  const keys = new Set<string>();
  const targets: GridPoint[] = [];
  const add = (row: number, col: number) => {
    const key = `${row},${col}`;
    if (keys.has(key)) return;
    keys.add(key);
    targets.push({ row, col });
  };

  for (let row = 0; row < state.rooms.length; row += 1) {
    for (let col = 0; col < state.rooms[row].length; col += 1) {
      if (state.rooms[row][col]) add(row, col);
      if (state.traps[row]?.[col]) add(row, col);
      if (state.guardZones[row]?.[col]) add(row, col);
    }
  }

  return targets;
}
