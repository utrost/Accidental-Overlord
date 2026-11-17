import { updateSimulation } from './updateSimulation';
import { describe, expect, it } from 'vitest';
import { HEART, HERO_ENTRY, findPath } from '../gameLogic';
import { createGameStateForMission, playableMissionDefinitions, getMission } from './missions';
import { createNextWavePlan } from './wavePlanning';
import { applyGameCommand } from './commands';
import { createLessonGoalView, recordLessonEvents } from './lessonGoals';

describe('authored scenario layouts', () => {
  it('dispatches distinct layouts, keeps every route valid, and allocates fresh maps', () => {
    const signatures = new Set<string>();
    for (const mission of playableMissionDefinitions()) {
      const state = createGameStateForMission(mission.id)!;
      signatures.add(JSON.stringify(state.tiles));
      expect(findPath(state.tiles, HERO_ENTRY.row, HERO_ENTRY.col, HEART.row, HEART.col).length).toBeGreaterThan(0);
      const other = createGameStateForMission(mission.id)!;
      expect(other.tiles).toEqual(state.tiles);
      expect(other.tiles).not.toBe(state.tiles);
    }
    expect(signatures.size).toBe(7);
  });
});

describe('bounded Rumor pressure', () => {
  it('keeps teaching missions fixed even at extreme Rumor', () => {
    for (const mission of playableMissionDefinitions().filter(m => m.chapter === 1 && m.id !== 'known-nuisance')) {
      const state = createGameStateForMission(mission.id)!;
      state.wave = mission.winCondition.wavesRequired - 1;
      const quiet = createNextWavePlan(state, mission);
      state.resources.rumor = 10000;
      expect(createNextWavePlan(state, mission).heroKinds).toEqual(quiet.heroKinds);
    }
  });
  it.each(['known-nuisance', 'hold-20'])('adds at most one visible pressure visitor in %s', id => {
    const mission = getMission(id)!;
    const state = createGameStateForMission(id)!;
    state.wave = mission.winCondition.wavesRequired - 1;
    state.resources.rumor = 0;
    const quiet = createNextWavePlan(state, mission);
    state.resources.rumor = 40;
    const watched = createNextWavePlan(state, mission);
    expect(watched.heroKinds.length).toBe(quiet.heroKinds.length + 1);
    state.resources.rumor = 10000;
    expect(createNextWavePlan(state, mission).heroKinds.length).toBe(watched.heroKinds.length);
  });
});

describe('mission lesson evaluation', () => {
  it('counts successful commands only and requires trap use plus paid rearming', () => {
    const mission = getMission('suspicious-floor-technology')!;
    const state = createGameStateForMission(mission.id)!;
    expect(createLessonGoalView(state, mission).achieved).toBe(false);
    expect(applyGameCommand(state, { type: 'rearm-trap', row: 0, col: 2 }).ok).toBe(false);
    applyGameCommand(state, { type: 'place-trap', row: 0, col: 2, trap: 'spike-trap' });
    recordLessonEvents(state, [{ type: 'trap-triggered', heroId: 'fixture', trap: 'spike-trap', at: { row: 0, col: 2 }, damage: 4 }]);
    expect(createLessonGoalView(state, mission).achieved).toBe(false);
    state.traps[0][2]!.usesRemaining = 0;
    applyGameCommand(state, { type: 'rearm-trap', row: 0, col: 2 });
    expect(createLessonGoalView(state, mission)).toMatchObject({ achieved: true, requiredForCompletion: false });
  });
  it('distinguishes defended evidence from Box survival', () => {
    const mission = getMission('municipal-dungeon-rating')!;
    const state = createGameStateForMission(mission.id)!;
    applyGameCommand(state, { type: 'place-trap', row: 0, col: 2, trap: 'spike-trap' });
    state.phase = 'run-won'; state.stats.wavesSurvived = 4;
    expect(createLessonGoalView(state, mission).achieved).toBe(false);
    recordLessonEvents(state, [{ type: 'hero-defeated', heroId: 'inspector', heroKind: 'inspector', wasEscaping: true, cause: 'rat swarm' }]);
    expect(createLessonGoalView(state, mission).achieved).toBe(true);
    expect(createGameStateForMission(mission.id)!.lessonProgress).not.toEqual(state.lessonProgress);
  });
});

describe('actual defender loss results', () => {
  it('counts a Goblin loss once in the shared defender-loss result counter', () => {
    const state = createGameStateForMission('known-nuisance')!;
    state.phase = 'wave-active'; state.wave = 1;
    state.heroesScheduled = state.heroesSpawnedThisWave = 1;
    state.creatures.push({ id: 'goblin', kind: 'goblin', row: 0, col: 1, hp: 1, cooldown: 99 });
    state.heroes.push({ id: 'fighter', kind: 'fighter', row: 0, col: 0, hp: 7, progress: .8, objective: HEART });
    expect(updateSimulation(state, .01).filter(event => event.type === 'creature-lost')).toHaveLength(1);
    expect(state.stats.ratsLost).toBe(1);
    updateSimulation(state, 1);
    expect(state.stats.ratsLost).toBe(1);
  });
});
