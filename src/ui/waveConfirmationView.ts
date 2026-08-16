import type { GamePhase } from '../simulation/state';

export type WaveConfirmationPromptOptions = {
  compact: boolean;
};

export function shouldRequestWaveConfirmation(phase: GamePhase): boolean {
  return phase === 'preparing' || phase === 'wave-complete';
}

export function createWaveConfirmationPrompt({ compact }: WaveConfirmationPromptOptions): string {
  return compact
    ? 'Start the next wave? Tap WAVE again to confirm.'
    : 'Start the next wave? Press SPACE again to confirm.';
}
