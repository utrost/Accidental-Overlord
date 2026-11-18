/** Legal player recipes: no resource, health, wave or terrain injection. */
import { createSurvivalRun, survivalMission } from './survivalRun';
import { createRuntimeClock, startRuntimeWave, advanceRuntime, runtimeOptionsForMission } from './runtime';
import { applyUnlockedGameCommand } from './commands';
import { validatePlacement, type PlacementCommand } from './placement';
import { chooseSurvivalUpgrade } from './survivalUpgrades';
import { effectiveCapacity } from './effectiveRules';
import type { SimEvent } from './events';

export type SurvivalApproach = 'supported-defenders' | 'trap-investment' | 'guard-investment' | 'neglect';
export const SURVIVAL_SEED_PACK = ['turnips', 'quiet-cellar', 'seed-13'] as const;
export type SurvivalRecipeAction = { wave: number; command: PlacementCommand } | { wave: number; upgrade: string };
export function runSurvivalRecipe(
  seed: string,
  approach: SurvivalApproach,
  frameSeconds = 1 / 60,
  adapt = true,
  supportPlacement: 'normal' | 'near' | 'far' = 'normal',
) {
  const state = createSurvivalRun(seed),
    clock = createRuntimeClock(),
    options = runtimeOptionsForMission(survivalMission);
  const actions: SurvivalRecipeAction[] = [],
    events: SimEvent[] = [],
    raids: {
      wave: number;
      heartHp: number;
      loot: number;
      materials: number;
      rumor: number;
      creatures: number;
      elapsedTicks: number;
      party: string[];
      offers: string[];
    }[] = [];
  let nextId = 1;
  const settle = () => {
    advanceRuntime(state, clock, 3, options);
    while (clock.accumulator >= 1 / 60) advanceRuntime(state, clock, 0, options);
  };
  const execute = (command: PlacementCommand) => {
    if (!validatePlacement(state, command).ok) return false;
    const result = applyUnlockedGameCommand(state, command, survivalMission.initialUnlockedActions, {
      entityId: `survival-${nextId++}`,
    });
    if (!result.ok) throw new Error(result.message);
    actions.push({ wave: state.wave, command });
    settle();
    return true;
  };
  const supportTile = supportPlacement === 'far' ? { row: 1, col: 10 } : { row: 1, col: 3 };
  const room = (row: number, col: number) => execute({ type: 'place-room', room: 'lair', row, col });
  const rat = (row: number, col: number) => execute({ type: 'place-creature', creature: 'rat', row, col });
  const maintain = () => {
    if (approach === 'neglect') return;
    if (supportPlacement !== 'normal' && state.wave > 0) return;
    if (state.wave === 0) {
      if (supportPlacement !== 'normal') {
        for (const col of [2, 3, 10]) execute({ type: 'dig', row: 1, col });
        room(1, 3);
        room(1, 10);
        execute({ type: 'place-creature', creature: 'fungus', ...supportTile });
        rat(0, 2);
        rat(0, 3);
        rat(1, 2);
        return;
      }
      if (approach === 'supported-defenders') {
        execute({ type: 'dig', row: 1, col: 3 });
        room(1, 3);
        room(0, 3);
        room(0, 4);
        execute({ type: 'place-creature', creature: 'fungus', ...supportTile });
        rat(0, 2);
        rat(0, 3);
        rat(0, 4);
      } else if (approach === 'trap-investment') {
        room(0, 4);
        room(0, 5);
        for (const col of [1, 2, 3]) execute({ type: 'place-trap', trap: 'spike-trap', row: 0, col });
        rat(0, 4);
        rat(0, 5);
        rat(0, 6);
      } else {
        execute({ type: 'dig', row: 1, col: 5 });
        room(0, 5);
        room(1, 5);
        execute({ type: 'place-guard-zone', row: 0, col: 5 });
        rat(0, 4);
        rat(0, 5);
        rat(1, 5);
      }
    }
    // A second support pocket after the midpoint pays for extra late-raid defenders.
    if (adapt && state.wave >= 6) {
      if (approach === 'trap-investment' && state.resources.materials < 6)
        for (const col of [4, 5, 6, 7, 8]) if (state.resources.materials < 8) execute({ type: 'dig', row: 1, col });
      room(0, 7);
      room(0, 8);
    }
    if (
      adapt &&
      approach === 'trap-investment' &&
      state.wave >= 6 &&
      state.survival!.upgrades.includes('salvaged-springs')
    )
      for (const col of [9, 10, 11]) execute({ type: 'place-trap', trap: 'spike-trap', row: 0, col });
    if (approach === 'trap-investment')
      for (let row = 0; row < state.traps.length; row++)
        for (let col = 0; col < state.traps[row].length; col++)
          if (state.traps[row][col]?.usesRemaining === 0) execute({ type: 'rearm-trap', row, col });
    const slots =
      approach === 'supported-defenders'
        ? [
            [0, 2],
            [0, 3],
            [0, 4],
            [0, 5],
            [0, 6],
            [0, 7],
            [0, 8],
          ]
        : approach === 'trap-investment'
          ? [
              [0, 4],
              [0, 5],
              [0, 6],
              [0, 7],
              [0, 8],
              [0, 9],
              [0, 10],
            ]
          : [
              [0, 4],
              [0, 5],
              [1, 5],
              [0, 6],
              [0, 7],
              [0, 8],
              [0, 9],
            ];
    if (approach === 'supported-defenders' && !state.creatures.some((c) => c.kind === 'fungus'))
      execute({ type: 'place-creature', creature: 'fungus', ...supportTile });
    for (const [row, col] of slots) if (state.creatures.length < effectiveCapacity(state)) rat(row, col);
  };
  maintain();
  for (let raid = 1; raid <= 12; raid++) {
    settle();
    const plan = startRuntimeWave(state, clock, survivalMission);
    if (!plan) throw new Error('Unexpected milestone gate');
    let elapsed = 0;
    while (state.phase === 'wave-active' && elapsed < 150) {
      events.push(...advanceRuntime(state, clock, frameSeconds, options));
      elapsed += frameSeconds;
    }
    if (state.phase === 'wave-active') throw new Error(`Stuck raid ${raid}: ${seed}/${approach}`);
    raids.push({
      wave: state.wave,
      heartHp: state.heartHp,
      ...state.resources,
      creatures: state.creatures.length,
      elapsedTicks: clock.elapsedTicks,
      party: plan.heroKinds,
      offers: [...state.survival!.pendingOffers],
    });
    if (state.phase === 'game-over' || state.phase === 'run-won') break;
    if (state.survival!.pendingOffers.length) {
      const preference =
        approach === 'trap-investment'
          ? ['sharp-scrap', 'salvaged-springs', 'quiet-ledger']
          : approach === 'supported-defenders'
            ? ['stout-defenders', 'dry-bedding', 'guarded-burrow']
            : ['guarded-burrow', 'dry-bedding', 'stout-defenders'];
      const offers = state.survival!.pendingOffers;
      const upgrade = preference.find((id) => offers.includes(id as never)) ?? offers[0];
      const result = chooseSurvivalUpgrade(state, upgrade);
      if (!result.ok) throw new Error(result.message);
      actions.push({ wave: state.wave, upgrade });
    }
    settle();
    maintain();
  }
  return {
    seed,
    version: state.survival!.version,
    layout: state.survival!.layout,
    approach,
    adapt,
    supportPlacement,
    actions,
    raids,
    finalPhase: state.phase,
    heartHp: state.heartHp,
    resources: state.resources,
    upgrades: state.survival!.upgrades,
    stats: state.stats,
    trapsTriggered: events.filter((e) => e.type === 'trap-triggered'),
    healed: events.filter((e) => e.type === 'creature-healed'),
    arrivals: events.filter((e) => e.type === 'creature-attracted'),
    losses: events.filter((e) => e.type === 'creature-lost'),
  };
}
export function runSurvivalSeedPack() {
  return SURVIVAL_SEED_PACK.flatMap((seed) =>
    (['supported-defenders', 'trap-investment', 'guard-investment', 'neglect'] as const).map((approach) =>
      runSurvivalRecipe(seed, approach),
    ),
  );
}

/** Controls distinguish paid adaptations and healer position from a bare failure. */
export function runSurvivalControls() {
  return [
    runSurvivalRecipe('quiet-cellar', 'supported-defenders', 1 / 60, false),
    runSurvivalRecipe('turnips', 'trap-investment', 1 / 60, false),
    runSurvivalRecipe('seed-13', 'guard-investment', 1 / 60, false),
    runSurvivalRecipe('seed-0', 'supported-defenders', 1 / 60, false, 'near'),
    runSurvivalRecipe('seed-0', 'supported-defenders', 1 / 60, false, 'far'),
  ];
}
