import type { GamePhase, GameState } from '../simulation/state';
import { villagePressureSummary } from '../simulation/villagePressure';

export type WaveConfirmationPromptOptions = {
  compact: boolean;
  state?: GameState;
};

export function shouldRequestWaveConfirmation(phase: GamePhase): boolean {
  return phase === 'preparing' || phase === 'wave-complete';
}

export function createWaveConfirmationPrompt({ compact, state }: WaveConfirmationPromptOptions): string {
  const prompt = compact
    ? 'Start the next wave? Tap WAVE again to confirm.'
    : 'Start the next wave? Press SPACE again to confirm.';
  return state?.survival?.restless ? compact ? `Tap WAVE again to confirm.\n${villagePressureSummary(state,true)}` : `${villagePressureSummary(state)} ${prompt}` : prompt;
}
