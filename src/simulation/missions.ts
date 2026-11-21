import { configureDeliveryIncident, DELIVERY_ID } from './deliveryIncident';
import { balance } from '../content/balance';
import type { HeroKind, Resources, WavePlan } from '../gameLogic';
import { createTutorialWavePlan, type TutorialWavePlan } from './tutorialWavePlan';
import { createHoldTwentyWavePlan, holdTwentyWaveNumbers } from './holdTwentyChallenge';
import { createInitialGameState, type GameState } from './state';
import { createScenarioTiles } from './scenarioLayouts';
import { createSurvivalRun, survivalMission } from './survivalRun';

export type MissionStatus = 'playable' | 'planned' | 'locked';
export type MissionChapter = number | 'challenge';
export type MissionLayoutKey = 'current-prologue-root-cellar' | 'treasury-temptation-cellar' | 'trap-workshop-cellar' | 'evidence-office-cellar' | 'door-delay-cellar' | 'chapter-one-finale-cellar' | 'maintenance-cellar' | 'delivery-cellar' | 'planned-chapter-one-layout';
export type MissionUnlockedAction =
  | 'dig'
  | 'seal'
  | 'place-creature'
  | 'place-support'
  | 'place-treasury'
  | 'place-lair'
  | 'place-guard-zone'
  | 'place-trap'
  | 'place-door'
  | 'rearm-trap'
  | 'start-wave';

export type MissionWavePlanReference =
  | {
      kind: 'tutorial-prologue';
      waves: readonly number[];
    }
  | {
      kind: 'visible-wealth';
      waves: readonly number[];
    }
  | {
      kind: 'delivery';
      waves: readonly number[];
    }
  | {
      kind: 'suspicious-floor';
      waves: readonly number[];
    }
  | {
      kind: 'municipal-rating';
      waves: readonly number[];
    }
  | {
      kind: 'door-delay';
      waves: readonly number[];
    }
  | {
      kind: 'known-nuisance';
      waves: readonly number[];
    }
  | {
      kind: 'seeded-survival';
      waves: readonly number[];
    }
  | {
      kind: 'planned-placeholder';
      waves: readonly [];
    }
  | {
      kind: 'hold-20-escalation';
      waves: readonly number[];
    };

export type MissionWinCondition = {
  kind: 'survive-planned-waves';
  wavesRequired: number;
};

export type MissionLossCondition = {
  kind: 'turnip-box-destroyed' | 'turnip-box-or-delivery-destroyed';
};

export type MissionCopyKeys = {
  intro: string;
  success: string;
  failure: string;
};

export type MissionDefinition = {
  id: string;
  title: string;
  chapter: MissionChapter;
  status: MissionStatus;
  summary: string;
  targetDurationMinutes: { min: number; max: number };
  startingLayout: MissionLayoutKey;
  startingResources: Resources;
  initialUnlockedActions: readonly MissionUnlockedAction[];
  wavePlan: MissionWavePlanReference;
  winCondition: MissionWinCondition;
  lossCondition: MissionLossCondition;
  copyKeys: MissionCopyKeys;
};

export const rootCellarAllegedlyMission = {
  id: 'root-cellar-allegedly',
  title: 'Root Cellar, Allegedly',
  chapter: 1,
  status: 'playable',
  summary: 'Jan Janssen wanted a root cellar for turnips; the world has begun filing it under dungeon incidents.',
  targetDurationMinutes: { min: 5, max: 8 },
  startingLayout: 'current-prologue-root-cellar',
  startingResources: { ...balance.initialResources },
  initialUnlockedActions: ['dig', 'place-creature', 'start-wave'],
  wavePlan: { kind: 'tutorial-prologue', waves: [1, 2, 3, 4, 5, 6, 7] },
  winCondition: { kind: 'survive-planned-waves', wavesRequired: 7 },
  lossCondition: { kind: 'turnip-box-destroyed' },
  copyKeys: {
    intro: 'mission.root-cellar-allegedly.intro',
    success: 'mission.root-cellar-allegedly.success',
    failure: 'mission.root-cellar-allegedly.failure.turnip-box',
  },
} as const satisfies MissionDefinition;

