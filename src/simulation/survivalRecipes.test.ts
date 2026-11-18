import { describe, expect, it } from 'vitest';
import { runSurvivalRecipe, runSurvivalSeedPack } from './survivalRecipes';

describe('legal Rumor Economy seed pack', () => {
  it('supports three distinct maintained approaches and an unprotected loss on every seed', () => {
    const runs = runSurvivalSeedPack();
    expect(runs).toHaveLength(12);
    for (const run of runs) {
      expect(run.finalPhase).toBe(run.approach === 'neglect' ? 'game-over' : 'run-won');
      if (run.approach !== 'neglect') {
        expect(run.raids).toHaveLength(12);
        expect(run.actions.filter((a) => 'upgrade' in a).map((a) => a.wave)).toEqual([3, 6, 9]);
        expect(run.raids.every((r) => r.party.length >= 1 && r.party.length <= 5)).toBe(true);
      }
      if (run.approach === 'supported-defenders') expect(run.healed.length).toBeGreaterThan(0);
    }
  });
  it.each(['supported-defenders', 'trap-investment', 'guard-investment'] as const)(
    'matches %s outcomes and events at 30, 60, 120 FPS and long frames',
    (approach) => {
      const baseline = runSurvivalRecipe('seed-13', approach, 1 / 60);
      for (const frame of [1 / 30, 1 / 120, 5]) expect(runSurvivalRecipe('seed-13', approach, frame)).toEqual(baseline);
    },
  );
  it('demonstrates a healer placement benefit on the same paid map and budget', () => {
    const near = runSurvivalRecipe('seed-0', 'supported-defenders', 1 / 60, false, 'near');
    const far = runSurvivalRecipe('seed-0', 'supported-defenders', 1 / 60, false, 'far');
    expect(near.finalPhase).toBe('run-won');
    expect(far.finalPhase).toBe('game-over');
    expect(near.healed.length).toBeGreaterThan(0);
    expect(far.healed).toEqual([]);
    const setup = (r: typeof near) =>
      r.actions
        .filter((a) => a.wave === 0 && 'command' in a)
        .map((a) =>
          'command' in a && a.command.type === 'place-creature' && a.command.creature === 'fungus'
            ? { ...a, command: { ...a.command, row: 0, col: 0 } }
            : a,
        );
    expect(setup(near)).toEqual(setup(far));
  });
  it('needs paid midpoint adaptations for different seeds and approaches', () => {
    expect(runSurvivalRecipe('quiet-cellar', 'supported-defenders', 1 / 30, false).finalPhase).toBe('game-over');
    expect(runSurvivalRecipe('turnips', 'trap-investment', 1 / 30, false).finalPhase).toBe('game-over');
    expect(runSurvivalRecipe('seed-13', 'guard-investment', 1 / 30, false).finalPhase).toBe('game-over');
  });
});
