import type { ModalView } from '../phaser/modalPresenter';
import { survivalUpgradeDefinitions } from '../content/survivalUpgrades';
import { needsSurvivalChoice } from '../simulation/survivalUpgrades';
import {
  effectiveCapacity,
  effectiveCreature,
  effectiveRoomCost,
  effectiveTrap,
  effectiveWaveRumor,
} from '../simulation/effectiveRules';
import type { GameState } from '../simulation/state';

export function createSurvivalSetupView(seed = 'turnips'): ModalView {
  return {
    kind: 'planning',
    title: 'Rumor Economy',
    subtitle: 'Twelve raids. Three questionable improvements. One box of turnips.',
    body: [
      'Choose a seed to reproduce the layout, parties and upgrade offers. The same version and player decisions give the same run.',
      'All Chapter 1 tools are available. Defend the actual previewed party, maintain the cellar, and choose one tradeoff after raids 3, 6 and 9.',
      'Fungus Tender: plant on a Lair for 4 Loot. It stays there and heals defenders along open paths within 2 tiles, at most 6 HP per raid. Keep attackers in front; it cannot fight or heal between raids.',
      'This short prototype ends after raid 12. It has no save/resume yet.',
    ],
    inputs: [
      {
        id: 'survival-seed',
        label: 'Run seed · 1–32 letters, numbers, hyphens or underscores',
        value: seed,
        maxLength: 32,
        pattern: '[A-Za-z0-9_\\-]{1,32}',
      },
    ],
    buttonLabel: 'BACK TO INCIDENTS',
    submitAction: 'survival:start',
    primaryAction: 'survival:start',
    actions: [{ id: 'survival:start', label: 'START SEEDED RUN' }],
  };
}
export function createSurvivalChoiceView(state: GameState) {
  if (!needsSurvivalChoice(state)) return null;
  return {
    kind: 'planning' as const,
    title: 'A questionable improvement',
    subtitle: `Raid ${state.wave}/12 held · Seed ${state.survival!.seed}`,
    body: [
      'The village is offering assistance. Jan suspects terms and conditions. Choose one improvement; its drawback lasts for this run.',
      'You may review the cellar first. These three offers will stay the same, and the next raid waits for your choice.',
    ],
    buttonLabel: 'REVIEW THE CELLAR FIRST',
    actions: state.survival!.pendingOffers.map((id) => ({
      id: `upgrade:${id}`,
      label: survivalUpgradeDefinitions[id].label,
      description: survivalUpgradeDefinitions[id].description,
    })),
  };
}
export function survivalPlanningLines(state: GameState): string[] {
  if (!state.survival) return [];
  const run = state.survival,
    trap = effectiveTrap(state);
  return [
    `Seed: ${run.seed} · ${run.version} · ${run.layout}. No save/resume in this prototype.`,
    `Fungus Tender: ${effectiveCreature(state, 'fungus').cost.loot} Loot / ${effectiveCreature(state, 'fungus').hp} maximum HP; stationary Lair support, range 2 through open paths, 6 HP healing per raid, no attack. Inspect its tile for remaining healing.`,
    'Run goal: hold 12 raids. Choose one upgrade after raids 3, 6 and 9; the final raid has no offer.',
    ...run.upgrades.map(
      (id) => `${survivalUpgradeDefinitions[id].label}: ${survivalUpgradeDefinitions[id].description}`,
    ),
    `Effective rules: Rat ${effectiveCreature(state, 'rat').cost.loot} Loot / ${effectiveCreature(state, 'rat').hp} maximum HP; capacity ${effectiveCapacity(state)}. Trap ${trap.materialCost} Materials / ${trap.damage} damage; rearm ${trap.resetCost.materials} Materials.`,
    `Room costs: Treasury ${effectiveRoomCost(state, 'treasury')}, Lair ${effectiveRoomCost(state, 'lair')} Materials. Before-raid Rumor change ${effectiveWaveRumor(state) >= 0 ? '+' : ''}${effectiveWaveRumor(state)}; total cannot fall below zero.`,
    ...(needsSurvivalChoice(state)
      ? ['A milestone choice is waiting. WAVE or CHOOSE UPGRADE reopens the same offers.']
      : []),
  ];
}
