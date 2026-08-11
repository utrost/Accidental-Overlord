import { describe, expect, it } from 'vitest';
import { balance } from '../content/balance';
import { applyDocumentedFirstWaveRecipe } from './firstWaveRecipe';
import { runPlaytestWave, runPlaytestWaves } from './playtestHarness';
import { applyPostWaveDefenseUpgrade } from './playtestRecipes';
import { createInitialGameState } from './state';

describe('playtest harness balance probes', () => {
  it('records an undefended live-run baseline as a bad-layout loss', () => {
    const state = createInitialGameState();

    const summary = runPlaytestWave(state);

    expect(summary.wave).toBe(1);
    expect(summary.heroKinds).toEqual(['fighter', 'fighter', 'fighter']);
    expect(summary.spawned).toBe(3);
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
    expect(summary.spawned).toBe(3);
    expect(summary.heartHp).toBe(balance.heartHp);
    expect(summary.defeated + summary.escaped).toBe(3);
    expect(summary.loot).toBeGreaterThanOrEqual(1);
  });

  it('exposes the current five-wave tuning envelope for a staged layout', () => {
    const state = createInitialGameState();
    const recipe = applyDocumentedFirstWaveRecipe(state);
    expect(recipe.ok).toBe(true);

    const waveOne = runPlaytestWave(state);
    expect(waveOne).toMatchObject({ wave: 1, phase: 'wave-complete', heartHp: balance.heartHp });

    const upgrade = applyPostWaveDefenseUpgrade(state);
    expect(upgrade.map(command => command.ok)).toEqual([true, true, true, true, true, true, true]);
    const laterSummaries = runPlaytestWaves(state, 4);
    const summaries = [waveOne, ...laterSummaries];

    expect(summaries.length).toBeGreaterThanOrEqual(2);
    expect(summaries.map(summary => summary.spawned)).toEqual(
      summaries.map(summary => summary.heroKinds.length),
    );
    expect(summaries.every(summary => summary.heartHp <= balance.heartHp)).toBe(true);
    expect(['wave-complete', 'game-over', 'run-won']).toContain(summaries.at(-1)?.phase);
  });
});
