import { applyGameCommand, type CommandResult } from './commands';
import { applyDocumentedFirstWaveRecipe } from './firstWaveRecipe';
import type { GameState } from './state';

export type PlaytestRecipeId =
  | 'undefended'
  | 'first-wave-recipe'
  | 'staged-defense'
  | 'trap-heavy'
  | 'treasury-heavy'
  | 'visible-wealth-undefended'
  | 'visible-wealth-guarded'
  | 'suspicious-floor-success'
  | 'suspicious-floor-ignored-rearm'
  | 'municipal-rating-intercepted'
  | 'municipal-rating-paperwork-escaped'
  | 'door-delay-success'
  | 'door-delay-no-door-control'
  | 'known-nuisance-success'
  | 'known-nuisance-neglected-paperwork'
  | 'hold-20-staged-proof'
  | 'hold-20-neglected-control';

export type PlaytestRecipe = {
  id: PlaytestRecipeId;
  missionId?: string;
  label: string;
  purpose: string;
  setup: (state: GameState) => CommandResult[];
  afterWave?: (state: GameState, wave: number) => CommandResult[];
  runWhilePlanned?: boolean;
  maxWaves?: number;
};

export const playtestRecipes: PlaytestRecipe[] = [
  {
    id: 'undefended',
    label: 'Undefended baseline',
    purpose: 'Bad-layout control: proves the harness detects an obvious loss.',
    setup: () => [],
  },
  {
    id: 'first-wave-recipe',
    label: 'First-wave recipe only',
    purpose: 'Onboarding baseline: follows the player-guide recipe and then stops adding help.',
    setup: state => applyDocumentedFirstWaveRecipe(state).steps,
  },
  {
    id: 'staged-defense',
    label: 'Staged defense',
    purpose: 'Solo-tuning baseline: player-guide wave 1, then staged Lair, trap, rat, route-depth, and final-hold reinforcement upgrades.',
    setup: state => applyDocumentedFirstWaveRecipe(state).steps,
    afterWave: (state, wave) => {
      if (wave === 1) return applyPostWaveDefenseUpgrade(state);
      if (wave === 2) return applySecondPostWaveDefenseUpgrade(state);
      if (wave === 3) return applyThirdPostWaveDefenseUpgrade(state);
      if (wave === 4) return applyFourthPostWaveDefenseUpgrade(state);
      return [];
    },
  },
  {
    id: 'trap-heavy',
    label: 'Trap-heavy baseline',
    purpose: 'Alternative tuning recipe: invests the first upgrade into redundant Spike Traps before adding treasure bait.',
    setup: state => applyDocumentedFirstWaveRecipe(state).steps,
    afterWave: (state, wave) => (wave === 1 ? applyTrapHeavyUpgrade(state) : []),
  },
  {
    id: 'treasury-heavy',
    label: 'Treasury-heavy baseline',
    purpose: 'Greedy tuning recipe: adds reachable Treasury pressure early so thief targeting remains visible in reports.',
    setup: state => applyDocumentedFirstWaveRecipe(state).steps,
    afterWave: (state, wave) => (wave === 1 ? applyTreasuryHeavyUpgrade(state) : []),
  },
  {
    id: 'visible-wealth-undefended',
    missionId: 'visible-wealth-was-a-mistake',
    label: 'Mission 2 undefended Treasury',
    purpose: 'Mission 2 bad-layout control: visible wealth draws a Thief who can steal and escape when Jan leaves the chest unguarded.',
    setup: state => applyVisibleWealthUndefendedSetup(state),
  },
  {
    id: 'visible-wealth-guarded',
    missionId: 'visible-wealth-was-a-mistake',
    label: 'Mission 2 guarded Treasury',
    purpose: 'Mission 2 success baseline: place visible wealth with rats on the route and survive the short Treasury incident.',
    setup: state => applyVisibleWealthGuardedSetup(state),
  },
  {
    id: 'suspicious-floor-success',
    missionId: 'suspicious-floor-technology',
    label: 'Mission 3 trap-and-rearm success',
    purpose: 'Mission 3 success baseline: place route traps, keep rats close, and rearm fired floor danger before Scout pressure escalates.',
    setup: state => applySuspiciousFloorSuccessSetup(state),
    afterWave: (state, wave) => applySuspiciousFloorRearmPlan(state, wave),
  },
  {
    id: 'suspicious-floor-ignored-rearm',
    missionId: 'suspicious-floor-technology',
    label: 'Mission 3 ignored rearm control',
    purpose: 'Mission 3 control: prove Scouts can disarm the obvious trap when Jan treats one fired spike floor as a complete plan.',
    setup: state => applySuspiciousFloorIgnoredRearmSetup(state),
  },
  {
    id: 'municipal-rating-intercepted',
    missionId: 'municipal-dungeon-rating',
    label: 'Mission 4 inspector-intercept success',
    purpose: 'Mission 4 success baseline: build clear evidence, then station rats on the exit route so filed citations do not escape as official Rumor.',
    setup: state => applyMunicipalRatingInterceptedSetup(state),
  },
  {
    id: 'municipal-rating-paperwork-escaped',
    missionId: 'municipal-dungeon-rating',
    label: 'Mission 4 paperwork escape control',
    purpose: 'Mission 4 control: prove an Inspector can inspect evidence and escape with paperwork when Jan builds suspicious things but leaves the exit unguarded.',
    setup: state => applyMunicipalRatingPaperworkEscapedSetup(state),
  },
  {
    id: 'door-delay-success',
    missionId: 'door-with-aspirations',
    label: 'Mission 5 Door delay success',
    purpose: 'Mission 5 success baseline: build one route-safe Door and use the bought time to let rats cover the reopened corridor.',
    setup: state => applyDoorDelaySuccessSetup(state),
  },
  {
    id: 'door-delay-no-door-control',
    missionId: 'door-with-aspirations',
    label: 'Mission 5 no-Door control',
    purpose: 'Mission 5 control: leave the corridor open so raw route pressure reaches the Turnip Box without a visible Door delay event.',
    setup: state => applyDoorDelayNoDoorControlSetup(state),
  },
  {
    id: 'known-nuisance-success',
    missionId: 'known-nuisance',
    label: 'Mission 6 finale success',
    purpose: 'Mission 6 success baseline: combine Treasury bait, route-safe Door delay, rearmed trap damage, and guarded paperwork exits.',
    setup: state => applyKnownNuisanceSuccessSetup(state),
    afterWave: (state, wave) => applyKnownNuisanceMaintenancePlan(state, wave),
  },
  {
    id: 'known-nuisance-neglected-paperwork',
    missionId: 'known-nuisance',
    label: 'Mission 6 neglected paperwork control',
    purpose: 'Mission 6 control: build tempting evidence and loot but neglect the exit, proving the finale can fail for an understandable combined-pressure reason.',
    setup: state => applyKnownNuisanceNeglectedPaperworkSetup(state),
  },
  {
    id: 'hold-20-staged-proof',
    missionId: 'hold-20',
    label: 'Hold 20 staged proof',
    purpose: 'Challenge proof probe: reuse the Chapter 1 finale setup, then add milestone maintenance to prove the first fifteen hidden challenge waves before exposing the mode.',
    setup: state => applyKnownNuisanceSuccessSetup(state),
    afterWave: (state, wave) => applyHoldTwentyStagedMaintenancePlan(state, wave),
    runWhilePlanned: true,
    maxWaves: 20,
  },
  {
    id: 'hold-20-neglected-control',
    missionId: 'hold-20',
    label: 'Hold 20 neglected control',
    purpose: 'Challenge control: run the all-tools challenge with no setup so the report proves obvious neglect still fails immediately.',
    setup: () => [],
    runWhilePlanned: true,
    maxWaves: 20,
  },
];

