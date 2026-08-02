import { HEART, HERO_ENTRY, findPath, getNearestReachableTreasuryTarget, type GridPoint, type HeroKind, type TrapGrid, type Tile } from '../gameLogic';
import type { GameState, HeroState } from './state';

export function resolveSpawnObjective(state: Pick<GameState, 'tiles' | 'rooms' | 'traps'>, heroKind: HeroKind): GridPoint {
  if (heroKind === 'thief') return getNearestReachableTreasuryTarget(state.tiles, state.rooms) ?? HEART;
  if (heroKind === 'scout') return getNearestReachableArmedTrapTarget(state.tiles, state.traps) ?? HEART;
  return HEART;
}

export function resolveActiveHeroObjective(_state: GameState, hero: HeroState): GridPoint {
  if ((hero.kind === 'thief' || hero.kind === 'scout') && hero.escaping) return HERO_ENTRY;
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
