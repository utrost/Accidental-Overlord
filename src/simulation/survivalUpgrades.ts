import {
  coreSurvivalUpgradeIds,
  fallbackSurvivalUpgradeIds,
  survivalUpgradeDefinitions,
  type SurvivalUpgradeId,
} from '../content/survivalUpgrades';
import type { GameState } from './state';
import { SURVIVAL_MILESTONES } from './survivalTypes';
import { seededNumber } from './seededRandom';
import { effectiveCreature } from './effectiveRules';

export function needsSurvivalChoice(state: GameState): boolean {
  return Boolean(
    state.survival &&
      state.phase === 'wave-complete' &&
      (SURVIVAL_MILESTONES as readonly number[]).includes(state.wave) &&
      !state.survival.claimedMilestones.includes(state.wave),
  );
}
export function prepareSurvivalChoice(state: GameState): SurvivalUpgradeId[] {
  if (!needsSurvivalChoice(state)) return [];
  const run = state.survival!;
  if (run.pendingOffers.length === 3) return [...run.pendingOffers];
  const available = coreSurvivalUpgradeIds.filter((id) => !run.upgrades.includes(id));
  const pool = available.length >= 3 ? available : [...available, ...fallbackSurvivalUpgradeIds];
  run.pendingOffers = pool
    .map((id, index) => ({ id, rank: seededNumber(run.streams.upgrades, state.wave * 32 + index) }))
    .sort((a, b) => a.rank - b.rank || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .slice(0, 3)
    .map((item) => item.id);
  return [...run.pendingOffers];
}
export function chooseSurvivalUpgrade(state: GameState, id: string): { ok: boolean; message: string } {
  const run = state.survival;
  if (!run || !needsSurvivalChoice(state) || !run.pendingOffers.includes(id as SurvivalUpgradeId))
    return { ok: false, message: 'Choose one of the current milestone offers during preparation.' };
  const upgrade = id as SurvivalUpgradeId,
    definition = survivalUpgradeDefinitions[upgrade];
  if (!definition || (!definition.repeatable && run.upgrades.includes(upgrade)))
    return { ok: false, message: 'That upgrade is already active.' };
  const maxima = state.creatures.map((creature) => effectiveCreature(state, creature.kind).hp);
  run.upgrades.push(upgrade);
  state.creatures.forEach((creature, index) => {
    creature.hp += Math.max(0, effectiveCreature(state, creature.kind).hp - maxima[index]);
  });
  if (upgrade === 'village-credit') {
    state.resources.loot += 3;
    state.resources.rumor += 3;
  }
  if (upgrade === 'scrap-delivery') {
    state.resources.materials += 4;
    state.resources.rumor += 4;
  }
  if (upgrade === 'loose-change') {
    state.resources.loot++;
    state.resources.materials++;
    state.resources.rumor += 2;
  }
  run.claimedMilestones.push(state.wave);
  run.pendingOffers = [];
  return { ok: true, message: `${definition.label} chosen. ${definition.description}` };
}