export function applyPostWaveDefenseUpgrade(state: GameState): CommandResult[] {
  return [
    ...digPostWaveSpur(state),
    applyGameCommand(state, { type: 'place-room', row: 2, col: 6, room: 'lair' }),
    applyGameCommand(state, { type: 'place-trap', row: 2, col: 7, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'place-trap', row: 1, col: 6, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'place-creature', row: 2, col: 6, creature: 'rat' }, { entityId: 'recipe-rat-3' }),
    applyGameCommand(state, { type: 'place-room', row: 2, col: 8, room: 'lair' }),
  ];
}

export function applyTrapHeavyUpgrade(state: GameState): CommandResult[] {
  return [
    ...digPostWaveSpur(state),
    applyGameCommand(state, { type: 'place-trap', row: 1, col: 6, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'place-trap', row: 2, col: 6, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'place-trap', row: 2, col: 7, trap: 'spike-trap' }),
  ];
}

export function applySecondPostWaveDefenseUpgrade(state: GameState): CommandResult[] {
  return [
    applyGameCommand(state, { type: 'dig', row: 3, col: 8 }),
    applyGameCommand(state, { type: 'place-room', row: 3, col: 8, room: 'lair' }),
    applyGameCommand(state, { type: 'place-creature', row: 2, col: 7, creature: 'rat' }, { entityId: 'recipe-rat-4' }),
    applyGameCommand(state, { type: 'place-creature', row: 1, col: 6, creature: 'rat' }, { entityId: 'recipe-rat-5' }),
  ];
}

