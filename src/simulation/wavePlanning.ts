import { calculateRoomWaveRumor, createWavePlan, type WavePlan } from '../gameLogic';
import { createMissionWavePlan, type MissionDefinition } from './missions';
import type { GameState } from './state';
import { createTutorialWavePlan, type TutorialWavePlan } from './tutorialWavePlan';
import { createWaveTargetPressure } from './waveTargetPressure';

/** Preview and execution resolve the same upcoming wave before spending room Rumor. */
export function createNextWavePlan(state: GameState, mission?: MissionDefinition | null): WavePlan | TutorialWavePlan {
  const wave = state.wave + 1;
  const scripted = mission ? createMissionWavePlan(mission, wave) : createTutorialWavePlan(wave);
  if (scripted) return scripted;
  const pressure = createWaveTargetPressure(state);
  return createWavePlan(
    wave,
    state.resources.rumor + calculateRoomWaveRumor(state.rooms),
    pressure.reachableTreasuryCount,
    pressure.reachableArmedTrapCount,
    pressure.reachableEvidenceCount,
  );
}
