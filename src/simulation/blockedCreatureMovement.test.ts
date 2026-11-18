import { describe, expect, it } from 'vitest';
import { HEART } from '../gameLogic';
import { createInitialGameState } from './state';
import { advanceRuntime, createRuntimeClock } from './runtime';
import { updateSimulation } from './updateSimulation';

function blockedReturn() {
  const state = createInitialGameState();
  state.creatures.push(
    { id: 'returning', kind: 'rat', row: 0, col: 1, hp: 8, cooldown: 0, home: { row: 0, col: 3, radius: 3, capacity: 1 } },
    { id: 'blocker', kind: 'rat', row: 0, col: 2, hp: 8, cooldown: 0 },
  );
  return state;
}

describe('blocked defender movement', () => {
  it('does not charge a movement cooldown when another defender blocks the home route', () => {
    const state = blockedReturn();
    expect(updateSimulation(state, 1 / 60).some(event => event.type === 'creature-moved')).toBe(false);
    expect(state.creatures[0]).toMatchObject({ row: 0, col: 1, cooldown: 0 });
  });

  it('stays ready to attack after different lengths of blocked preparation', () => {
    const outcomes = [3, 3.07, 3.3].map(wait => {
      const state = blockedReturn();
      advanceRuntime(state, createRuntimeClock(), wait);
      state.phase = 'wave-active'; state.wave = 1; state.heroesScheduled = state.heroesSpawnedThisWave = 1;
      state.heroes.push({ id: 'fighter', kind: 'fighter', row: 0, col: 0, hp: 7, progress: 0, objective: HEART });
      updateSimulation(state, 1 / 60);
      return { hp: state.heroes[0].hp, cooldown: state.creatures[0].cooldown };
    });
    expect(outcomes).toEqual(outcomes.map(() => ({ hp: 4, cooldown: .7 })));
  });

  it('does not charge a movement cooldown for an obstructed pursuit', () => {
    const state = blockedReturn();
    state.phase = 'wave-active'; state.wave = 1; state.heroesScheduled = state.heroesSpawnedThisWave = 1;
    state.heroes.push({ id: 'fighter', kind: 'fighter', row: 0, col: 4, hp: 7, progress: 0, objective: HEART });
    updateSimulation(state, 1 / 60);
    expect(state.creatures[0]).toMatchObject({ col: 1, cooldown: 0 });
  });
});