export function applyThirdPostWaveDefenseUpgrade(state: GameState): CommandResult[] {
  return [
    applyGameCommand(state, { type: 'dig', row: 3, col: 7 }),
    applyGameCommand(state, { type: 'place-room', row: 3, col: 7, room: 'lair' }),
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 6, creature: 'rat' }, { entityId: 'recipe-rat-6' }),
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 7, creature: 'rat' }, { entityId: 'recipe-rat-7' }),
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 8, creature: 'rat' }, { entityId: 'recipe-rat-8' }),
  ];
}

export function applyFourthPostWaveDefenseUpgrade(state: GameState): CommandResult[] {
  return [
    applyGameCommand(state, { type: 'dig', row: 4, col: 7 }),
    applyGameCommand(state, { type: 'dig', row: 4, col: 8 }),
    applyGameCommand(state, { type: 'dig', row: 4, col: 9 }),
    applyGameCommand(state, { type: 'dig', row: 3, col: 9 }),
    applyGameCommand(state, { type: 'place-room', row: 4, col: 7, room: 'lair' }),
    applyGameCommand(state, { type: 'place-room', row: 4, col: 8, room: 'lair' }),
    applyGameCommand(state, { type: 'rearm-trap', row: 1, col: 6 }),
    applyGameCommand(state, { type: 'place-trap', row: 0, col: 9, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'place-trap', row: 0, col: 10, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'place-trap', row: 1, col: 10, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'place-creature', row: 1, col: 10, creature: 'rat' }, { entityId: 'recipe-rat-9' }),
    applyGameCommand(state, { type: 'place-creature', row: 2, col: 10, creature: 'rat' }, { entityId: 'recipe-rat-10' }),
    applyGameCommand(state, { type: 'place-creature', row: 3, col: 9, creature: 'rat' }, { entityId: 'recipe-rat-11' }),
  ];
}

export function applyTreasuryHeavyUpgrade(state: GameState): CommandResult[] {
  return [
    ...digPostWaveSpur(state),
    applyGameCommand(state, { type: 'place-room', row: 2, col: 6, room: 'treasury' }),
    applyGameCommand(state, { type: 'place-room', row: 2, col: 7, room: 'treasury' }),
  ];
}

export function applyVisibleWealthUndefendedSetup(state: GameState): CommandResult[] {
  const results = [applyGameCommand(state, { type: 'place-room', row: 0, col: 6, room: 'treasury' })];
  state.wave = 1;
  return results;
}

export function applyVisibleWealthGuardedSetup(state: GameState): CommandResult[] {
  return [
    applyGameCommand(state, { type: 'place-room', row: 0, col: 6, room: 'treasury' }),
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 5, creature: 'rat' }, { entityId: 'mission-2-rat-1' }),
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 7, creature: 'rat' }, { entityId: 'mission-2-rat-2' }),
  ];
}

export function applySuspiciousFloorSuccessSetup(state: GameState): CommandResult[] {
  return [
    applyGameCommand(state, { type: 'place-trap', row: 0, col: 2, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'place-trap', row: 0, col: 4, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 3, creature: 'rat' }, { entityId: 'mission-3-rat-1' }),
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 5, creature: 'rat' }, { entityId: 'mission-3-rat-2' }),
  ];
}

export function applySuspiciousFloorRearmPlan(state: GameState, wave: number): CommandResult[] {
  if (wave === 1 || wave === 2 || wave === 3) {
    return [
      applyGameCommand(state, { type: 'rearm-trap', row: 0, col: 2 }),
      applyGameCommand(state, { type: 'rearm-trap', row: 0, col: 4 }),
    ];
  }
  return [];
}

