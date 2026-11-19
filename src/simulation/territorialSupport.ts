import { heroWaveLevel } from './extendedSurvival';
import { effectiveHeroHpBonus } from './effectiveRules';
import { manhattanDistance, type GridPoint } from '../gameLogic';
import { heroDefinitions } from '../content/heroes';
import { findGridPath } from './pathfinding';
import type { CreatureState, GameState, HeroState } from './state';
import type { SimEvent } from './events';

export const GOOSE_CONTROL = { range: 2, duration: 1, immunity: 2, cooldown: 1.6, budget: 4, movementFactor: 0.5 } as const;
export const PRIEST_SUPPORT = { range: 2, heal: 2, cooldown: 1.5, budget: 6 } as const;
/** Support never crosses rock or closed Doors; distance is a path length, not a radius through walls. */
export function supportPath(state: GameState, from: GridPoint, to: GridPoint, range: number): boolean {
  if (manhattanDistance(from, to) > range) return false;
  const path = findGridPath({
    start: from, goal: to, rows: state.tiles.length, cols: state.tiles[0].length,
    isPassable: p => state.tiles[p.row][p.col].kind !== 'rock' && state.doors[p.row][p.col]?.state !== 'closed'
  });
  return path.length > 0 && path.length - 1 <= range;
}
export function gooseTerritory(state: GameState, goose: GridPoint): GridPoint[] {
  return state.tiles.flat().filter(t => supportPath(state, goose, t, GOOSE_CONTROL.range)).map(({ row, col }) => ({ row, col }));
}
export function updateGoose(state: GameState, goose: CreatureState, dt: number, events: SimEvent[]): void {
  if (!state.survival || state.phase !== 'wave-active' || goose.hp <= 0) return;
  goose.cooldown = Math.max(0, goose.cooldown - dt);
  if (goose.cooldown > 0 || !goose.supportRemaining) return;
  const target = state.heroes.filter(h => h.hp > 0 && !(h.slowRemaining ?? 0) && !(h.slowImmunity ?? 0) && supportPath(state, goose, h, GOOSE_CONTROL.range))
    .sort((a, b) => manhattanDistance(goose, a) - manhattanDistance(goose, b) || a.id.localeCompare(b.id))[0];
  if (!target) return;
  target.slowRemaining = GOOSE_CONTROL.duration; target.slowImmunity = GOOSE_CONTROL.duration + GOOSE_CONTROL.immunity;
  goose.supportRemaining--; goose.cooldown = GOOSE_CONTROL.cooldown;
  events.push({ type: 'hero-slowed', heroId: target.id, creatureId: goose.id, at: { row: target.row, col: target.col }, duration: GOOSE_CONTROL.duration, remaining: goose.supportRemaining });
}
export function choosePriestTarget(state: GameState, priest: HeroState): HeroState | undefined {
  return state.heroes.filter(h => h.kind !== 'priest' && !h.escaping && h.hp > 0 && h.hp < heroMaximum(state, h) && supportPath(state, priest, h, PRIEST_SUPPORT.range))
    .sort((a, b) => a.hp / heroMaximum(state, a) - b.hp / heroMaximum(state, b) || a.id.localeCompare(b.id))[0];
}
export function heroMaximum(state: GameState, hero: HeroState): number {
  return heroDefinitions[hero.kind].hp + heroWaveLevel(state) * heroDefinitions[hero.kind].hpPerWave + effectiveHeroHpBonus(state);
}
export function updatePriest(state: GameState, priest: HeroState, dt: number, events: SimEvent[]): void {
  if (!state.survival || state.phase !== 'wave-active' || priest.hp <= 0 || priest.escaping) return;
  priest.supportCooldown = Math.max(0, (priest.supportCooldown ?? 0) - dt);
  if (priest.supportCooldown > 0 || !priest.supportRemaining || state.creatures.some(c => c.hp > 0 && manhattanDistance(c, priest) <= 1)) return;
  const target = choosePriestTarget(state, priest); if (!target) return;
  const amount = Math.min(PRIEST_SUPPORT.heal, priest.supportRemaining, heroMaximum(state, target) - target.hp);
  target.hp += amount; priest.supportRemaining -= amount; priest.supportCooldown = PRIEST_SUPPORT.cooldown;
  events.push({ type: 'hero-healed', healerId: priest.id, heroId: target.id, at: { row: target.row, col: target.col }, amount, hp: target.hp, remaining: priest.supportRemaining });
}
