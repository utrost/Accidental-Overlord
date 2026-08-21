import { findPath, manhattanDistance, type GridPoint, type Tile } from '../gameLogic';
import { findGridPath } from './pathfinding';
import type { CreatureState, GameState, HeroState } from './state';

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

export function getNextHeroStepToward(state: Pick<GameState, 'tiles' | 'traps' | 'doors' | 'wave'>, hero: HeroState, target: GridPoint): GridPoint | null {
  const path = findGridPath({
    start: hero,
    goal: target,
    rows: state.tiles.length,
    cols: state.tiles[0]?.length ?? 0,
    isPassable: point => state.tiles[point.row][point.col].kind !== 'rock' && canHeroPassDoor(state, hero, point),
    movementCost: point => getHeroMovementCost(state, hero, point, target),
  });
  return path.length > 1 ? path[1] : null;
}

export function canHeroOpenDoor(state: Pick<GameState, 'wave'>, hero: HeroState): boolean {
  return hero.kind === 'thief' || (hero.kind === 'fighter' && state.wave >= 4);
}

function canHeroPassDoor(state: Pick<GameState, 'doors' | 'wave'>, hero: HeroState, point: GridPoint): boolean {
  const door = state.doors[point.row]?.[point.col];
  if (!door || door.state === 'open') return true;
  return canHeroOpenDoor(state, hero);
}

function getHeroMovementCost(state: Pick<GameState, 'traps'>, hero: HeroState, point: GridPoint, target: GridPoint): number {
  if (point.row === target.row && point.col === target.col) return 1;
  const trap = state.traps[point.row]?.[point.col];
  if (!trap || trap.usesRemaining <= 0) return 1;
  if (hero.kind === 'scout') return 8;
  if (hero.kind === 'thief') return 6;
  return 1;
}

export function shouldCreatureReturnHome(creature: CreatureState): boolean {
  if (!creature.home) return false;
  return manhattanDistance(creature, creature.home) > 0;
}