export const visibleWealthWasAMistakeMission = {
  id: 'visible-wealth-was-a-mistake',
  title: 'Visible Wealth Was A Mistake',
  chapter: 1,
  status: 'playable',
  summary: 'Treasury helps Jan buy time, then teaches nearby thieves that turnip storage has a liquidity problem.',
  targetDurationMinutes: { min: 10, max: 14 },
  startingLayout: 'treasury-temptation-cellar',
  startingResources: { loot: 20, materials: 4, rumor: 4 },
  initialUnlockedActions: ['dig', 'place-creature', 'place-treasury', 'start-wave'],
  wavePlan: { kind: 'visible-wealth', waves: [1, 2, 3, 4] },
  winCondition: { kind: 'survive-planned-waves', wavesRequired: 4 },
  lossCondition: { kind: 'turnip-box-destroyed' },
  copyKeys: {
    intro: 'mission.visible-wealth-was-a-mistake.intro',
    success: 'mission.visible-wealth-was-a-mistake.success',
    failure: 'mission.visible-wealth-was-a-mistake.failure.turnip-box',
  },
} as const satisfies MissionDefinition;

export const suspiciousFloorTechnologyMission = {
  id: 'suspicious-floor-technology',
  title: 'Suspicious Floor Technology',
  chapter: 1,
  status: 'playable',
  summary: 'Spike Traps solve simple heroes until Scouts start turning rural carpentry into evidence.',
  targetDurationMinutes: { min: 10, max: 16 },
  startingLayout: 'trap-workshop-cellar',
  startingResources: { loot: 18, materials: 7, rumor: 6 },
  initialUnlockedActions: ['dig', 'place-creature', 'place-trap', 'rearm-trap', 'start-wave'],
  wavePlan: { kind: 'suspicious-floor', waves: [1, 2, 3, 4] },
  winCondition: { kind: 'survive-planned-waves', wavesRequired: 4 },
  lossCondition: { kind: 'turnip-box-destroyed' },
  copyKeys: {
    intro: 'mission.suspicious-floor-technology.intro',
    success: 'mission.suspicious-floor-technology.success',
    failure: 'mission.suspicious-floor-technology.failure.turnip-box',
  },
} as const satisfies MissionDefinition;

export const municipalDungeonRatingMission = {
  id: 'municipal-dungeon-rating',
  title: 'Municipal Dungeon Rating',
  chapter: 1,
  status: 'playable',
  summary: 'An Inspector mistakes Jan\'s guard signs and floor spikes for municipal dungeon evidence, then tries to escape with paperwork.',
  targetDurationMinutes: { min: 10, max: 16 },
  startingLayout: 'evidence-office-cellar',
  startingResources: { loot: 18, materials: 8, rumor: 11 },
  initialUnlockedActions: ['dig', 'place-creature', 'place-trap', 'place-guard-zone', 'start-wave'],
  wavePlan: { kind: 'municipal-rating', waves: [1, 2, 3, 4] },
  winCondition: { kind: 'survive-planned-waves', wavesRequired: 4 },
  lossCondition: { kind: 'turnip-box-destroyed' },
  copyKeys: {
    intro: 'mission.municipal-dungeon-rating.intro',
    success: 'mission.municipal-dungeon-rating.success',
    failure: 'mission.municipal-dungeon-rating.failure.turnip-box',
  },
} as const satisfies MissionDefinition;

export const doorWithAspirationsMission = {
  id: 'door-with-aspirations',
  title: 'Door With Aspirations',
  chapter: 1,
  status: 'playable',
  summary: 'A Door tries to become a delay valve while Jan learns that a closed rectangle is not the same as a solved hero problem.',
  targetDurationMinutes: { min: 10, max: 16 },
  startingLayout: 'door-delay-cellar',
  startingResources: { loot: 18, materials: 8, rumor: 8 },
  initialUnlockedActions: ['dig', 'seal', 'place-creature', 'place-door', 'place-guard-zone', 'start-wave'],
  wavePlan: { kind: 'door-delay', waves: [1, 2, 3, 4] },
  winCondition: { kind: 'survive-planned-waves', wavesRequired: 4 },
  lossCondition: { kind: 'turnip-box-destroyed' },
  copyKeys: {
    intro: 'mission.door-with-aspirations.intro',
    success: 'mission.door-with-aspirations.success',
    failure: 'mission.door-with-aspirations.failure.turnip-box',
  },
} as const satisfies MissionDefinition;

export const knownNuisanceMission = {
  id: 'known-nuisance',
  title: 'Known Nuisance',
  chapter: 1,
  status: 'playable',
  summary: 'Jan survives formal dungeon classification by combining economy bait, traps, doors, rats, paperwork control, and denial.',
  targetDurationMinutes: { min: 14, max: 20 },
  startingLayout: 'chapter-one-finale-cellar',
  startingResources: { loot: 24, materials: 12, rumor: 14 },
  initialUnlockedActions: ['dig', 'seal', 'place-creature', 'place-treasury', 'place-lair', 'place-guard-zone', 'place-trap', 'place-door', 'rearm-trap', 'start-wave'],
  wavePlan: { kind: 'known-nuisance', waves: [1, 2, 3, 4, 5] },
  winCondition: { kind: 'survive-planned-waves', wavesRequired: 5 },
  lossCondition: { kind: 'turnip-box-destroyed' },
  copyKeys: {
    intro: 'mission.known-nuisance.intro',
    success: 'mission.known-nuisance.success',
    failure: 'mission.known-nuisance.failure.turnip-box',
  },
} as const satisfies MissionDefinition;

