import { activeEntries } from './board';
import { findPath, manhattanDistance, type GridPoint, type Tile } from '../gameLogic';
import { findGridPath } from './pathfinding';
import type { CreatureState, GameState, HeroState } from './state';

export type HeroNavigationState = Pick<GameState, 'tiles'> & Partial<Pick<GameState, 'traps' | 'doors' | 'wave' | 'board'>>;

export function shouldRatEngageHero(rat: CreatureState, hero: HeroState): boolean {
  if (rat.kind === 'fungus' || rat.kind === 'goose') return false;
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
export function getNextCreatureStepToward(state: Pick<GameState, 'tiles' | 'creatures'> & Partial<Pick<GameState,'survival'|'board'|'doors'>>, creature: CreatureState, target: GridPoint): GridPoint | null {
  if(state.survival){
    const occupied=new Set(state.creatures.filter(c=>c!==creature).map(c=>`${c.row},${c.col}`));
    const entries=activeEntries(state,Number.MAX_SAFE_INTEGER);
    const path=findGridPath({start:creature,goal:target,rows:state.tiles.length,cols:state.tiles[0].length,isPassable:p=>state.tiles[p.row][p.col].kind!=='rock'&&state.doors?.[p.row]?.[p.col]?.state!=='closed'&&!occupied.has(`${p.row},${p.col}`)&&(!entries.some(e=>e.row===p.row&&e.col===p.col)||(p.row===target.row&&p.col===target.col))});
    const next=path[1];return next&&!entries.some(e=>e.row===next.row&&e.col===next.col)?next:null;
  }
  const next = getNextStepToward(state.tiles, creature, target);
  if (!next || state.creatures.some(other => other !== creature && other.row === next.row && other.col === next.col)) return null;
  return next;
}

export function getNextHeroStepToward(state: Pick<GameState, 'tiles' | 'traps' | 'doors' | 'wave' | 'board'>, hero: HeroState, target: GridPoint): GridPoint | null {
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
