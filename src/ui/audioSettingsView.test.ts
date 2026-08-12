import { describe, expect, it } from 'vitest';
import { createAudioSettingsView, toggleAudioSettings } from './audioSettingsView';

describe('audio settings view model', () => {
  it('describes generated cues as on/off settings text', () => {
    expect(createAudioSettingsView({ enabled: true, volume: 0.6 })).toEqual({
      label: 'Audio: ON',
      hint: 'M: mute generated cues',
      enabled: true,
      volumePercent: 60,
    });

    expect(createAudioSettingsView({ enabled: false, volume: 1 })).toMatchObject({
      label: 'Audio: OFF',
      hint: 'M: unmute generated cues',
      enabled: false,
      volumePercent: 100,
    });
  });

  it('toggles audio without changing the chosen volume', () => {
    expect(toggleAudioSettings({ enabled: true, volume: 0.35 })).toEqual({ enabled: false, volume: 0.35 });
    expect(toggleAudioSettings({ enabled: false, volume: 0.35 })).toEqual({ enabled: true, volume: 0.35 });
  });
});
