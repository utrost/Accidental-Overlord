import { manhattanDistance, type GridPoint } from '../gameLogic';
import type { CreatureState, GameState } from './state';
import type { SimEvent } from './events';
import { effectiveCreature } from './effectiveRules';
import { findGridPath } from './pathfinding';

export const FUNGUS_SUPPORT = { range: 2, heal: 2, cooldown: 1.2, budget: 6 } as const;
export function fungusCanReach(state: GameState, healer: GridPoint, target: GridPoint): boolean {
  if (manhattanDistance(healer, target) > FUNGUS_SUPPORT.range) return false;
  const path = findGridPath({
    start: healer,
    goal: target,
    rows: state.tiles.length,
    cols: state.tiles[0].length,
    isPassable: (p) => state.tiles[p.row][p.col].kind !== 'rock' && state.doors[p.row][p.col]?.state !== 'closed',
  });
  return path.length > 0 && path.length - 1 <= FUNGUS_SUPPORT.range;
}
export function updateFungusTender(state: GameState, healer: CreatureState, dt: number, events: SimEvent[]): void {
  if (!state.survival || state.phase !== 'wave-active' || healer.hp <= 0) return;
  healer.cooldown = Math.max(0, healer.cooldown - dt);
  if (healer.cooldown > 0 || (healer.supportRemaining ?? 0) <= 0) return;
  const target = chooseFungusTarget(state, healer);
  if (!target) return;
  const amount = Math.min(
    FUNGUS_SUPPORT.heal,
    healer.supportRemaining!,
    effectiveCreature(state, target.kind).hp - target.hp,
  );
  target.hp += amount;
  healer.supportRemaining! -= amount;
  healer.cooldown = FUNGUS_SUPPORT.cooldown;
  events.push({
    type: 'creature-healed',
    healerId: healer.id,
    creatureId: target.id,
    at: { row: target.row, col: target.col },
    amount,
    hp: target.hp,
    remaining: healer.supportRemaining!,
  });
}

export function chooseFungusTarget(state: GameState, healer: CreatureState): CreatureState | undefined {
  const targets = state.creatures.filter(
    (c) =>
      c.kind !== 'fungus' && c.hp > 0 && c.hp < effectiveCreature(state, c.kind).hp && fungusCanReach(state, healer, c),
  );
  targets.sort(
    (a, b) =>
      a.hp / effectiveCreature(state, a.kind).hp - b.hp / effectiveCreature(state, b.kind).hp ||
      (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
  return targets[0];
}

export function fungusSupportTiles(state: GameState, origin: GridPoint): GridPoint[] {
  const tiles: GridPoint[] = [];
  for (let row = Math.max(0, origin.row - 2); row <= Math.min(state.tiles.length - 1, origin.row + 2); row++)
    for (let col = Math.max(0, origin.col - 2); col <= Math.min(state.tiles[0].length - 1, origin.col + 2); col++)
      if (fungusCanReach(state, origin, { row, col })) tiles.push({ row, col });
  return tiles;
}
