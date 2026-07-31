import { findPath, manhattanDistance, type GridPoint, type Tile } from '../gameLogic';
import type { CreatureState, HeroState } from './state';

export function shouldRatEngageHero(rat: CreatureState, hero: HeroState): boolean {
  const adjacent = manhattanDistance(rat, hero) <= 1;
  if (!rat.home) return adjacent;

  const heroInsideHome = manhattanDistance(rat.home, hero) <= rat.home.radius;
  return adjacent || heroInsideHome;
}

export function getNextStepToward(tiles: Tile[][], start: GridPoint, target: GridPoint): GridPoint | null {
  const path = findPath(tiles, start.row, start.col, target.row, target.col);
  return path.length > 1 ? path[1] : null;
}

export function shouldCreatureReturnHome(creature: CreatureState): boolean {
  if (!creature.home) return false;
  return manhattanDistance(creature, creature.home) > 0;
}
