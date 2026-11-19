import {
  coreSurvivalUpgradeIds,
  fallbackSurvivalUpgradeIds,
  survivalUpgradeDefinitions,
  survivalUpgradeStyle,
  type SurvivalUpgradeId,
  type SurvivalUpgradeEffects,
} from '../content/survivalUpgrades';
import type { GameState } from './state';

import { seededNumber } from './seededRandom';
import { effectiveCreature } from './effectiveRules';
import { survivalContracts } from '../content/survivalContracts';

export function needsSurvivalChoice(state: GameState): boolean {
  return Boolean(
    state.survival &&
      state.phase === 'wave-complete' &&
      (state.wave>0 && state.wave%3===0 && (state.wave<survivalContracts[state.survival.contract].raids || state.survival.extended)) &&
      !state.survival.claimedMilestones.includes(state.wave),
  );
}
export function prepareSurvivalChoice(state: GameState): SurvivalUpgradeId[] {
  if (!needsSurvivalChoice(state)) return [];
  const run = state.survival!;
  if (run.pendingOffers.length === 3) return [...run.pendingOffers];
  const available = coreSurvivalUpgradeIds.filter((id) => !run.upgrades.includes(id));
  const pool = available.length >= 3 ? available : [...available, ...fallbackSurvivalUpgradeIds];
  const ranked = pool
    .map((id, index) => ({ id, rank: seededNumber(run.streams.upgrades, state.wave * 32 + index) }))
    .sort((a, b) => a.rank - b.rank || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .map((item) => item.id);
  const diverse: SurvivalUpgradeId[] = [];
  for (const id of ranked) if (!diverse.some(other => survivalUpgradeStyle(other) === survivalUpgradeStyle(id))) diverse.push(id);
  run.pendingOffers = [...diverse.slice(0, 3), ...ranked.filter(id => !diverse.slice(0, 3).includes(id))].slice(0, 3);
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
  const effects: Readonly<SurvivalUpgradeEffects> = definition.effects;
  state.resources.loot += effects.lootGrant ?? 0;
  state.resources.materials += effects.materialsGrant ?? 0;
  state.resources.rumor += effects.rumorGrant ?? 0;
  run.claimedMilestones.push(state.wave);
  run.pendingOffers = [];
  return { ok: true, message: `${definition.label} chosen. ${definition.description}` };
}
