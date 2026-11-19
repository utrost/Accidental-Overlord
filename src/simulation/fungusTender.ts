import { manhattanDistance, type GridPoint } from '../gameLogic';
import type { CreatureState, GameState } from './state';
import type { SimEvent } from './events';
import { effectiveCreature, runUpgradeEffect } from './effectiveRules';
import { findGridPath } from './pathfinding';

export const FUNGUS_SUPPORT = { range: 2, heal: 2, cooldown: 1.2, budget: 6 } as const;
export function fungusCanReach(state: GameState, healer: GridPoint, target: GridPoint): boolean {
  return fungusReach(state,healer,target) !== null;
}
function fungusReach(state: GameState, healer: GridPoint, target: GridPoint): { steps: number; network: boolean } | null {
  const lairRange = runUpgradeEffect(state, 'fungusLairRange');
  if (manhattanDistance(healer, target) > Math.max(FUNGUS_SUPPORT.range, lairRange)) return null;
  const path = findGridPath({
    start: healer,
    goal: target,
    rows: state.tiles.length,
    cols: state.tiles[0].length,
    isPassable: (p) => state.tiles[p.row][p.col].kind !== 'rock' && state.doors[p.row][p.col]?.state !== 'closed',
  });
  if (path.length > 0 && path.length - 1 <= FUNGUS_SUPPORT.range) return { steps: path.length - 1, network: false };
  if (!lairRange || state.rooms[healer.row]?.[healer.col] !== 'lair' || state.rooms[target.row]?.[target.col] !== 'lair') return null;
  const lairPath = findGridPath({ start: healer, goal: target, rows: state.tiles.length, cols: state.tiles[0].length,
    isPassable: p => state.rooms[p.row][p.col] === 'lair' && state.doors[p.row][p.col]?.state !== 'closed' });
  return lairPath.length > 0 && lairPath.length - 1 <= lairRange ? { steps: lairPath.length - 1, network: true } : null;
}
export function updateFungusTender(state: GameState, healer: CreatureState, dt: number, events: SimEvent[]): void {
  if (!state.survival || state.phase !== 'wave-active' || healer.hp <= 0) return;
  healer.cooldown = Math.max(0, healer.cooldown - dt);
  if (healer.cooldown > 0 || (healer.supportRemaining ?? 0) <= 0) return;
  const target = chooseFungusTarget(state, healer);
  if (!target) return;
  const reach = fungusReach(state, healer, target)!;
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
    ...(reach.network ? { networkSteps: reach.steps } : {}),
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
  const range = Math.max(2, runUpgradeEffect(state, 'fungusLairRange'));
  for (let row = Math.max(0, origin.row - range); row <= Math.min(state.tiles.length - 1, origin.row + range); row++)
    for (let col = Math.max(0, origin.col - range); col <= Math.min(state.tiles[0].length - 1, origin.col + range); col++)
      if (fungusCanReach(state, origin, { row, col })) tiles.push({ row, col });
  return tiles;
}
