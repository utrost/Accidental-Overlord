import { createGameStateForMission } from '../simulation/missions';
import type { GameState } from '../simulation/state';
import { createSurvivalRun, survivalMission } from '../simulation/survivalRun';

export type SceneRunState = GameState & {
  missionId: string;
  nextCreatureId: number;
  message: string;
};

const missionMessages: Record<string, string> = {
  'special-delivery':'Three waves; TWO required crates. Wet ground halves walking for both sides. PLAN shows the delivery branch and incoming targets.',
  'root-cellar-allegedly': 'Mission 1: station a Rat, then confirm WAVE twice.',
  'visible-wealth-was-a-mistake': 'Mission 2: build Treasury and guard the valuables.',
  'suspicious-floor-technology': 'Mission 3: trap the route; rearm after it fires.',
  'municipal-dungeon-rating': 'Mission 4: guard evidence and stop the Inspector.',
  'door-with-aspirations': 'Mission 5: try a Door beside the ready bypass.',
  'known-nuisance': 'Mission 6: mix bait, delay, traps and guarded exits.',
  'hold-20': 'Hold 20: maintain defenders and traps; recaps every 5.',
};

export function createSceneRunStateForMission(id: string): SceneRunState | null {
  const state = createGameStateForMission(id);
  if (!state) return null;

  return {
    missionId: id,
    ...state,
    nextCreatureId: 1,
    message: missionMessages[id] ?? 'Dig a path, place Rats, then confirm the wave.',
  };
}

export function createSceneRunStateForSurvival(seed:string, contract: import('../content/survivalContracts').SurvivalContractId = 'standard'):SceneRunState {
  return {...createSurvivalRun(seed, contract),missionId:survivalMission.id,nextCreatureId:1,message:'Rumor Economy: build a defense, inspect the next party, then confirm WAVE twice. PLAN explains your seed and upgrade tradeoffs.'};
}