export const holdTwentyUnfortunatelyMission = {
  id: 'hold-20',
  title: 'Hold Twenty, Unfortunately',
  chapter: 'challenge',
  status: 'playable',
  summary: 'An optional longer cellar test that reuses Chapter 1 tools and mission infrastructure before any survival-mode fork exists.',
  targetDurationMinutes: { min: 20, max: 35 },
  startingLayout: 'maintenance-cellar',
  startingResources: { loot: 24, materials: 12, rumor: 14 },
  initialUnlockedActions: ['dig', 'seal', 'place-creature', 'place-treasury', 'place-lair', 'place-guard-zone', 'place-trap', 'place-door', 'rearm-trap', 'start-wave'],
  wavePlan: { kind: 'hold-20-escalation', waves: holdTwentyWaveNumbers },
  winCondition: { kind: 'survive-planned-waves', wavesRequired: 20 },
  lossCondition: { kind: 'turnip-box-destroyed' },
  copyKeys: {
    intro: 'mission.hold-20.intro',
    success: 'mission.hold-20.success',
    failure: 'mission.hold-20.failure.turnip-box',
  },
} as const satisfies MissionDefinition;

export const specialDeliveryMission = {
  id: DELIVERY_ID,
  title: 'Special Delivery, Unfortunately',
  chapter: 'challenge', status: 'playable',
  summary: 'Three waves. Protect the Turnip Box AND an eight-HP delivery crate. Wet floors slow both sides; dry posts keep reinforcements ready.',
  targetDurationMinutes: { min: 5, max: 9 },
  startingLayout: 'delivery-cellar', startingResources: { loot: 18, materials: 10, rumor: 0 },
  initialUnlockedActions: ['dig', 'seal', 'place-creature', 'place-treasury', 'place-lair', 'place-guard-zone', 'place-trap', 'place-door', 'rearm-trap', 'start-wave'],
  wavePlan: { kind: 'delivery', waves: [1, 2, 3] },
  winCondition: { kind: 'survive-planned-waves', wavesRequired: 3 },
  lossCondition: { kind: 'turnip-box-or-delivery-destroyed' },
  copyKeys: { intro: 'mission.delivery.intro', success: 'mission.delivery.success', failure: 'mission.delivery.failure' },
} as const satisfies MissionDefinition;

export const missionDefinitions = {
  [rootCellarAllegedlyMission.id]: rootCellarAllegedlyMission,
  [visibleWealthWasAMistakeMission.id]: visibleWealthWasAMistakeMission,
  [suspiciousFloorTechnologyMission.id]: suspiciousFloorTechnologyMission,
  [municipalDungeonRatingMission.id]: municipalDungeonRatingMission,
  [doorWithAspirationsMission.id]: doorWithAspirationsMission,
  [knownNuisanceMission.id]: knownNuisanceMission,
  [holdTwentyUnfortunatelyMission.id]: holdTwentyUnfortunatelyMission,
  [specialDeliveryMission.id]: specialDeliveryMission,
} as const satisfies Record<string, MissionDefinition>;

export type MissionId = keyof typeof missionDefinitions;

export function missionIds(): MissionId[] {
  return Object.keys(missionDefinitions) as MissionId[];
}

export function chapterMissionDefinitions(chapter: MissionChapter): MissionDefinition[] {
  return missionIds()
    .map(id => missionDefinitions[id])
    .filter(mission => mission.chapter === chapter);
}

export function playableMissionDefinitions(): MissionDefinition[] {
  return missionIds()
    .map(id => missionDefinitions[id])
    .filter(mission => mission.status === 'playable');
}

export function getMission(id: string): MissionDefinition | null {
  if (id===survivalMission.id) return survivalMission;
  return missionDefinitions[id as MissionId] ?? null;
}

const visibleWealthHeroKinds: Record<number, HeroKind[]> = {
  1: ['fighter'],
  2: ['thief'],
  3: ['fighter', 'thief'],
  4: ['fighter', 'thief', 'thief'],
};

