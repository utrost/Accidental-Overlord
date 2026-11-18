import { eventDescription } from '../simulation/worldEvents';
import { boardForState } from '../simulation/board';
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
    subtitle: 'Twelve raids first. Continue or retire. One box of turnips.',
    body: [
      'Choose a seed to reproduce the layout, parties and upgrade offers. The same version and player decisions give the same run.',
      'All Chapter 1 tools plus Goose and Fungus are available. Defend the actual previewed party, maintain the cellar, and choose one tradeoff after raids 3, 6 and 9.',
      'Fungus Tender: plant on a Lair for 4 Loot. It stays there and heals defenders along open paths within 2 tiles, at most 6 HP per raid. Keep attackers in front; it cannot fight or heal between raids.',
      'After raid 12, finish or explicitly continue up to 240 raids. Retire from PLAN between raids. Local checkpoints restore preparation if a raid is interrupted; export/import from SAVED RUN.',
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
    subtitle: `Raid ${state.wave}${state.survival!.extended?' · extended':'/12'} held · Seed ${state.survival!.seed}`,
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
    `Seed: ${run.seed} · ${run.version} · ${run.layout}. Local preparation checkpoints; interrupted raids restart from preparation.`,
    eventDescription(state),
    `Cellar ${boardForState(state).rows} × ${boardForState(state).cols}; entrances: ${boardForState(state).entries.map(e=>`${e.id} at ${e.row},${e.col}`).join('; ')}. PLAN → EXPAND previews optional pockets after raid 3. At most two sectors, board limit 24 × 24; staying in the original cellar remains legal.`,
    `Angry Goose: ${effectiveCreature(state,'goose').cost.loot} Loot; stationary territory range 2, four 1-second slowing honks per raid. Place near a defended crossing; distant placement wastes its control. MON/GOOSE or J. Priest parties from raid 7 heal up to 6 HP; adjacent defenders interrupt them.`,
    `Fungus Tender: ${effectiveCreature(state, 'fungus').cost.loot} Loot / ${effectiveCreature(state, 'fungus').hp} maximum HP; stationary Lair support, range 2 through open paths, 6 HP healing per raid, no attack. Inspect its tile for remaining healing.`,
    state.survival.extended?'Extended goal: survive and retire when ready, at most 240 raids. One improvement every three raids; party size caps at 5, HP scaling at raid 18, defenders at 24.':'Run goal: hold 12 raids. Choose after raids 3, 6 and 9; then finish or explicitly continue with later choices and optional retirement.',
    ...([...new Set(run.upgrades)]).map(
      (id) => `${survivalUpgradeDefinitions[id].label}: ${survivalUpgradeDefinitions[id].description}`,
    ),
    `Effective rules: Rat ${effectiveCreature(state, 'rat').cost.loot} Loot / ${effectiveCreature(state, 'rat').hp} maximum HP; capacity ${effectiveCapacity(state)}. Trap ${trap.materialCost} Materials / ${trap.damage} damage; rearm ${trap.resetCost.materials} Materials.`,
    `Room costs: Treasury ${effectiveRoomCost(state, 'treasury')}, Lair ${effectiveRoomCost(state, 'lair')} Materials. Before-raid Rumor change ${effectiveWaveRumor(state) >= 0 ? '+' : ''}${effectiveWaveRumor(state)}; total cannot fall below zero.`,
    ...(needsSurvivalChoice(state)
      ? ['A milestone choice is waiting. WAVE or CHOOSE UPGRADE reopens the same offers.']
      : []),
  ];
}
