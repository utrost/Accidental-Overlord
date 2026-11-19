import { SURVIVAL_DEFENDER_CAP } from './extendedSurvival';
import { survivalContracts } from '../content/survivalContracts';
import { activeOrdinance } from './villagePressure';
import { creatureDefinitions } from '../content/creatures';
import type { CreatureDefinition } from '../content/schema';
import { roomDefinitions } from '../content/rooms';
import { trapDefinitions } from '../content/traps';
import { calculateRoomWaveRumor, getRatCapacity, manhattanDistance, type GridPoint, type RoomKind } from '../gameLogic';
import { getConnectedRoomGroup } from './roomGroups';
import type { CreatureKind, CreatureState, GameState } from './state';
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
  return Math.min(state.survival?Math.min(SURVIVAL_DEFENDER_CAP,survivalContracts[state.survival.contract].defenderCap):Infinity,Math.max(1, getRatCapacity(state.rooms) + runUpgradeEffect(state, 'capacity')));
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
    damage: Math.max(1, base.damage + runUpgradeEffect(state, 'trapDamage') - (activeOrdinance(state) === 'heavy-boots' ? 2 : 0)),
    materialCost: Math.max(1, base.materialCost + runUpgradeEffect(state, 'trapMaterialCost')),
    resetCost: { materials: base.resetCost.materials + runUpgradeEffect(state, 'trapRearmCost') },
  };
}
export function effectiveDigMaterials(state: GameState): number { return state.survival ? survivalContracts[state.survival.contract].digMaterials : 2; }
export function effectiveFungusBudget(state: GameState): number { return Math.max(1, 6 + runUpgradeEffect(state, 'fungusBudget') - (activeOrdinance(state) === 'cold-cellar' ? 3 : 0)); }
export function effectiveGooseBudget(state: GameState): number { return activeOrdinance(state) === 'cold-cellar' ? 2 : 4; }
export function effectiveHeroHpBonus(state: GameState): number { return activeOrdinance(state) === 'drilled-party' ? 3 : 0; }
export function isolatedGuardDamageBonus(state: GameState, creature: CreatureState): number {
  if (!['rat', 'goblin'].includes(creature.kind) || !creature.home || manhattanDistance(creature,creature.home) > creature.home.radius || !state.guardZones[creature.home.row]?.[creature.home.col]) return 0;
  return state.creatures.some(other => other !== creature && manhattanDistance(other, creature) <= 1) ? 0 : runUpgradeEffect(state, 'isolatedGuardDamage');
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
