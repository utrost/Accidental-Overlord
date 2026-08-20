import { describe, expect, it } from 'vitest';
import { balance } from '../content/balance';
import { applyDocumentedFirstWaveRecipe } from './firstWaveRecipe';
import { runPlaytestWave, runPlaytestWaves } from './playtestHarness';
import {
  applyFourthPostWaveDefenseUpgrade,
  applyPostWaveDefenseUpgrade,
  applySecondPostWaveDefenseUpgrade,
  applyThirdPostWaveDefenseUpgrade,
} from './playtestRecipes';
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
    expect(upgrade.map(command => command.ok)).toEqual([true, true, true, true, true, true, true, true, true]);
    const laterSummaries = runPlaytestWaves(state, 4);
    const summaries = [waveOne, ...laterSummaries];

    expect(summaries.length).toBeGreaterThanOrEqual(2);
    expect(summaries[1]).toMatchObject({ wave: 2, phase: 'wave-complete' });
    expect(summaries[1].heartHp).toBeGreaterThan(0);
    expect(summaries.map(summary => summary.spawned)).toEqual(
      summaries.map(summary => summary.heroKinds.length),
    );
    expect(summaries.every(summary => summary.heartHp <= balance.heartHp)).toBe(true);
    expect(['wave-complete', 'game-over', 'run-won']).toContain(summaries.at(-1)?.phase);
  });

  it('moves the staged defense-depth recipe through wave 3 with the Turnip Box intact', () => {
    const state = createInitialGameState();
    const recipe = applyDocumentedFirstWaveRecipe(state);
    expect(recipe.ok).toBe(true);

    const waveOne = runPlaytestWave(state);
    expect(waveOne.phase).toBe('wave-complete');
    const upgrade = applyPostWaveDefenseUpgrade(state);
    expect(upgrade.every(result => result.ok)).toBe(true);

    const [waveTwo] = runPlaytestWaves(state, 1);

    expect(waveTwo).toMatchObject({ wave: 2, phase: 'wave-complete' });
    expect(waveTwo.heartHp).toBeGreaterThan(0);
    const secondUpgrade = applySecondPostWaveDefenseUpgrade(state);
    expect(secondUpgrade.every(result => result.ok)).toBe(true);
    const [waveThree] = runPlaytestWaves(state, 1);

    expect(waveThree).toMatchObject({ wave: 3, phase: 'wave-complete', heartHp: balance.heartHp });
    expect(waveThree.heroKinds).toEqual(['fighter', 'fighter', 'fighter', 'fighter', 'scout']);
    expect(waveThree.eventTypes).toContain('trap-disarmed');
    expect(waveThree.defeated + waveThree.escaped).toBe(5);
  });

  it('moves the staged third-upgrade recipe through wave 4 with route-depth rats', () => {
    const state = createInitialGameState();
    expect(applyDocumentedFirstWaveRecipe(state).ok).toBe(true);

    const waveOne = runPlaytestWave(state);
    expect(waveOne.phase).toBe('wave-complete');
    expect(applyPostWaveDefenseUpgrade(state).every(result => result.ok)).toBe(true);

    const waveTwo = runPlaytestWave(state);
    expect(waveTwo.phase).toBe('wave-complete');
    expect(applySecondPostWaveDefenseUpgrade(state).every(result => result.ok)).toBe(true);

    const waveThree = runPlaytestWave(state);
    expect(waveThree).toMatchObject({ wave: 3, phase: 'wave-complete', heartHp: balance.heartHp });
    const thirdUpgrade = applyThirdPostWaveDefenseUpgrade(state);
    expect(thirdUpgrade.every(result => result.ok)).toBe(true);
    const waveFour = runPlaytestWave(state);

    expect(waveFour).toMatchObject({ wave: 4, phase: 'wave-complete', heartHp: balance.heartHp });
    expect(waveFour.heroKinds).toEqual(['fighter', 'fighter', 'fighter', 'fighter', 'fighter', 'scout', 'inspector']);
    expect(waveFour.defeated + waveFour.escaped).toBe(7);
    expect(waveFour.ratsLost).toBeGreaterThan(waveThree.ratsLost);
  });

  it('moves the staged fourth-upgrade recipe through wave 5 and wins the run', () => {
    const state = createInitialGameState();
    expect(applyDocumentedFirstWaveRecipe(state).ok).toBe(true);

    const waveOne = runPlaytestWave(state);
    expect(waveOne.phase).toBe('wave-complete');
    expect(applyPostWaveDefenseUpgrade(state).every(result => result.ok)).toBe(true);

    const waveTwo = runPlaytestWave(state);
    expect(waveTwo.phase).toBe('wave-complete');
    expect(applySecondPostWaveDefenseUpgrade(state).every(result => result.ok)).toBe(true);

    const waveThree = runPlaytestWave(state);
    expect(waveThree.phase).toBe('wave-complete');
    expect(applyThirdPostWaveDefenseUpgrade(state).every(result => result.ok)).toBe(true);

    const waveFour = runPlaytestWave(state);
    expect(waveFour).toMatchObject({ wave: 4, phase: 'wave-complete', heartHp: balance.heartHp });
    const fourthUpgrade = applyFourthPostWaveDefenseUpgrade(state);
    expect(fourthUpgrade.every(result => result.ok)).toBe(true);
    const waveFive = runPlaytestWave(state);

    expect(waveFive).toMatchObject({ wave: 5, phase: 'run-won', heartHp: balance.heartHp });
    expect(waveFive.heroKinds).toEqual([
      'fighter',
      'fighter',
      'fighter',
      'fighter',
      'fighter',
      'fighter',
      'scout',
      'scout',
      'inspector',
    ]);
    expect(waveFive.defeated + waveFive.escaped).toBe(9);
    expect(waveFive.eventTypes).toContain('run-won');
    expect(waveFive.eventTypes).toContain('trap-triggered');
  });
});
