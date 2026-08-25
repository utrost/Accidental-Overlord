import { describe, expect, it } from 'vitest';
import { balance } from '../content/balance';
import { applyDocumentedFirstWaveRecipe } from './firstWaveRecipe';
import { runPlaytestWave, runPlaytestWaves } from './playtestHarness';
import { createInitialGameState } from './state';

describe('playtest harness tutorial probes', () => {
  it('records an undefended prologue opener as a bad-layout loss', () => {
    const state = createInitialGameState();

    const summary = runPlaytestWave(state);

    expect(summary.wave).toBe(1);
    expect(summary.heroKinds).toEqual(['fighter']);
    expect(summary.spawned).toBe(1);
    expect(summary.phase).toBe('game-over');
    expect(summary.heartHp).toBeLessThanOrEqual(0);
    expect(summary.eventTypes).toContain('heart-damaged');
  });

  it('keeps the documented first-wave recipe as a surviving baseline', () => {
    const state = createInitialGameState();
    const recipe = applyDocumentedFirstWaveRecipe(state);

    expect(recipe.ok).toBe(true);
    const summary = runPlaytestWave(state);

    expect(summary.wave).toBe(1);
    expect(summary.phase).toBe('wave-complete');
    expect(summary.spawned).toBe(1);
    expect(summary.heartHp).toBe(balance.heartHp);
    expect(summary.defeated + summary.escaped).toBe(1);
    expect(summary.loot).toBeGreaterThanOrEqual(1);
  });

  it('uses the seven-step tutorial wave plan before handing back to freeform pressure', () => {
    const state = createInitialGameState();
    expect(applyDocumentedFirstWaveRecipe(state).ok).toBe(true);

    const summaries = runPlaytestWaves(state, 7);

    expect(summaries.map(summary => summary.wave)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(summaries.map(summary => summary.heroKinds)).toEqual([
      ['fighter'],
      ['fighter'],
      ['thief'],
      ['fighter', 'fighter'],
      ['scout'],
      ['fighter'],
      ['inspector'],
    ]);
    expect(summaries.at(-1)).toMatchObject({ wave: 7, phase: 'run-won', heartHp: balance.heartHp });
    expect(summaries.at(-1)?.eventTypes).toContain('run-won');
  });
});
