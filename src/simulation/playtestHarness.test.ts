import { describe, expect, it } from 'vitest';
import { balance } from '../content/balance';
import { applyGameCommand } from './commands';
import { applyDocumentedFirstWaveRecipe } from './firstWaveRecipe';
import { createGameStateForMission, getMission } from './missions';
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

  it('uses Mission 2 wave plans and marks the short Treasury incident won after wave 4', () => {
    const mission = getMission('visible-wealth-was-a-mistake');
    const state = createGameStateForMission('visible-wealth-was-a-mistake');
    expect(mission).not.toBeNull();
    expect(state).not.toBeNull();
    if (!mission || !state) throw new Error('Mission 2 missing');

    applyGameCommand(state, { type: 'place-creature', row: 0, col: 6, creature: 'rat' });
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 7, creature: 'rat' });

    const summaries = runPlaytestWaves(state, 4, 160, mission);

    expect(summaries.map(summary => summary.heroKinds)).toEqual([
      ['fighter'],
      ['thief'],
      ['fighter', 'thief'],
      ['fighter', 'thief', 'thief'],
    ]);
    expect(summaries.at(-1)).toMatchObject({ wave: 4, phase: 'run-won', heartHp: balance.heartHp });
    expect(summaries.at(-1)?.eventTypes).toContain('run-won');
  });

  it('shows Mission 2 theft pressure when visible Treasury is left undefended', () => {
    const mission = getMission('visible-wealth-was-a-mistake');
    const state = createGameStateForMission('visible-wealth-was-a-mistake');
    expect(mission).not.toBeNull();
    expect(state).not.toBeNull();
    if (!mission || !state) throw new Error('Mission 2 missing');

    applyGameCommand(state, { type: 'place-room', row: 0, col: 6, room: 'treasury' });
    state.wave = 1;

    const summary = runPlaytestWave(state, 160, mission);

    expect(summary.wave).toBe(2);
    expect(summary.heroKinds).toEqual(['thief']);
    expect(summary.eventTypes).toContain('hero-escaped');
    expect(summary.escaped).toBe(1);
    expect(summary.loot).toBeLessThan(20);
    expect(summary.rumor).toBeGreaterThan(4);
  });
});
