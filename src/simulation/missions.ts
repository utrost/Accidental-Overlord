import { balance } from '../content/balance';
import type { Resources } from '../gameLogic';
import { createTutorialWavePlan, type TutorialWavePlan } from './tutorialWavePlan';
import { createInitialGameState, type GameState } from './state';

export type MissionStatus = 'playable' | 'planned' | 'locked';
export type MissionLayoutKey = 'current-prologue-root-cellar';
export type MissionUnlockedAction =
  | 'dig'
  | 'seal'
  | 'place-creature'
  | 'place-treasury'
  | 'place-lair'
  | 'place-guard-zone'
  | 'place-trap'
  | 'place-door'
  | 'rearm-trap'
  | 'start-wave';

export type MissionWavePlanReference = {
  kind: 'tutorial-prologue';
  waves: readonly number[];
};

export type MissionWinCondition = {
  kind: 'survive-planned-waves';
  wavesRequired: number;
};

export type MissionLossCondition = {
  kind: 'turnip-box-destroyed';
};

export type MissionCopyKeys = {
  intro: string;
  success: string;
  failure: string;
};

export type MissionDefinition = {
  id: string;
  title: string;
  chapter: number;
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

export const missionDefinitions = {
  [rootCellarAllegedlyMission.id]: rootCellarAllegedlyMission,
} as const satisfies Record<string, MissionDefinition>;

export type MissionId = keyof typeof missionDefinitions;

export function missionIds(): MissionId[] {
  return Object.keys(missionDefinitions) as MissionId[];
}

export function getMission(id: string): MissionDefinition | null {
  return missionDefinitions[id as MissionId] ?? null;
}

export function createMissionWavePlan(mission: MissionDefinition, wave: number): TutorialWavePlan | null {
  if (mission.wavePlan.kind === 'tutorial-prologue') return createTutorialWavePlan(wave);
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

export function createGameStateForMission(id: string): GameState | null {
  const mission = getMission(id);
  if (!mission) return null;

  const state = createInitialGameState();
  state.resources = { ...mission.startingResources };
  return state;
}
