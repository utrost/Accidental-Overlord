import type { GamePhase } from '../simulation/state';

export type ResetConfirmationPromptOptions = {
  compact: boolean;
};

export function shouldRequestResetConfirmation(phase: GamePhase): boolean {
  return phase !== 'run-won' && phase !== 'game-over';
}

export function createResetConfirmationPrompt({ compact }: ResetConfirmationPromptOptions): string {
  return compact
    ? 'Discard this run? Tap RESET again to confirm.'
    : 'Discard this run? Press C again to confirm.';
}
