import { describe, expect, it } from 'vitest';
import { balance } from '../content/balance';
import { assertJsonCompatibleContent } from '../content/schema';
import { chapterMissionDefinitions, createMissionWavePlan, createGameStateForMission, doorWithAspirationsMission, getMission, holdTwentyUnfortunatelyMission, knownNuisanceMission, missionDefinitions, missionIds, municipalDungeonRatingMission, playableMissionDefinitions, resolveMissionUnlockedActions, rootCellarAllegedlyMission, suspiciousFloorTechnologyMission, visibleWealthWasAMistakeMission } from './missions';
import { holdTwentyWaveNumbers } from './holdTwentyChallenge';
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

  it('lists Chapter 1 missions in product-vision order with all six incidents playable', () => {
    expect(missionIds()).toEqual([
      'root-cellar-allegedly',
      'visible-wealth-was-a-mistake',
      'suspicious-floor-technology',
      'municipal-dungeon-rating',
      'door-with-aspirations',
      'known-nuisance',
      'hold-20',
      'special-delivery',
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
    expect(playableMissionDefinitions().map(mission => mission.id)).toEqual(['root-cellar-allegedly', 'visible-wealth-was-a-mistake', 'suspicious-floor-technology', 'municipal-dungeon-rating', 'door-with-aspirations', 'known-nuisance', 'hold-20', 'special-delivery']);
    expect(chapterOne.every(mission => mission.status === 'playable')).toBe(true);
  });

  it('defines Mission 2 as a short Treasury and Thief lesson', () => {
    const mission = getMission('visible-wealth-was-a-mistake');

    expect(mission).toMatchObject({
      id: 'visible-wealth-was-a-mistake',
      title: 'Visible Wealth Was A Mistake',
      chapter: 1,
      status: 'playable',
      targetDurationMinutes: { min: 10, max: 14 },
      startingLayout: 'treasury-temptation-cellar',
      startingResources: { loot: 20, materials: 4, rumor: 4 },
      initialUnlockedActions: ['dig', 'place-creature', 'place-treasury', 'start-wave'],
      wavePlan: { kind: 'visible-wealth', waves: [1, 2, 3, 4] },
      winCondition: { kind: 'survive-planned-waves', wavesRequired: 4 },
      copyKeys: {
        intro: 'mission.visible-wealth-was-a-mistake.intro',
        success: 'mission.visible-wealth-was-a-mistake.success',
        failure: 'mission.visible-wealth-was-a-mistake.failure.turnip-box',
      },
    });
  });

  it('adapts Mission 2 waves to a compact fighter-to-thief teaching plan', () => {
    const mission = getMission('visible-wealth-was-a-mistake');
    expect(mission).not.toBeNull();

    expect(createMissionWavePlan(mission!, 1)).toMatchObject({ wave: 1, heroKinds: ['fighter'] });
    expect(createMissionWavePlan(mission!, 2)).toMatchObject({ wave: 2, heroKinds: ['thief'] });
    expect(createMissionWavePlan(mission!, 3)).toMatchObject({ wave: 3, heroKinds: ['fighter', 'thief'] });
    expect(createMissionWavePlan(mission!, 4)).toMatchObject({ wave: 4, heroKinds: ['fighter', 'thief', 'thief'] });
    expect(createMissionWavePlan(mission!, 5)).toBeNull();
  });

  it('defines Mission 3 as a short Trap and Scout lesson', () => {
    const mission = getMission('suspicious-floor-technology');

    expect(mission).toMatchObject({
      id: 'suspicious-floor-technology',
      title: 'Suspicious Floor Technology',
      chapter: 1,
      status: 'playable',
      targetDurationMinutes: { min: 10, max: 16 },
      startingLayout: 'trap-workshop-cellar',
      startingResources: { loot: 18, materials: 7, rumor: 6 },
      initialUnlockedActions: ['dig', 'place-creature', 'place-trap', 'rearm-trap', 'start-wave'],
      wavePlan: { kind: 'suspicious-floor', waves: [1, 2, 3, 4] },
      winCondition: { kind: 'survive-planned-waves', wavesRequired: 4 },
      copyKeys: {
        intro: 'mission.suspicious-floor-technology.intro',
        success: 'mission.suspicious-floor-technology.success',
        failure: 'mission.suspicious-floor-technology.failure.turnip-box',
      },
    });
    expect(suspiciousFloorTechnologyMission.summary).toContain('Spike Traps');
  });

  it('adapts Mission 3 waves to trap first and Scout counterplay second', () => {
    const mission = getMission('suspicious-floor-technology');
    expect(mission).not.toBeNull();

    expect(createMissionWavePlan(mission!, 1)).toMatchObject({ wave: 1, heroKinds: ['fighter'] });
    expect(createMissionWavePlan(mission!, 2)).toMatchObject({ wave: 2, heroKinds: ['fighter', 'scout'] });
    expect(createMissionWavePlan(mission!, 3)).toMatchObject({ wave: 3, heroKinds: ['fighter', 'scout', 'fighter'] });
    expect(createMissionWavePlan(mission!, 4)).toMatchObject({ wave: 4, heroKinds: ['scout', 'fighter', 'scout'] });
    expect(createMissionWavePlan(mission!, 5)).toBeNull();
  });

  it('creates Mission 3 initial state with trap budget but no prebuilt trap', () => {
    const missionState = createGameStateForMission('suspicious-floor-technology');

    expect(missionState).not.toBeNull();
    expect(missionState).toMatchObject({
      phase: 'preparing',
      wave: 0,
      resources: { loot: 18, materials: 7, rumor: 6 },
      heroesScheduled: 0,
      heroesSpawnedThisWave: 0,
      heroes: [],
      creatures: [],
    });
    expect(missionState?.traps.flat().filter(Boolean)).toEqual([]);
    expect(missionState?.resources).not.toBe(suspiciousFloorTechnologyMission.startingResources);
  });

  it('defines Mission 4 as a short Inspector evidence and escape lesson', () => {
    const mission = getMission('municipal-dungeon-rating');

    expect(mission).toMatchObject({
      id: 'municipal-dungeon-rating',
      title: 'Municipal Dungeon Rating',
      chapter: 1,
      status: 'playable',
      targetDurationMinutes: { min: 10, max: 16 },
      startingLayout: 'evidence-office-cellar',
      startingResources: { loot: 18, materials: 8, rumor: 11 },
      initialUnlockedActions: ['dig', 'place-creature', 'place-trap', 'place-guard-zone', 'start-wave'],
      wavePlan: { kind: 'municipal-rating', waves: [1, 2, 3, 4] },
      winCondition: { kind: 'survive-planned-waves', wavesRequired: 4 },
      copyKeys: {
        intro: 'mission.municipal-dungeon-rating.intro',
        success: 'mission.municipal-dungeon-rating.success',
        failure: 'mission.municipal-dungeon-rating.failure.turnip-box',
      },
    });
    expect(municipalDungeonRatingMission.summary).toContain('Inspector');
  });

  it('adapts Mission 4 waves to introduce Inspectors before mixed paperwork pressure', () => {
    const mission = getMission('municipal-dungeon-rating');
    expect(mission).not.toBeNull();

    expect(createMissionWavePlan(mission!, 1)).toMatchObject({ wave: 1, heroKinds: ['fighter'] });
    expect(createMissionWavePlan(mission!, 2)).toMatchObject({ wave: 2, heroKinds: ['inspector'] });
    expect(createMissionWavePlan(mission!, 3)).toMatchObject({ wave: 3, heroKinds: ['fighter', 'inspector'] });
    expect(createMissionWavePlan(mission!, 4)).toMatchObject({ wave: 4, heroKinds: ['inspector', 'fighter', 'inspector'] });
    expect(createMissionWavePlan(mission!, 5)).toBeNull();
  });

  it('creates Mission 4 initial state with paperwork pressure budget but no Doors', () => {
    const missionState = createGameStateForMission('municipal-dungeon-rating');

    expect(missionState).not.toBeNull();
    expect(missionState).toMatchObject({
      phase: 'preparing',
      wave: 0,
      resources: { loot: 18, materials: 8, rumor: 11 },
      heroesScheduled: 0,
      heroesSpawnedThisWave: 0,
      heroes: [],
      creatures: [],
    });
    expect(missionState?.doors.flat().filter(Boolean)).toEqual([]);
    expect(missionState?.resources).not.toBe(municipalDungeonRatingMission.startingResources);
  });

  it('defines Mission 5 as a short Door delay-valve lesson', () => {
    const mission = getMission('door-with-aspirations');

    expect(mission).toMatchObject({
      id: 'door-with-aspirations',
      title: 'Door With Aspirations',
      chapter: 1,
      status: 'playable',
      targetDurationMinutes: { min: 10, max: 16 },
      startingLayout: 'door-delay-cellar',
      startingResources: { loot: 18, materials: 8, rumor: 8 },
      initialUnlockedActions: ['dig', 'seal', 'place-creature', 'place-door', 'place-guard-zone', 'start-wave'],
      wavePlan: { kind: 'door-delay', waves: [1, 2, 3, 4] },
      winCondition: { kind: 'survive-planned-waves', wavesRequired: 4 },
      copyKeys: {
        intro: 'mission.door-with-aspirations.intro',
        success: 'mission.door-with-aspirations.success',
        failure: 'mission.door-with-aspirations.failure.turnip-box',
      },
    });
    expect(doorWithAspirationsMission.summary).toContain('delay valve');
  });

  it('adapts Mission 5 waves to compare ordinary delay with capable Door openers', () => {
    const mission = getMission('door-with-aspirations');
    expect(mission).not.toBeNull();

    expect(createMissionWavePlan(mission!, 1)).toMatchObject({ wave: 1, heroKinds: ['fighter'] });
    expect(createMissionWavePlan(mission!, 2)).toMatchObject({ wave: 2, heroKinds: ['thief'] });
    expect(createMissionWavePlan(mission!, 3)).toMatchObject({ wave: 3, heroKinds: ['fighter', 'fighter'] });
    expect(createMissionWavePlan(mission!, 4)).toMatchObject({ wave: 4, heroKinds: ['fighter', 'thief', 'fighter'] });
    expect(createMissionWavePlan(mission!, 5)).toBeNull();
  });

  it('creates Mission 5 initial state with Door budget but no prebuilt Door', () => {
    const missionState = createGameStateForMission('door-with-aspirations');

    expect(missionState).not.toBeNull();
    expect(missionState).toMatchObject({
      phase: 'preparing',
      wave: 0,
      resources: { loot: 18, materials: 8, rumor: 8 },
      heroesScheduled: 0,
      heroesSpawnedThisWave: 0,
      heroes: [],
      creatures: [],
    });
    expect(missionState?.doors.flat().filter(Boolean)).toEqual([]);
    expect(missionState?.resources).not.toBe(doorWithAspirationsMission.startingResources);
  });

  it('defines Mission 6 as the compact Chapter 1 finale combining all taught tools', () => {
    const mission = getMission('known-nuisance');

    expect(mission).toMatchObject({
      id: 'known-nuisance',
      title: 'Known Nuisance',
      chapter: 1,
      status: 'playable',
      targetDurationMinutes: { min: 14, max: 20 },
      startingLayout: 'chapter-one-finale-cellar',
      startingResources: { loot: 24, materials: 12, rumor: 14 },
      initialUnlockedActions: ['dig', 'seal', 'place-creature', 'place-treasury', 'place-lair', 'place-guard-zone', 'place-trap', 'place-door', 'rearm-trap', 'start-wave'],
      wavePlan: { kind: 'known-nuisance', waves: [1, 2, 3, 4, 5] },
      winCondition: { kind: 'survive-planned-waves', wavesRequired: 5 },
      copyKeys: {
        intro: 'mission.known-nuisance.intro',
        success: 'mission.known-nuisance.success',
        failure: 'mission.known-nuisance.failure.turnip-box',
      },
    });
    expect(knownNuisanceMission.summary).toContain('combining');
  });

  it('adapts Mission 6 waves to mix Fighters, Thieves, Scouts, and Inspectors without becoming survival mode', () => {
    const mission = getMission('known-nuisance');
    expect(mission).not.toBeNull();

    expect(createMissionWavePlan(mission!, 1)).toMatchObject({ wave: 1, heroKinds: ['fighter', 'thief'] });
    expect(createMissionWavePlan(mission!, 2)).toMatchObject({ wave: 2, heroKinds: ['fighter', 'scout'] });
    expect(createMissionWavePlan(mission!, 3)).toMatchObject({ wave: 3, heroKinds: ['inspector', 'fighter', 'thief'] });
    expect(createMissionWavePlan(mission!, 4)).toMatchObject({ wave: 4, heroKinds: ['scout', 'fighter', 'inspector'] });
    expect(createMissionWavePlan(mission!, 5)).toMatchObject({ wave: 5, heroKinds: ['fighter', 'thief', 'scout', 'inspector'] });
    expect(createMissionWavePlan(mission!, 6)).toBeNull();
  });

  it('creates Mission 6 initial state with all Chapter 1 tools budgeted but no prebuilt solution', () => {
    const missionState = createGameStateForMission('known-nuisance');

    expect(missionState).not.toBeNull();
    expect(missionState).toMatchObject({
      phase: 'preparing',
      wave: 0,
      resources: { loot: 24, materials: 12, rumor: 14 },
      heroesScheduled: 0,
      heroesSpawnedThisWave: 0,
      heroes: [],
      creatures: [],
    });
    expect(missionState?.doors.flat().filter(Boolean)).toEqual([]);
    expect(missionState?.traps.flat().filter(Boolean)).toEqual([]);
    expect(missionState?.resources).not.toBe(knownNuisanceMission.startingResources);
  });

  it('exposes hold-20 as a playable challenge now that deterministic proof and milestone presentation exist', () => {
    const mission = getMission('hold-20');

    expect(mission).toMatchObject({
      id: 'hold-20',
      title: 'Hold Twenty, Unfortunately',
      chapter: 'challenge',
      status: 'playable',
      targetDurationMinutes: { min: 20, max: 35 },
      startingLayout: 'maintenance-cellar',
      startingResources: { loot: 24, materials: 12, rumor: 14 },
      initialUnlockedActions: ['dig', 'seal', 'place-creature', 'place-treasury', 'place-lair', 'place-guard-zone', 'place-trap', 'place-door', 'rearm-trap', 'start-wave'],
      wavePlan: { kind: 'hold-20-escalation', waves: holdTwentyWaveNumbers },
      winCondition: { kind: 'survive-planned-waves', wavesRequired: 20 },
      copyKeys: {
        intro: 'mission.hold-20.intro',
        success: 'mission.hold-20.success',
        failure: 'mission.hold-20.failure.turnip-box',
      },
    });
    expect(holdTwentyUnfortunatelyMission.summary).toContain('optional longer cellar test');
    expect(chapterMissionDefinitions(1).map(chapterMission => chapterMission.id)).not.toContain('hold-20');
    expect(playableMissionDefinitions().map(playableMission => playableMission.id)).toContain('hold-20');
    expect(createGameStateForMission('hold-20')).toMatchObject({
      phase: 'preparing',
      wave: 0,
      resources: { loot: 24, materials: 12, rumor: 14 },
    });
    expect(createMissionWavePlan(mission!, 1)).toMatchObject({ wave: 1, heroKinds: ['fighter', 'thief'] });
  });

  it('keeps mission registry lookup deterministic and JSON-compatible', () => {
    expect(missionIds()[0]).toBe('root-cellar-allegedly');
    expect(missionIds()).toHaveLength(8);
    expect(missionIds().at(-1)).toBe('special-delivery');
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
    expect(createGameStateForMission('missing-mission')).toBeNull();
  });

  it('creates Mission 2 initial state with enough budget to choose an early Treasury', () => {
    const missionState = createGameStateForMission('visible-wealth-was-a-mistake');

    expect(missionState).not.toBeNull();
    expect(missionState).toMatchObject({
      phase: 'preparing',
      wave: 0,
      resources: { loot: 20, materials: 4, rumor: 4 },
      heroesScheduled: 0,
      heroesSpawnedThisWave: 0,
      heroes: [],
      creatures: [],
    });
    expect(missionState?.rooms.flat().filter(Boolean)).toEqual([]);
    expect(missionState?.resources).not.toBe(visibleWealthWasAMistakeMission.startingResources);
  });
});
