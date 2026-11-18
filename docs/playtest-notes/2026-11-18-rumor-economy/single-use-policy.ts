/** Legal diagnostic policy for the construction/rearm tradeoff; no injected state. */
import { createSurvivalRun, survivalMission } from '../../../src/simulation/survivalRun';
import { applyUnlockedGameCommand } from '../../../src/simulation/commands';
import { validatePlacement, type PlacementCommand } from '../../../src/simulation/placement';
import {
  createRuntimeClock,
  startRuntimeWave,
  advanceRuntime,
  runtimeOptionsForMission,
} from '../../../src/simulation/runtime';
import { chooseSurvivalUpgrade } from '../../../src/simulation/survivalUpgrades';
import { effectiveCapacity } from '../../../src/simulation/effectiveRules';
export function runSingleUseProbe(seed = 'quiet-cellar') {
  const state = createSurvivalRun(seed),
    clock = createRuntimeClock(),
    options = runtimeOptionsForMission(survivalMission),
    actions: any[] = [],
    raids: any[] = [];
  let id = 1;
  const settle = () => advanceRuntime(state, clock, 3, options);
  const execute = (command: PlacementCommand) => {
    if (!validatePlacement(state, command).ok) return false;
    const before = { ...state.resources };
    const result = applyUnlockedGameCommand(state, command, survivalMission.initialUnlockedActions, {
      entityId: `probe-${id++}`,
    });
    if (!result.ok) throw Error(result.message);
    actions.push({
      wave: state.wave,
      command,
      cost: { loot: before.loot - state.resources.loot, materials: before.materials - state.resources.materials },
    });
    settle();
    return true;
  };
  const room = (col: number) => execute({ type: 'place-room', room: 'lair', row: 0, col });
  room(7);
  room(8);
  const maintain = () => {
    if (state.wave >= 6) {
      room(6);
      room(9);
    }
    if (state.survival!.upgrades.includes('salvaged-springs')) {
      let built = 0;
      for (const [row, col] of [
        ...Array.from({ length: 6 }, (_, i) => [0, i + 1]),
        ...Array.from({ length: 9 }, (_, i) => [i + 1, 10]),
      ]) {
        if (built >= 2) break;
        if (execute({ type: 'place-trap', trap: 'spike-trap', row, col })) built++;
      }
    }
    for (const [row, col] of [
      [0, 7],
      [0, 8],
      [0, 9],
      [0, 10],
      [1, 10],
      [0, 6],
      [2, 10],
    ])
      if (state.creatures.length < effectiveCapacity(state))
        execute({ type: 'place-creature', creature: 'rat', row, col });
  };
  maintain();
  for (let raid = 1; raid <= 12; raid++) {
    settle();
    const plan = startRuntimeWave(state, clock, survivalMission);
    if (!plan) throw Error('Gate');
    let frames = 0;
    while (state.phase === 'wave-active' && frames++ < 500) advanceRuntime(state, clock, 0.35, options);
    if (state.phase === 'wave-active') throw Error('Stuck');
    raids.push({
      wave: state.wave,
      heartHp: state.heartHp,
      ...state.resources,
      creatures: state.creatures.length,
      elapsedTicks: clock.elapsedTicks,
      party: plan.heroKinds,
      offers: [...state.survival!.pendingOffers],
    });
    if (state.phase === 'run-won' || state.phase === 'game-over') break;
    if (state.survival!.pendingOffers.length) {
      const offers = state.survival!.pendingOffers;
      const upgrade =
        ['salvaged-springs', 'sharp-scrap', 'guarded-burrow', 'stout-defenders', 'dry-bedding', 'quiet-ledger'].find(
          (x) => offers.includes(x as never),
        ) ?? offers[0];
      if (!chooseSurvivalUpgrade(state, upgrade).ok) throw Error('Choice');
      actions.push({ wave: state.wave, upgrade });
    }
    settle();
    maintain();
  }
  return {
    approach: 'single-use-traps',
    adapt: true,
    supportPlacement: 'normal',
    seed,
    version: state.survival!.version,
    layout: state.survival!.layout,
    finalPhase: state.phase,
    upgrades: state.survival!.upgrades,
    actions,
    raids,
  };
}
