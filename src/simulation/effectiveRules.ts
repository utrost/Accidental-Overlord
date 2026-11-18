import { creatureDefinitions } from '../content/creatures';
import type { CreatureDefinition } from '../content/schema';
import { roomDefinitions } from '../content/rooms';
import { trapDefinitions } from '../content/traps';
import { calculateRoomWaveRumor, getRatCapacity, type GridPoint, type RoomKind } from '../gameLogic';
import { getConnectedRoomGroup } from './roomGroups';
import type { CreatureKind, GameState } from './state';
import type { SurvivalUpgradeId } from '../content/survivalUpgrades';

export function hasRunUpgrade(state: GameState, id: SurvivalUpgradeId): boolean {
  return Boolean(state.survival?.upgrades.includes(id));
}
export function effectiveCreature(state: GameState, kind: CreatureKind): CreatureDefinition {
  const base = creatureDefinitions[kind];
  if (!state.survival) return base;
  return {
    ...base,
    hp: base.hp + (hasRunUpgrade(state, 'stout-defenders') ? 3 : 0),
    cost: { ...base.cost, loot: (base.cost.loot ?? 0) + (hasRunUpgrade(state, 'dry-bedding') ? 1 : 0) },
  };
}
export function effectiveCapacity(state: GameState): number {
  return Math.max(1, getRatCapacity(state.rooms) - (hasRunUpgrade(state, 'stout-defenders') ? 1 : 0));
}
export function effectiveRoomCost(state: GameState, room: RoomKind): number {
  return Math.max(
    1,
    roomDefinitions[room].materialCost +
      (room === 'treasury' && hasRunUpgrade(state, 'guarded-burrow') ? 2 : 0) -
      (room === 'lair' && hasRunUpgrade(state, 'dry-bedding') ? 1 : 0),
  );
}
export function effectiveTrap(state: GameState) {
  const base = trapDefinitions['spike-trap'];
  return {
    ...base,
    damage: Math.max(
      1,
      base.damage + (hasRunUpgrade(state, 'sharp-scrap') ? 2 : 0) - (hasRunUpgrade(state, 'quiet-ledger') ? 1 : 0),
    ),
    materialCost: Math.max(1, base.materialCost - (hasRunUpgrade(state, 'salvaged-springs') ? 1 : 0)),
    resetCost: { materials: base.resetCost.materials + (hasRunUpgrade(state, 'salvaged-springs') ? 1 : 0) },
  };
}
/** May be negative: runtime clamps final Rumor, rather than erasing the quiet benefit. */
export function effectiveWaveRumor(state: GameState): number {
  return (
    calculateRoomWaveRumor(state.rooms) +
    (hasRunUpgrade(state, 'sharp-scrap') ? 2 : 0) -
    (hasRunUpgrade(state, 'quiet-ledger') ? 2 : 0)
  );
}
export function shelteredDamageBonus(state: GameState, point: GridPoint): number {
  return hasRunUpgrade(state, 'guarded-burrow') &&
    state.rooms[point.row]?.[point.col] === 'lair' &&
    (getConnectedRoomGroup(state.rooms, point)?.size ?? 0) >= 2
    ? 1
    : 0;
}
