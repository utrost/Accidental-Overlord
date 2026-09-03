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
  | 'visible-wealth-guarded';

export type PlaytestRecipe = {
  id: PlaytestRecipeId;
  missionId?: string;
  label: string;
  purpose: string;
  setup: (state: GameState) => CommandResult[];
  afterWave?: (state: GameState, wave: number) => CommandResult[];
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

function digPostWaveSpur(state: GameState): CommandResult[] {
  return [
    applyGameCommand(state, { type: 'dig', row: 1, col: 6 }),
    applyGameCommand(state, { type: 'dig', row: 2, col: 6 }),
    applyGameCommand(state, { type: 'dig', row: 2, col: 7 }),
    applyGameCommand(state, { type: 'dig', row: 2, col: 8 }),
  ];
}
