import { applyGameCommand, type CommandResult } from './commands';
import { applyDocumentedFirstWaveRecipe } from './firstWaveRecipe';
import type { GameState } from './state';

export type PlaytestRecipeId = 'undefended' | 'first-wave-recipe' | 'staged-defense';

export type PlaytestRecipe = {
  id: PlaytestRecipeId;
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
    purpose: 'Solo-tuning baseline: player-guide wave 1, then one small post-wave Lair/Treasury/trap upgrade.',
    setup: state => applyDocumentedFirstWaveRecipe(state).steps,
    afterWave: (state, wave) => (wave === 1 ? applyPostWaveDefenseUpgrade(state) : []),
  },
];

export function applyPostWaveDefenseUpgrade(state: GameState): CommandResult[] {
  return [
    applyGameCommand(state, { type: 'dig', row: 1, col: 6 }),
    applyGameCommand(state, { type: 'dig', row: 2, col: 6 }),
    applyGameCommand(state, { type: 'dig', row: 2, col: 7 }),
    applyGameCommand(state, { type: 'dig', row: 2, col: 8 }),
    applyGameCommand(state, { type: 'place-room', row: 2, col: 6, room: 'lair' }),
    applyGameCommand(state, { type: 'place-room', row: 2, col: 7, room: 'treasury' }),
    applyGameCommand(state, { type: 'place-trap', row: 1, col: 6, trap: 'spike-trap' }),
  ];
}
