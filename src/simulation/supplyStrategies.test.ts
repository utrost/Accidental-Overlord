import { expect, it } from 'vitest';
import { playtestRecipes } from './playtestRecipes';
import { runPlaytestRecipe } from './playtestReport';

it('both sides of each later-mission supply dilemma have a reproducible legal win', () => {
  const branches=playtestRecipes.filter(recipe=>recipe.supplyPlanId);
  expect(branches).toHaveLength(6);
  for(const recipe of branches) {
    const run=runPlaytestRecipe(recipe);
    expect(run.supplyChoice?.ok,recipe.id).toBe(true);
    expect(run.commands.every(command=>command.result.ok),recipe.id).toBe(true);
    expect(run.finalPhase,recipe.id).toBe('run-won');
  }
});
