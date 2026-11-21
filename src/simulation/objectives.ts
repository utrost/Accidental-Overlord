import { isDeliveryTile } from './deliveryIncident';
import { boxPoint, escapeEntry, primaryEntry } from './board';
import { HERO_ENTRY, getTreasuryTargets, manhattanDistance, type GridPoint, type HeroKind, type TrapGrid, type Tile } from '../gameLogic';
import { findHeroPath, type HeroNavigationState } from './entityRules';
import type { GameState, HeroState } from './state';

type ObjectiveState = Pick<GameState, 'tiles' | 'rooms' | 'traps' | 'guardZones'> & HeroNavigationState & Partial<Pick<GameState,'delivery'>>;

export function resolveSpawnObjective(state: ObjectiveState, heroKind: HeroKind, start: GridPoint = primaryEntry(state), partyIndex = 0): GridPoint {
  if (state.delivery && heroKind === 'fighter' && partyIndex % 2 === 1) return { ...state.delivery.at };
  const targets = heroKind === 'thief' ? getTreasuryTargets(state.rooms)
    : heroKind === 'scout' ? getArmedTrapTargets(state.traps)
      : heroKind === 'inspector' ? getInspectorEvidenceTargets(state) : [];
  if (targets.length > 0) return nearestReachableTarget(state, heroKind, start, targets) ?? boxPoint(state);
  return boxPoint(state);
}

export function resolveActiveHeroObjective(state: GameState, hero: HeroState): GridPoint {
  if (hero.escaping) return escapeEntry(state,hero);
  if (findHeroPath(state, hero, hero, hero.objective).length === 0) {
    hero.objective = resolveSpawnObjective(state, hero.kind, hero, isDeliveryTile(state,hero.objective) ? 1 : 0);
  }
  return hero.objective;
}

function getArmedTrapTargets(traps: TrapGrid): GridPoint[] {
  const targets: GridPoint[] = [];
  for (let row = 0; row < traps.length; row += 1) {
    for (let col = 0; col < traps[row].length; col += 1) {
      const trap = traps[row][col];
      if (trap && trap.usesRemaining > 0) targets.push({ row, col });
    }
  }
  return targets;
}

export function getNearestReachableArmedTrapTarget(tiles: Tile[][], traps: TrapGrid): GridPoint | null {
  return nearestReachableTarget({ tiles, traps }, 'scout', HERO_ENTRY, getArmedTrapTargets(traps));
}

export function getNearestReachableInspectorEvidenceTarget(state: ObjectiveState): GridPoint | null {
  return nearestReachableTarget(state, 'inspector', primaryEntry(state), getInspectorEvidenceTargets(state));
}

export function countReachableInspectorEvidenceTargets(state: ObjectiveState): { reachable: number; total: number } {
  const targets = getInspectorEvidenceTargets(state);
  return {
    reachable: targets.filter(target => findHeroPath(state, { kind: 'inspector' }, primaryEntry(state), target).length > 0).length,
    total: targets.length,
  };
}

function nearestReachableTarget(state: HeroNavigationState, kind: HeroKind, start: GridPoint, targets: GridPoint[]): GridPoint | null {
  return targets
    .map(target => ({ target, path: findHeroPath(state, { kind }, start, target) }))
    .filter(item => item.path.length > 0)
    .sort((a, b) => a.path.length - b.path.length || manhattanDistance(start, a.target) - manhattanDistance(start, b.target)
      || a.target.row - b.target.row || a.target.col - b.target.col)[0]?.target ?? null;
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
