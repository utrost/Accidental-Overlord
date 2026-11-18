import { SURVIVAL_DEFENDER_CAP } from './extendedSurvival';
import { creatureDefinitions } from '../content/creatures';
import type { CreatureDefinition } from '../content/schema';
import { roomDefinitions } from '../content/rooms';
import { trapDefinitions } from '../content/traps';
import { calculateRoomWaveRumor, getRatCapacity, type GridPoint, type RoomKind } from '../gameLogic';
import { getConnectedRoomGroup } from './roomGroups';
import type { CreatureKind, GameState } from './state';
import {
  survivalUpgradeDefinitions,
  type SurvivalUpgradeEffects,
  type SurvivalUpgradeId,
} from '../content/survivalUpgrades';

export function hasRunUpgrade(state: GameState, id: SurvivalUpgradeId): boolean {
  return Boolean(state.survival?.upgrades.includes(id));
}
export function runUpgradeEffect(state: GameState, key: keyof SurvivalUpgradeEffects): number {
  return [...new Set(state.survival?.upgrades ?? [])].reduce((sum, id) => {
    const effects: Readonly<SurvivalUpgradeEffects> = survivalUpgradeDefinitions[id].effects;
    return sum + (effects[key] ?? 0);
  }, 0);
}
export function effectiveCreature(state: GameState, kind: CreatureKind): CreatureDefinition {
  const base = creatureDefinitions[kind];
  if (!state.survival) return base;
  return {
    ...base,
    hp: base.hp + runUpgradeEffect(state, 'defenderHp'),
    cost: { ...base.cost, loot: (base.cost.loot ?? 0) + runUpgradeEffect(state, 'defenderLootCost') },
  };
}
export function effectiveCapacity(state: GameState): number {
  return Math.min(state.survival?SURVIVAL_DEFENDER_CAP:Infinity,Math.max(1, getRatCapacity(state.rooms) + runUpgradeEffect(state, 'capacity')));
}
export function effectiveRoomCost(state: GameState, room: RoomKind): number {
  return Math.max(
    1,
    roomDefinitions[room].materialCost +
      runUpgradeEffect(state, room === 'lair' ? 'lairMaterialCost' : 'treasuryMaterialCost'),
  );
}
export function effectiveTrap(state: GameState) {
  const base = trapDefinitions['spike-trap'];
  return {
    ...base,
    damage: Math.max(1, base.damage + runUpgradeEffect(state, 'trapDamage')),
    materialCost: Math.max(1, base.materialCost + runUpgradeEffect(state, 'trapMaterialCost')),
    resetCost: { materials: base.resetCost.materials + runUpgradeEffect(state, 'trapRearmCost') },
  };
}
/** May be negative: runtime clamps final Rumor, rather than erasing the quiet benefit. */
export function effectiveWaveRumor(state: GameState): number {
  return calculateRoomWaveRumor(state.rooms) + runUpgradeEffect(state, 'beforeRaidRumor');
}
export function shelteredDamageBonus(state: GameState, point: GridPoint): number {
  return runUpgradeEffect(state, 'shelteredDamage') > 0 &&
    state.rooms[point.row]?.[point.col] === 'lair' &&
    (getConnectedRoomGroup(state.rooms, point)?.size ?? 0) >= 2
    ? runUpgradeEffect(state, 'shelteredDamage')
    : 0;
}