export function applySuspiciousFloorIgnoredRearmSetup(state: GameState): CommandResult[] {
  const results = [
    applyGameCommand(state, { type: 'place-trap', row: 0, col: 2, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'dig', row: 1, col: 2 }),
    applyGameCommand(state, { type: 'place-trap', row: 1, col: 2, trap: 'spike-trap' }),
  ];
  state.traps[0][2]!.usesRemaining = 0;
  state.wave = 1;
  return results;
}

export function applyMunicipalRatingInterceptedSetup(state: GameState): CommandResult[] {
  return [
    applyGameCommand(state, { type: 'place-trap', row: 0, col: 2, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'place-trap', row: 0, col: 4, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'place-guard-zone', row: 0, col: 5 }),
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 5, creature: 'rat' }, { entityId: 'mission-4-rat-1' }),
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 6, creature: 'rat' }, { entityId: 'mission-4-rat-2' }),
  ];
}

export function applyMunicipalRatingPaperworkEscapedSetup(state: GameState): CommandResult[] {
  const results = [
    applyGameCommand(state, { type: 'place-guard-zone', row: 0, col: 2 }),
  ];
  state.wave = 1;
  return results;
}

export function applyDoorDelaySuccessSetup(state: GameState): CommandResult[] {
  return [
    applyGameCommand(state, { type: 'dig', row: 1, col: 0 }),
    applyGameCommand(state, { type: 'dig', row: 1, col: 1 }),
    applyGameCommand(state, { type: 'dig', row: 1, col: 2 }),
    applyGameCommand(state, { type: 'place-door', row: 0, col: 1 }),
    applyGameCommand(state, { type: 'place-guard-zone', row: 0, col: 5 }),
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 5, creature: 'rat' }, { entityId: 'mission-5-rat-1' }),
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 6, creature: 'rat' }, { entityId: 'mission-5-rat-2' }),
  ];
}

export function applyDoorDelayNoDoorControlSetup(state: GameState): CommandResult[] {
  return [
    applyGameCommand(state, { type: 'place-guard-zone', row: 0, col: 5 }),
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 5, creature: 'rat' }, { entityId: 'mission-5-control-rat-1' }),
  ];
}

export function applyKnownNuisanceSuccessSetup(state: GameState): CommandResult[] {
  return [
    applyGameCommand(state, { type: 'dig', row: 1, col: 0 }),
    applyGameCommand(state, { type: 'dig', row: 1, col: 1 }),
    applyGameCommand(state, { type: 'dig', row: 1, col: 2 }),
    applyGameCommand(state, { type: 'place-door', row: 0, col: 1 }),
    applyGameCommand(state, { type: 'place-trap', row: 0, col: 2, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'place-trap', row: 0, col: 4, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'place-guard-zone', row: 0, col: 5 }),
    applyGameCommand(state, { type: 'place-room', row: 0, col: 6, room: 'treasury' }),
    applyGameCommand(state, { type: 'place-room', row: 0, col: 7, room: 'lair' }),
    applyGameCommand(state, { type: 'place-room', row: 0, col: 8, room: 'lair' }),
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 5, creature: 'rat' }, { entityId: 'mission-6-rat-1' }),
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 6, creature: 'rat' }, { entityId: 'mission-6-rat-2' }),
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 7, creature: 'rat' }, { entityId: 'mission-6-rat-3' }),
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 8, creature: 'rat' }, { entityId: 'mission-6-rat-4' }),
  ];
}

export function applyKnownNuisanceMaintenancePlan(state: GameState, wave: number): CommandResult[] {
  if (wave < 1 || wave > 4) return [];
  const results: CommandResult[] = [];
  for (const [row, col] of [[0, 2], [0, 4]] as const) {
    const trap = state.traps[row]?.[col];
    if (trap && trap.usesRemaining < 1 && state.resources.materials >= 1) {
      results.push(applyGameCommand(state, { type: 'rearm-trap', row, col }));
    }
  }
  return results;
}

