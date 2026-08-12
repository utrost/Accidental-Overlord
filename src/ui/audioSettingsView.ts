import type { AudioSettings } from '../phaser/audioPresenter';

export type AudioSettingsView = {
  label: string;
  hint: string;
  enabled: boolean;
  volumePercent: number;
};

export function createAudioSettingsView(settings: AudioSettings): AudioSettingsView {
  const volume = Math.max(0, Math.min(1, settings.volume));
  return {
    label: settings.enabled ? 'Audio: ON' : 'Audio: OFF',
    hint: settings.enabled ? 'M: mute generated cues' : 'M: unmute generated cues',
    enabled: settings.enabled,
    volumePercent: Math.round(volume * 100),
  };
}

export function toggleAudioSettings(settings: AudioSettings): AudioSettings {
  return { ...settings, enabled: !settings.enabled };
}
