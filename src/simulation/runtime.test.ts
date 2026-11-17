import { describe, expect, it } from 'vitest';
import { HEART } from '../gameLogic';
import { createInitialGameState } from './state';
import { balance } from '../content/balance';
import { getMission, createGameStateForMission } from './missions';
import { applyKnownNuisanceSuccessSetup } from './playtestRecipes';
import { advanceRuntime, createRuntimeClock, startRuntimeWave, runtimeOptionsForMission } from './runtime';
import type { SimEvent } from './events';

function replay(frameSeconds: number) {
  const mission = getMission('known-nuisance')!;
  const state = createGameStateForMission(mission.id)!;
  expect(applyKnownNuisanceSuccessSetup(state).every(result => result.ok)).toBe(true);
  const clock = createRuntimeClock();
  const plan = startRuntimeWave(state, clock, mission)!;
  const events: SimEvent[] = [];
  for (let elapsed = 0; state.phase === 'wave-active' && elapsed < 90; elapsed += frameSeconds) {
    events.push(...advanceRuntime(state, clock, frameSeconds, runtimeOptionsForMission(mission)));
  }
  expect(state.phase).toBe('wave-complete');
  expect(state.heroesSpawnedThisWave).toBe(plan.heroesToSpawn);
  return { state, events };
}

describe('shared fixed-step runtime', () => {
  it('replays the same wave identically at 30, 60, 120 FPS and coarse report frames', () => {
    const expected = replay(1 / 60);
    for (const frameSeconds of [1 / 30, 1 / 120, 0.35]) {
      expect(replay(frameSeconds)).toEqual(expected);
    }
  });

  it('spawns the first visitor immediately and the next at the configured interval', () => {
    const mission = getMission('known-nuisance')!;
    const state = createGameStateForMission(mission.id)!;
    const clock = createRuntimeClock();
    startRuntimeWave(state, clock, mission);
    expect(state.heroesSpawnedThisWave).toBe(1);
    advanceRuntime(state, clock, balance.wave.spawnIntervalMs / 1000 - 1 / 60);
    expect(state.heroesSpawnedThisWave).toBe(1);
    advanceRuntime(state, clock, 1 / 60);
    expect(state.heroesSpawnedThisWave).toBe(2);
  });

  it('retains long-frame time until the backlog has been simulated', () => {
    const mission = getMission('known-nuisance')!;
    const create = () => {
      const state = createGameStateForMission(mission.id)!;
      const clock = createRuntimeClock();
      startRuntimeWave(state, clock, mission);
      return { state, clock };
    };
    const longFrame = create();
    const normalFrames = create();
    advanceRuntime(longFrame.state, longFrame.clock, 6);
    while (longFrame.clock.accumulator >= 1 / 60 - 1e-10) {
      advanceRuntime(longFrame.state, longFrame.clock, 0);
    }
    for (let tick = 0; tick < 360; tick += 1) advanceRuntime(normalFrames.state, normalFrames.clock, 1 / 60);
    expect(longFrame.state).toEqual(normalFrames.state);
  });

  it.each(['visible-wealth-was-a-mistake', 'known-nuisance', 'root-cellar-allegedly', 'hold-20'])('ends %s at its own target, without terminal arrivals', id => {
    const mission = getMission(id)!;
    const state = createGameStateForMission(id)!;
    state.phase = 'wave-active';
    state.wave = mission.winCondition.wavesRequired;
    state.rooms[0][3] = 'lair';
    state.rooms[0][4] = 'lair';
    const events = advanceRuntime(state, createRuntimeClock(), 1 / 60, runtimeOptionsForMission(mission));
    expect(state.phase).toBe('run-won');
    expect(events.filter(event => event.type === 'run-won')).toHaveLength(1);
    expect(events.some(event => event.type === 'creature-attracted')).toBe(false);
    expect(advanceRuntime(state, createRuntimeClock(), 1)).toEqual([]);
  });

  it('allows post-wave attraction beyond the prologue boundary in Hold 20', () => {
    const mission = getMission('hold-20')!;
    const state = createGameStateForMission(mission.id)!;
    state.phase = 'wave-active';
    state.wave = 7;
    state.rooms[0][3] = 'lair';
    state.rooms[0][4] = 'lair';
    const events = advanceRuntime(state, createRuntimeClock(), 1 / 60, runtimeOptionsForMission(mission));
    expect(state.phase).toBe('wave-complete');
    expect(events.some(event => event.type === 'creature-attracted')).toBe(true);
  });
  it('emits one terminal transition when several heroes can smash the last Box HP', () => {
    const state = createInitialGameState();
    state.phase = 'wave-active';
    state.wave = 1;
    state.heartHp = 1;
    state.heroesScheduled = 2;
    state.heroesSpawnedThisWave = 2;
    state.heroes = ['first', 'second'].map(id => ({ id, kind: 'fighter', ...HEART, hp: 20, progress: 0.8, objective: HEART }));
    const clock = createRuntimeClock();
    const events = advanceRuntime(state, clock, 1 / 30);
    expect(events.filter(event => event.type === 'game-over')).toHaveLength(1);
    expect(events.filter(event => event.type === 'heart-damaged')).toHaveLength(1);
    expect(state.heartHp).toBe(0);
    expect(advanceRuntime(state, clock, 6)).toEqual([]);
  });

});
