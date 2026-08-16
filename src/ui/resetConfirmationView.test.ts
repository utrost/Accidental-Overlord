import { describe, expect, it } from 'vitest';
import { createResetConfirmationPrompt, shouldRequestResetConfirmation } from './resetConfirmationView';

describe('reset confirmation view', () => {
  it('asks for confirmation while a disposable run is in progress', () => {
    expect(shouldRequestResetConfirmation('preparing')).toBe(true);
    expect(shouldRequestResetConfirmation('wave-complete')).toBe(true);
    expect(shouldRequestResetConfirmation('wave-active')).toBe(true);
  });

  it('does not intercept terminal title-card reset actions', () => {
    expect(shouldRequestResetConfirmation('run-won')).toBe(false);
    expect(shouldRequestResetConfirmation('game-over')).toBe(false);
  });

  it('uses touch copy on compact and keyboard copy on desktop', () => {
    expect(createResetConfirmationPrompt({ compact: true })).toBe('Discard this run? Tap RESET again to confirm.');
    expect(createResetConfirmationPrompt({ compact: false })).toBe('Discard this run? Press C again to confirm.');
  });
});
