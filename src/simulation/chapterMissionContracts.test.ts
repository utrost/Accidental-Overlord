import { describe, expect, it } from 'vitest';
import { calculateRoomWaveRumor, HEART, HERO_ENTRY, findPath } from '../gameLogic';
import { createGameStateForMission, playableMissionDefinitions } from './missions';
import { createNextWavePlan } from './wavePlanning';
import { advanceRuntime, createRuntimeClock, runtimeOptionsForMission, startRuntimeWave } from './runtime';
import { createLessonGoalView } from './lessonGoals';
import { createWavePreviewView } from '../ui/wavePreviewView';

describe('playable mission behavior contracts', () => {
  it.each(playableMissionDefinitions())('$id allocates independent playable state and exposes its actual completion target', mission => {
    const first = createGameStateForMission(mission.id)!;
    const second = createGameStateForMission(mission.id)!;
    expect(first.resources).toEqual(mission.startingResources);
    expect(first.resources).not.toBe(second.resources);
    expect(first.lessonProgress).not.toBe(second.lessonProgress);
    expect(findPath(first.tiles, HERO_ENTRY.row, HERO_ENTRY.col, HEART.row, HEART.col).length).toBeGreaterThan(0);
    expect(createLessonGoalView(first, mission).requiredForCompletion).toBe(mission.id === 'root-cellar-allegedly' || mission.chapter === 'challenge');
    first.phase = 'wave-active'; first.wave = mission.winCondition.wavesRequired;
    first.heroesScheduled = 0; first.heroesSpawnedThisWave = 0;
    const events = advanceRuntime(first, createRuntimeClock(), 1 / 60, runtimeOptionsForMission(mission));
    expect(first.phase).toBe('run-won');
    expect(events.filter(event => event.type === 'run-won')).toHaveLength(1);
    expect(advanceRuntime(first, createRuntimeClock(), 1, runtimeOptionsForMission(mission))).toEqual([]);
  });

  it.each(playableMissionDefinitions())('$id previews the same party the scheduler actually spawns at every wave and pressure boundary', mission => {
    for (let wave = 1; wave <= mission.winCondition.wavesRequired; wave++) {
      for (const rumor of [0, 39, 40, 79, 80, 10000]) {
        const state = createGameStateForMission(mission.id)!;
        state.wave = wave - 1; state.resources.rumor = rumor;
        // Explicit reachable-evidence fixture also exercises upcoming room pressure.
        state.rooms[0][2] = 'treasury';
        const roomRumor = calculateRoomWaveRumor(state.rooms);
        const plan = createNextWavePlan(state, mission);
        expect(createWavePreviewView(state, mission).summary).toContain(`${plan.heroesToSpawn} `);
        const clock = createRuntimeClock();
        expect(startRuntimeWave(state, clock, mission)?.heroKinds).toEqual(plan.heroKinds);
        expect(state.resources.rumor).toBe(rumor + roomRumor);
        expect(state.heroes[0].kind).toBe(plan.heroKinds[0]);
        for (let index = 1; index < plan.heroKinds.length; index++) {
          advanceRuntime(state, clock, .65, runtimeOptionsForMission(mission));
          expect(state.heroes.find(hero => hero.id === `hero-${index + 1}`)?.kind).toBe(plan.heroKinds[index]);
        }
        expect(state.heroesSpawnedThisWave).toBe(plan.heroesToSpawn);
      }
    }
  });
});
