import { describe, expect, it } from 'vitest';
import { balance } from '../content/balance';
import { visibleWealthWasAMistakeMission } from '../simulation/missions';
import { createInitialGameState } from '../simulation/state';
import { createSceneRunStateForMission } from './sceneState';

describe('Phaser scene mission state adapter', () => {
  it('hydrates the visual run fields from Mission 1 without changing the current prologue baseline', () => {
    const sceneState = createSceneRunStateForMission('root-cellar-allegedly');
    const baseline = createInitialGameState();

    expect(sceneState).not.toBeNull();
    expect(sceneState).toMatchObject({
      missionId: 'root-cellar-allegedly',
      tiles: baseline.tiles,
      rooms: baseline.rooms,
      traps: baseline.traps,
      doors: baseline.doors,
      guardZones: baseline.guardZones,
      resources: balance.initialResources,
      stats: baseline.stats,
      phase: 'preparing',
      wave: 0,
      heroesScheduled: 0,
      heroesSpawnedThisWave: 0,
      heartHp: baseline.heartHp,
      nextCreatureId: 1,
      nextHeroId: 1,
      message: 'Dig a path, place rats, then press SPACE.',
    });
    expect(sceneState?.heroes).toEqual([]);
    expect(sceneState?.creatures).toEqual([]);
    expect(sceneState?.resources).not.toBe(baseline.resources);
  });

  it('fails closed for unknown mission ids so Phaser can keep an explicit fallback', () => {
    expect(createSceneRunStateForMission('missing-mission')).toBeNull();
  });

  it('hydrates a Mission 2 first-step banner about Treasury bait', () => {
    expect(createSceneRunStateForMission(visibleWealthWasAMistakeMission.id)).toMatchObject({
      missionId: 'visible-wealth-was-a-mistake',
      resources: { loot: 20, materials: 4, rumor: 4 },
      message: 'Mission 2: build a reachable Treasury, guard the shiny mistake, then start wave 1.',
    });
  });
});
