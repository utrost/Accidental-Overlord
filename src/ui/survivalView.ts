import { eventDescription } from '../simulation/worldEvents';
import { survivalContracts, type SurvivalContractId } from '../content/survivalContracts';
import { survivalGoal } from '../simulation/extendedSurvival';
import { villagePressureLines } from '../simulation/villagePressure';
import { ruralNote, milestoneIllustration } from './ruralPersonality';
import { boardForState } from '../simulation/board';
import type { ModalView } from '../phaser/modalPresenter';
import { survivalUpgradeDefinitions, survivalUpgradeStyle } from '../content/survivalUpgrades';
import { needsSurvivalChoice } from '../simulation/survivalUpgrades';
import {
  effectiveCapacity,
  effectiveCreature,
  effectiveRoomCost,
  effectiveTrap,
  effectiveWaveRumor,
  effectiveFungusBudget, effectiveGooseBudget, runUpgradeEffect,
} from '../simulation/effectiveRules';
import type { GameState } from '../simulation/state';

export function createSurvivalSetupView(seed = 'turnips', contract: SurvivalContractId = 'standard'): ModalView {
  return {
    kind: 'planning',
    closeLabel: 'Back to incidents',
    title: 'Rumor Economy',
    subtitle: 'Choose a short contract. One box of turnips.',
    body: [
      'Choose a seed and fixed contract. Build, preview and maintain; choose an upgrade every three raids before the ending. All Chapter 1 tools plus Goose and Fungus are available.',
      'Standard play ends at raid 12 or explicitly continues up to 240. Choose ordinary continuation or Restless village, with announced conditions, a surplus levy and optional exemptions. Short contracts end at their stated count.',
      'Fungus is a stationary Lair healer: 4 Loot, range 2, six healing HP per raid. Goose slows a defended crossing. Inspect their actual costs, budgets and ranges from MON / PLAN.',
      'Local checkpoints restore preparation after an interrupted raid. SAVED RUN exports/imports; keep older exports when changing content versions. The same version, seed, contract and decisions reproduce a run.',
    ],
    selects: [{ id: 'survival-contract', label: 'Run contract · fixed for this run', value: contract,
      options: Object.entries(survivalContracts).map(([value, c]) => ({ value, label: `${c.label} · ${c.raids} raids`, description: c.description })) }],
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
    actions: [{id:'survival:preview',label:'PREVIEW SEED MAP'},{ id: 'survival:start', label: 'START SEEDED RUN' }],
  };
}
export function createSurvivalChoiceView(state: GameState) {
  if (!needsSurvivalChoice(state)) return null;
  return {
    kind: 'planning' as const,
    closeLabel: 'Review the cellar without choosing',
    actionLayout: 'choices' as const,
    title: 'A questionable improvement',
    illustration: milestoneIllustration(state),
    subtitle: `Raid ${state.wave}${state.survival!.extended?' · extended':`/${survivalGoal(state)}`} held · ${survivalContracts[state.survival!.contract].label} · Seed ${state.survival!.seed}`,
    body: [
      'Choose one improvement; its drawback lasts for this run.',
      ruralNote(state).jan,
      ...(state.survival!.restless ? [ruralNote(state).notice] : []),
      'Review the cellar first if needed. These offers stay fixed; the next raid waits for your choice.',
    ],
    buttonLabel: 'REVIEW THE CELLAR FIRST',
    navigation: state.survival!.pendingOffers.map(id=>({id:`preview-upgrade:${id}`,label:`REVIEW ${survivalUpgradeDefinitions[id].label.toUpperCase()}`})),
    actions: state.survival!.pendingOffers.map((id) => ({
      id: `upgrade:${id}`,
      label: survivalUpgradeDefinitions[id].label,
      description: `${survivalUpgradeStyle(id)} · ${survivalUpgradeDefinitions[id].description} ${survivalUpgradePreview(state, id)}`,
    })),
  };
}
/** A shallow candidate changes only run modifiers; no living actor or real offer is mutated. */
export function survivalUpgradePreview(state: GameState, id: keyof typeof survivalUpgradeDefinitions): string {
  if (!state.survival || survivalUpgradeDefinitions[id].repeatable) return '';
  const candidate = { ...state, survival: { ...state.survival, upgrades: [...state.survival.upgrades, id] } };
  const trap = effectiveTrap(candidate), rat = effectiveCreature(candidate, 'rat');
  if (['sharp-scrap','salvaged-springs','reclamation-club'].includes(id)) return `Next raid: trap ${trap.damage} damage; build ${trap.materialCost}, rearm ${trap.resetCost.materials} Materials.`;
  if (id === 'spore-network') return `Next raid: Fungus ${effectiveFungusBudget(candidate)} healing HP / ${effectiveCreature(candidate,'fungus').cost.loot} Loot; Rat hiring ${rat.cost.loot} Loot.`;
  if (id === 'dry-bedding') return `Next raid: Lair ${effectiveRoomCost(candidate,'lair')} Materials; Rat hiring ${rat.cost.loot} Loot.`;
  if (id === 'guarded-burrow') return `Next raid: Treasury ${effectiveRoomCost(candidate,'treasury')} Materials; the damage bonus needs a connected Lair.`;
  if (id === 'quiet-ledger') return `Next raid: trap ${trap.damage} damage; before-raid Rumor change ${effectiveWaveRumor(candidate)} (total minimum zero).`;
  return `Next raid: Rat ${rat.hp} HP / ${rat.cost.loot} Loot; capacity ${effectiveCapacity(candidate)}.`;
}
export function survivalPlanningLines(state: GameState): string[] {
  if (!state.survival) return [];
  const run = state.survival,
    trap = effectiveTrap(state);
  return [
    `Seed: ${run.seed} · ${run.version} · ${run.layout} · chunks ${run.mapChunks.join(" / ")||"authored fallback"}. Local preparation checkpoints; interrupted raids restart from preparation.`,
    `Contract: ${survivalContracts[run.contract].label}. ${survivalContracts[run.contract].description} ${survivalContracts[run.contract].lesson}`,
    ...villagePressureLines(state),
    eventDescription(state),
    `Cellar ${boardForState(state).rows} × ${boardForState(state).cols}; entrances: ${boardForState(state).entries.map(e=>`${e.id} at ${e.row},${e.col}`).join('; ')}. PLAN → EXPAND previews optional pockets after raid 3. At most two sectors, board limit 24 × 24; staying in the original cellar remains legal.`,
    'Trap workshop: inspect an existing trap → DETAILS to review Spike, Spring or Alarm replacement (2 Materials, charge preserved). Spring pushes once; Alarm calls nearby Rats/Goblins for 3 seconds; both deal zero damage and rearm for 2 Materials. Only spikes receive damage/reset/reclamation upgrades.',
    'Shieldbearers may join from raid 8. Front-facing melee protection is −1, minimum 1; flank or use traps. Follow the B facing marker and ROLE GUIDE.',
    `Angry Goose: ${effectiveCreature(state,'goose').cost.loot} Loot; stationary territory range 2, ${effectiveGooseBudget(state)} 1-second slowing honks per raid. Place near a defended crossing; distant placement wastes its control. MON/GOOSE or J. Priest parties from raid 7 heal up to 6 HP; adjacent defenders interrupt them.`,
    `Fungus Tender: ${effectiveCreature(state, 'fungus').cost.loot} Loot / ${effectiveCreature(state, 'fungus').hp} maximum HP; stationary Lair support, range 2 through open paths${runUpgradeEffect(state, 'fungusLairRange') ? ', or 3 steps entirely through Lairs' : ''}, ${effectiveFungusBudget(state)} HP healing per raid, no attack. Inspect its tile for remaining healing.`,
    state.survival.extended?'Extended goal: survive and retire when ready, at most 240 raids. One improvement every three raids; party size caps at 5, HP scaling at raid 18, defenders at 24.':`Run goal: hold ${survivalGoal(state)} raids. Choose every three raids before the ending.${run.contract === 'standard' ? ' Then finish or explicitly continue with later choices and optional retirement.' : ' This short contract ends here; start another seed or contract afterward.'}`,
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