export function applyHoldTwentyStagedMaintenancePlan(state: GameState, wave: number): CommandResult[] {
  const results = wave <= 4 ? [...applyKnownNuisanceMaintenancePlan(state, wave)] : [];
  if (wave === 5) {
    results.push(
      applyGameCommand(state, { type: 'dig', row: 1, col: 8 }),
      applyGameCommand(state, { type: 'place-room', row: 1, col: 8, room: 'lair' }),
      applyGameCommand(state, { type: 'place-creature', row: 1, col: 8, creature: 'rat' }, { entityId: 'hold-20-rat-5' }),
    );
  }
  if (wave === 6) {
    results.push(
      applyGameCommand(state, { type: 'dig', row: 1, col: 7 }),
      applyGameCommand(state, { type: 'place-room', row: 1, col: 7, room: 'lair' }),
      applyGameCommand(state, { type: 'place-creature', row: 1, col: 7, creature: 'rat' }, { entityId: 'hold-20-rat-6' }),
    );
  }
  if (wave === 7) {
    results.push(
      applyGameCommand(state, { type: 'place-guard-zone', row: 0, col: 9 }),
      applyGameCommand(state, { type: 'place-creature', row: 0, col: 9, creature: 'rat' }, { entityId: 'hold-20-rat-7' }),
    );
  }
  if (wave === 8) {
    results.push(
      applyGameCommand(state, { type: 'dig', row: 1, col: 9 }),
      applyGameCommand(state, { type: 'place-trap', row: 1, col: 9, trap: 'spike-trap' }),
      applyGameCommand(state, { type: 'place-creature', row: 1, col: 9, creature: 'rat' }, { entityId: 'hold-20-rat-8' }),
    );
  }
  if (wave === 15) {
    results.push(
      ...applyIfAffordable(state, { type: 'dig', row: 1, col: 10 }),
      ...applyIfAffordable(state, { type: 'place-room', row: 1, col: 10, room: 'lair' }),
      ...applyIfAffordable(state, { type: 'place-guard-zone', row: 2, col: 10 }),
      ...applyIfAffordable(state, { type: 'place-trap', row: 3, col: 10, trap: 'spike-trap' }),
      ...applyIfAffordable(state, { type: 'place-trap', row: 5, col: 10, trap: 'spike-trap' }),
      ...applyIfAffordable(state, { type: 'place-trap', row: 7, col: 10, trap: 'spike-trap' }),
      ...applyIfAffordable(state, { type: 'place-creature', row: 1, col: 10, creature: 'rat' }, { entityId: 'hold-20-rat-15a' }),
      ...applyIfAffordable(state, { type: 'place-creature', row: 2, col: 10, creature: 'rat' }, { entityId: 'hold-20-rat-15b' }),
      ...applyIfAffordable(state, { type: 'place-creature', row: 3, col: 10, creature: 'rat' }, { entityId: 'hold-20-rat-15c' }),
    );
  }
  if (wave >= 16 && wave <= 19) {
    results.push(...applyHoldTwentyTrapRearms(state));
  }
  return results;
}

function applyIfAffordable(state: GameState, command: Parameters<typeof applyGameCommand>[1], options?: Parameters<typeof applyGameCommand>[2]): CommandResult[] {
  const result = applyGameCommand(state, command, options);
  return result.ok ? [result] : [];
}

function applyHoldTwentyTrapRearms(state: GameState): CommandResult[] {
  const results: CommandResult[] = [];
  for (const [row, col] of [[0, 2], [0, 4], [1, 9], [3, 10], [5, 10], [7, 10]] as const) {
    const trap = state.traps[row]?.[col];
    if (trap && trap.usesRemaining < 1 && state.resources.materials >= 1) {
      results.push(applyGameCommand(state, { type: 'rearm-trap', row, col }));
    }
  }
  return results;
}

export function applyKnownNuisanceNeglectedPaperworkSetup(state: GameState): CommandResult[] {
  return [
    applyGameCommand(state, { type: 'place-room', row: 0, col: 6, room: 'treasury' }),
    applyGameCommand(state, { type: 'place-guard-zone', row: 0, col: 2 }),
  ];
}

function digPostWaveSpur(state: GameState): CommandResult[] {
  return [
    applyGameCommand(state, { type: 'dig', row: 1, col: 6 }),
    applyGameCommand(state, { type: 'dig', row: 2, col: 6 }),
    applyGameCommand(state, { type: 'dig', row: 2, col: 7 }),
    applyGameCommand(state, { type: 'dig', row: 2, col: 8 }),
  ];
}