const suspiciousFloorHeroKinds: Record<number, HeroKind[]> = {
  1: ['fighter'],
  2: ['fighter', 'scout'],
  3: ['fighter', 'scout', 'fighter'],
  4: ['scout', 'fighter', 'scout'],
};

const municipalRatingHeroKinds: Record<number, HeroKind[]> = {
  1: ['fighter'],
  2: ['inspector'],
  3: ['fighter', 'inspector'],
  4: ['inspector', 'fighter', 'inspector'],
};

const doorDelayHeroKinds: Record<number, HeroKind[]> = {
  1: ['fighter'],
  2: ['thief'],
  3: ['fighter', 'fighter'],
  4: ['fighter', 'thief', 'fighter'],
};

const knownNuisanceHeroKinds: Record<number, HeroKind[]> = {
  1: ['fighter', 'thief'],
  2: ['fighter', 'scout'],
  3: ['inspector', 'fighter', 'thief'],
  4: ['scout', 'fighter', 'inspector'],
  5: ['fighter', 'thief', 'scout', 'inspector'],
};

export function createMissionWavePlan(mission: MissionDefinition, wave: number): (TutorialWavePlan | WavePlan) | null {
  if (mission.wavePlan.kind === 'tutorial-prologue') return createTutorialWavePlan(wave);
  if (mission.wavePlan.kind === 'delivery') {
    const heroKinds: HeroKind[] | undefined = ({1:['fighter','fighter'],2:['fighter','fighter','scout'],3:['fighter','fighter','fighter','fighter']} as Record<number,HeroKind[]>)[wave];
    return heroKinds ? {wave, heroesToSpawn:heroKinds.length, heroKinds} : null;
  }
  if (mission.wavePlan.kind === 'visible-wealth') {
    const heroKinds = visibleWealthHeroKinds[wave];
    if (!heroKinds) return null;
    return { wave, heroesToSpawn: heroKinds.length, heroKinds };
  }
  if (mission.wavePlan.kind === 'suspicious-floor') {
    const heroKinds = suspiciousFloorHeroKinds[wave];
    if (!heroKinds) return null;
    return { wave, heroesToSpawn: heroKinds.length, heroKinds };
  }
  if (mission.wavePlan.kind === 'municipal-rating') {
    const heroKinds = municipalRatingHeroKinds[wave];
    if (!heroKinds) return null;
    return { wave, heroesToSpawn: heroKinds.length, heroKinds };
  }
  if (mission.wavePlan.kind === 'door-delay') {
    const heroKinds = doorDelayHeroKinds[wave];
    if (!heroKinds) return null;
    return { wave, heroesToSpawn: heroKinds.length, heroKinds };
  }
  if (mission.wavePlan.kind === 'known-nuisance') {
    const heroKinds = knownNuisanceHeroKinds[wave];
    if (!heroKinds) return null;
    return { wave, heroesToSpawn: heroKinds.length, heroKinds };
  }
  if (mission.wavePlan.kind === 'hold-20-escalation') return createHoldTwentyWavePlan(wave);
  return null;
}

export function resolveMissionUnlockedActions(mission: MissionDefinition, completedWaves: number): MissionUnlockedAction[] {
  const actions = new Set<MissionUnlockedAction>(mission.initialUnlockedActions);

  if (mission.wavePlan.kind === 'tutorial-prologue') {
    for (let wave = 1; wave <= completedWaves; wave += 1) {
      const plan = createTutorialWavePlan(wave);
      for (const unlock of plan?.lesson.unlocksAfter ?? []) {
        if (unlock === 'treasury') actions.add('place-treasury');
        if (unlock === 'lair') {
          actions.add('place-lair');
          actions.add('place-guard-zone');
        }
        if (unlock === 'trap') {
          actions.add('place-trap');
          actions.add('rearm-trap');
        }
        if (unlock === 'door') {
          actions.add('place-door');
          actions.add('seal');
        }
      }
    }
  }

  return Array.from(actions);
}

/** Active waves have not earned their lesson unlocks yet. */
export function resolveRunUnlockedActions(mission: MissionDefinition, state: Pick<GameState, 'stats'>): MissionUnlockedAction[] {
  return resolveMissionUnlockedActions(mission, state.stats.wavesSurvived);
}

export function createGameStateForMission(id: string): GameState | null {
  if (id===survivalMission.id) return createSurvivalRun('turnips');
  const mission = getMission(id);
  if (!mission || mission.status !== 'playable') return null;

  const state = createInitialGameState();
  state.tiles = createScenarioTiles(mission.startingLayout);
  state.resources = { ...mission.startingResources };
  if (id === DELIVERY_ID) configureDeliveryIncident(state);
  return state;
}
