import { effectiveFungusBudget, effectiveGooseBudget } from '../simulation/effectiveRules';
import type { CreatureState, GameState } from '../simulation/state';

export function supportBudgetLabel(state: GameState, creature: CreatureState, compact = false): string {
  const goose = creature.kind === 'goose', budget = goose ? effectiveGooseBudget(state) : effectiveFungusBudget(state);
  const preparing = state.phase === 'preparing' || state.phase === 'wave-complete';
  if (compact) return preparing ? `NEXT ${budget} ${goose ? 'HONK' : 'MEND'}` : `${creature.supportRemaining ?? 0}/${budget} ${goose ? 'HONK' : 'MEND'}`;
  return preparing ? `Next raid: ${budget} ${goose ? 'honks' : 'healing HP'}` : `${creature.supportRemaining ?? 0}/${budget} ${goose ? 'honks left' : 'healing left this raid'}`;
}
