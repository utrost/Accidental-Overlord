import { describe, expect, it } from 'vitest';
import { createWaveConfirmationPrompt, shouldRequestWaveConfirmation } from './waveConfirmationView';

describe('wave confirmation view', () => {
  it('asks for confirmation before starting from prep states', () => {
    expect(shouldRequestWaveConfirmation('preparing')).toBe(true);
    expect(shouldRequestWaveConfirmation('wave-complete')).toBe(true);
  });

  it('does not intercept active or terminal phases', () => {
    expect(shouldRequestWaveConfirmation('wave-active')).toBe(false);
    expect(shouldRequestWaveConfirmation('run-won')).toBe(false);
    expect(shouldRequestWaveConfirmation('game-over')).toBe(false);
  });

  it('uses touch copy on compact and keyboard copy on desktop', () => {
    expect(createWaveConfirmationPrompt({ compact: true })).toBe('Start the next wave? Tap WAVE again to confirm.');
    expect(createWaveConfirmationPrompt({ compact: false })).toBe('Start the next wave? Press SPACE again to confirm.');
  });
});
