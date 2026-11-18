import { findPath, manhattanDistance, type GridPoint, type Tile } from '../gameLogic';
import { findGridPath } from './pathfinding';
import type { CreatureState, GameState, HeroState } from './state';

export type HeroNavigationState = Pick<GameState, 'tiles'> & Partial<Pick<GameState, 'traps' | 'doors' | 'wave'>>;

export function shouldRatEngageHero(rat: CreatureState, hero: HeroState): boolean {
  if (rat.kind === 'fungus') return false;
  const adjacent = manhattanDistance(rat, hero) <= 1;
  if (!rat.home) return adjacent;

  const heroInsideHome = manhattanDistance(rat.home, hero) <= rat.home.radius;
  return adjacent || heroInsideHome;
}

export function getNextStepToward(tiles: Tile[][], start: GridPoint, target: GridPoint): GridPoint | null {
  const path = findPath(tiles, start.row, start.col, target.row, target.col);
  return path.length > 1 ? path[1] : null;
}

/** Defender occupancy blocks a step; a failed move must leave attack readiness intact. */
export function getNextCreatureStepToward(state: Pick<GameState, 'tiles' | 'creatures'>, creature: CreatureState, target: GridPoint): GridPoint | null {
  const next = getNextStepToward(state.tiles, creature, target);
  if (!next || state.creatures.some(other => other !== creature && other.row === next.row && other.col === next.col)) return null;
  return next;
}

export function getNextHeroStepToward(state: Pick<GameState, 'tiles' | 'traps' | 'doors' | 'wave'>, hero: HeroState, target: GridPoint): GridPoint | null {
  const path = findHeroPath(state, hero, hero, target);
  return path.length > 1 ? path[1] : null;
}

export function findHeroPath(state: HeroNavigationState, hero: Pick<HeroState, 'kind'>, start: GridPoint, target: GridPoint): GridPoint[] {
  return findGridPath({
    start,
    goal: target,
    rows: state.tiles.length,
    cols: state.tiles[0]?.length ?? 0,
    isPassable: point => state.tiles[point.row][point.col].kind !== 'rock' && canHeroPassDoor(state, hero, point),
    movementCost: point => getHeroMovementCost(state, hero, point, target),
  });
}

export function canHeroOpenDoor(state: Partial<Pick<GameState, 'wave'>>, hero: Pick<HeroState, 'kind'>): boolean {
  return hero.kind === 'thief' || (hero.kind === 'fighter' && (state.wave ?? 0) >= 4);
}

function canHeroPassDoor(state: HeroNavigationState, hero: Pick<HeroState, 'kind'>, point: GridPoint): boolean {
  const door = state.doors?.[point.row]?.[point.col];
  if (!door || door.state === 'open') return true;
  return canHeroOpenDoor(state, hero);
}

function getHeroMovementCost(state: HeroNavigationState, hero: Pick<HeroState, 'kind'>, point: GridPoint, target: GridPoint): number {
  if (point.row === target.row && point.col === target.col) return 1;
  const trap = state.traps?.[point.row]?.[point.col];
  if (!trap || trap.usesRemaining <= 0) return 1;
  if (hero.kind === 'scout') return 8;
  if (hero.kind === 'thief') return 6;
  return 1;
}

export function shouldCreatureReturnHome(creature: CreatureState): boolean {
  if (!creature.home) return false;
  return manhattanDistance(creature, creature.home) > 0;
}
