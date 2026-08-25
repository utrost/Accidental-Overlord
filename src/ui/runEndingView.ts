import type { GameState } from '../simulation/state';

export type RunEndingView = {
  title: string;
  summary: string;
  prompt: string;
};

export function createRunEndingView(state: GameState): RunEndingView {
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
