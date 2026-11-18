import { describe, expect, it } from 'vitest';
import { balance } from '../content/balance';
import { rootCellarAllegedlyMission, suspiciousFloorTechnologyMission, visibleWealthWasAMistakeMission } from '../simulation/missions';
import { createInitialGameState } from '../simulation/state';
import { createSceneRunStateForMission } from './sceneState';

describe('Phaser scene mission state adapter', () => {
  it('allocates the visual run fields from Mission 1 without changing the current prologue baseline', () => {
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
      message: 'Mission 1: station a Rat, then confirm WAVE twice.',
    });
    expect(sceneState?.heroes).toEqual([]);
    expect(sceneState?.creatures).toEqual([]);
    expect(sceneState?.resources).not.toBe(baseline.resources);
  });

  it('keeps Mission 1 identity visible in the first active banner after the selector', () => {
    expect(createSceneRunStateForMission(rootCellarAllegedlyMission.id)).toMatchObject({
      missionId: 'root-cellar-allegedly',
      message: 'Mission 1: station a Rat, then confirm WAVE twice.',
    });
  });

  it('fails closed for unknown mission ids so Phaser can keep an explicit fallback', () => {
    expect(createSceneRunStateForMission('missing-mission')).toBeNull();
  });

  it('allocates a Mission 2 first-step banner about Treasury bait', () => {
    expect(createSceneRunStateForMission(visibleWealthWasAMistakeMission.id)).toMatchObject({
      missionId: 'visible-wealth-was-a-mistake',
      resources: { loot: 20, materials: 4, rumor: 4 },
      message: 'Mission 2: build Treasury and guard the valuables.',
    });
  });

  it('allocates a Mission 3 first-step banner about traps and Scouts', () => {
    expect(createSceneRunStateForMission(suspiciousFloorTechnologyMission.id)).toMatchObject({
      missionId: 'suspicious-floor-technology',
      resources: { loot: 18, materials: 7, rumor: 6 },
      message: 'Mission 3: trap the route; rearm after it fires.',
    });
  });
});
