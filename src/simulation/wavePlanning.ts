import { calculateRoomWaveRumor, createWavePlan, type WavePlan } from '../gameLogic';
import { createMissionWavePlan, type MissionDefinition } from './missions';
import type { GameState } from './state';
import { createTutorialWavePlan, type TutorialWavePlan } from './tutorialWavePlan';
import { createWaveTargetPressure } from './waveTargetPressure';
import { createRumorPressure, type RumorPressure } from './rumorPressure';
import { createSurvivalRaidPlan } from './survivalPlanner';

/** Preview and execution resolve the same upcoming wave before spending room Rumor. */
export function createNextWavePlan(state: GameState, mission?: MissionDefinition | null): (WavePlan | TutorialWavePlan) & { pressure?: RumorPressure } {
  if (state.survival) return createSurvivalRaidPlan(state);
  const wave = state.wave + 1;
  const scripted = mission ? createMissionWavePlan(mission, wave) : createTutorialWavePlan(wave);
  if (scripted) {
    if (!mission) return scripted;
    const pressure = createRumorPressure(mission, wave, state.resources.rumor + calculateRoomWaveRumor(state.rooms), createWaveTargetPressure(state).reachableEvidenceCount);
    const heroKinds = pressure.addedRole ? [...scripted.heroKinds, pressure.addedRole] : [...scripted.heroKinds];
    return { ...scripted, heroKinds, heroesToSpawn: heroKinds.length, pressure };
  }
  const pressure = createWaveTargetPressure(state);
  return createWavePlan(
    wave,
    state.resources.rumor + calculateRoomWaveRumor(state.rooms),
    pressure.reachableTreasuryCount,
    pressure.reachableArmedTrapCount,
    pressure.reachableEvidenceCount,
  );
}
