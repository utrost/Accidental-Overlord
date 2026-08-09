import { applyGameCommand, type CommandResult } from './commands';
import type { GameState } from './state';

export type FirstWaveRecipeResult = {
  ok: boolean;
  steps: CommandResult[];
};

export function applyDocumentedFirstWaveRecipe(state: GameState): FirstWaveRecipeResult {
  const steps: CommandResult[] = [
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 4, creature: 'rat' }, { entityId: 'recipe-rat-1' }),
    applyGameCommand(state, { type: 'dig', row: 1, col: 4 }),
    applyGameCommand(state, { type: 'dig', row: 1, col: 5 }),
    applyGameCommand(state, { type: 'place-guard-zone', row: 1, col: 4 }),
    applyGameCommand(state, { type: 'place-creature', row: 1, col: 5, creature: 'rat' }, { entityId: 'recipe-rat-2' }),
  ];

  return { ok: steps.every(step => step.ok), steps };
}
