import type { GameState } from '../simulation/state';
import type { MissionDefinition } from '../simulation/missions';

export type RunEndingView = {
  title: string;
  summary: string;
  prompt: string;
};

export function createRunEndingView(state: GameState, mission?: MissionDefinition | null): RunEndingView {
  if (mission?.id === 'visible-wealth-was-a-mistake') return createVisibleWealthEndingView(state, mission);
  if (mission?.id === 'hold-20') return createHoldTwentyEndingView(state, mission);

  if (state.phase === 'run-won') {
    return {
      title: 'Run survived: seven lessons held',
      summary: `The Turnip Box survived wave ${state.wave} with ${state.heartHp} HP. ${state.stats.heroesDefeated} heroes defeated, ${state.stats.ratsLost} defenders lost, Rumor ${state.resources.rumor}.`,
      prompt: 'Jan calls this normal cellar maintenance. Everyone else is updating the maps. Press C or RESET to start over.',
    };
  }

  return {
    title: 'Run lost: Turnip Box smashed',
    summary: `Jan's cellar held for ${state.stats.wavesSurvived} waves before the heroes reached the turnips.`,
    prompt: 'The heroes are confused but victorious. Jan is mostly annoyed about the smashed vegetables. Press C or RESET to try a better floor plan.',
  };
}

function createVisibleWealthEndingView(state: GameState, mission: MissionDefinition): RunEndingView {
  const wavesRequired = mission.winCondition.wavesRequired;
  if (state.phase === 'run-won') {
    return {
      title: `Mission survived: ${mission.title}`,
      summary: `The Turnip Box survived mission wave ${state.wave}/${wavesRequired} with ${state.heartHp} HP. ${state.stats.heroesDefeated} heroes defeated, ${state.stats.ratsLost} defenders lost, Rumor ${state.resources.rumor}.`,
      prompt: 'Jan has learned that a Treasury is both budget and bait. Reset to try another cellar incident.',
    };
  }

  return {
    title: `Mission lost: ${mission.title}`,
    summary: `Jan's Treasury lesson ended after ${state.stats.wavesSurvived}/${wavesRequired} survived waves; the Turnip Box is now a cautionary receipt.`,
    prompt: 'Try again with the visible wealth guarded before the thieves treat it as public infrastructure.',
  };
}

function createHoldTwentyEndingView(state: GameState, mission: MissionDefinition): RunEndingView {
  const wavesRequired = mission.winCondition.wavesRequired;
  if (state.phase === 'run-won') {
    return {
      title: `Challenge survived: ${mission.title}`,
      summary: `The Turnip Box survived challenge wave ${state.wave}/${wavesRequired} with ${state.heartHp} HP. ${state.stats.heroesDefeated} heroes defeated, ${state.stats.ratsLost} defenders lost, Rumor ${state.resources.rumor}.`,
      prompt: 'Twenty waves held. This is a proven challenge envelope, not a 100-wave chronicle. Reset to try another incident.',
    };
  }

  return {
    title: `Challenge lost: ${mission.title}`,
    summary: `Jan held ${state.stats.wavesSurvived}/${wavesRequired} challenge waves before the Turnip Box became public evidence.`,
    prompt: 'Reset and try a sturdier twenty-wave maintenance route.',
  };
}
