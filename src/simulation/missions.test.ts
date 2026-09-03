import { describe, expect, it } from 'vitest';
import { balance } from '../content/balance';
import { assertJsonCompatibleContent } from '../content/schema';
import { chapterMissionDefinitions, createMissionWavePlan, createGameStateForMission, getMission, missionDefinitions, missionIds, playableMissionDefinitions, resolveMissionUnlockedActions, rootCellarAllegedlyMission } from './missions';
import { createInitialGameState } from './state';
import { createTutorialWavePlan } from './tutorialWavePlan';

describe('mission registry', () => {
  it('unlocks prologue actions one lesson at a time instead of exposing late-game buttons immediately', () => {
    const mission = getMission('root-cellar-allegedly');
    expect(mission).not.toBeNull();
    if (!mission) throw new Error('mission missing');

    expect(resolveMissionUnlockedActions(mission, 0)).toEqual(['dig', 'place-creature', 'start-wave']);
    expect(resolveMissionUnlockedActions(mission, 2)).toContain('place-treasury');
    expect(resolveMissionUnlockedActions(mission, 2)).not.toContain('place-lair');
    expect(resolveMissionUnlockedActions(mission, 4)).toEqual(expect.arrayContaining(['place-treasury', 'place-lair', 'place-trap', 'rearm-trap']));
    expect(resolveMissionUnlockedActions(mission, 5)).toEqual(expect.arrayContaining(['place-door', 'seal']));
  });

  it('registers Root Cellar, Allegedly as the first playable mission contract', () => {
    const mission = getMission('root-cellar-allegedly');

    expect(mission).toMatchObject({
      id: 'root-cellar-allegedly',
      title: 'Root Cellar, Allegedly',
      chapter: 1,
      status: 'playable',
      targetDurationMinutes: { min: 5, max: 8 },
      startingLayout: 'current-prologue-root-cellar',
      startingResources: balance.initialResources,
      initialUnlockedActions: ['dig', 'place-creature', 'start-wave'],
      wavePlan: { kind: 'tutorial-prologue', waves: [1, 2, 3, 4, 5, 6, 7] },
      winCondition: { kind: 'survive-planned-waves', wavesRequired: 7 },
      lossCondition: { kind: 'turnip-box-destroyed' },
      copyKeys: {
        intro: 'mission.root-cellar-allegedly.intro',
        success: 'mission.root-cellar-allegedly.success',
        failure: 'mission.root-cellar-allegedly.failure.turnip-box',
      },
    });
  });

  it('lists Chapter 1 missions in product-vision order with only the prologue playable', () => {
    expect(missionIds()).toEqual([
      'root-cellar-allegedly',
      'visible-wealth-was-a-mistake',
      'suspicious-floor-technology',
      'municipal-dungeon-rating',
      'door-with-aspirations',
      'known-nuisance',
    ]);

    const chapterOne = chapterMissionDefinitions(1);
    expect(chapterOne.map(mission => mission.title)).toEqual([
      'Root Cellar, Allegedly',
      'Visible Wealth Was A Mistake',
      'Suspicious Floor Technology',
      'Municipal Dungeon Rating',
      'Door With Aspirations',
      'Known Nuisance',
    ]);
    expect(playableMissionDefinitions().map(mission => mission.id)).toEqual(['root-cellar-allegedly']);
    expect(chapterOne.slice(1).every(mission => mission.status === 'locked')).toBe(true);
  });

  it('keeps mission registry lookup deterministic and JSON-compatible', () => {
    expect(missionIds()[0]).toBe('root-cellar-allegedly');
    expect(missionIds()).toHaveLength(6);
    expect(rootCellarAllegedlyMission.summary).toContain('Jan Janssen');
    expect(getMission('missing-mission')).toBeNull();
    expect(() => assertJsonCompatibleContent(missionDefinitions)).not.toThrow();
  });

  it('adapts Mission 1 waves to the existing seven-lesson tutorial plan without changing hero kinds', () => {
    const mission = getMission('root-cellar-allegedly');
    expect(mission).not.toBeNull();

    for (const wave of [1, 2, 3, 4, 5, 6, 7]) {
      expect(createMissionWavePlan(mission!, wave)).toEqual(createTutorialWavePlan(wave));
    }
    expect(createMissionWavePlan(mission!, 8)).toBeNull();
  });

  it('creates Mission 1 initial state from the current prologue baseline', () => {
    const missionState = createGameStateForMission('root-cellar-allegedly');
    const currentBaseline = createInitialGameState();

    expect(missionState).not.toBeNull();
    expect(missionState).toMatchObject({
      phase: 'preparing',
      wave: 0,
      resources: balance.initialResources,
      heartHp: currentBaseline.heartHp,
      heroesScheduled: 0,
      heroesSpawnedThisWave: 0,
      heroes: [],
      creatures: [],
    });
    expect(missionState?.tiles).toEqual(currentBaseline.tiles);
    expect(missionState?.rooms).toEqual(currentBaseline.rooms);
    expect(missionState?.traps).toEqual(currentBaseline.traps);
    expect(missionState?.doors).toEqual(currentBaseline.doors);
    expect(missionState?.guardZones).toEqual(currentBaseline.guardZones);
    expect(missionState?.resources).not.toBe(rootCellarAllegedlyMission.startingResources);
    expect(createGameStateForMission('visible-wealth-was-a-mistake')).toBeNull();
    expect(createGameStateForMission('missing-mission')).toBeNull();
  });
});
