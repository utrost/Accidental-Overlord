import type { SimEvent } from '../simulation/events';

export type AudioCueId = 'dig' | 'wave-start' | 'trap' | 'steal' | 'ending';

export type AudioCue = {
  id: AudioCueId;
  frequencyHz: number;
  durationMs: number;
  gain: number;
  waveType: OscillatorType;
};

export type AudioSpikeDecision = {
  status: 'go-generated-cues';
  startupPolicy: 'muted-until-start-overlay';
  license: string;
  cueIds: AudioCueId[];
};

export type AudioCueInput =
  | { type: 'action'; action: 'dig' | 'wave-start' }
  | { type: 'event'; event: SimEvent };

export type AudioSettings = {
  enabled: boolean;
  volume: number;
};

const cues: Record<AudioCueId, AudioCue> = {
  dig: { id: 'dig', frequencyHz: 170, durationMs: 55, gain: 0.035, waveType: 'triangle' },
  'wave-start': { id: 'wave-start', frequencyHz: 330, durationMs: 110, gain: 0.03, waveType: 'sine' },
  trap: { id: 'trap', frequencyHz: 90, durationMs: 75, gain: 0.04, waveType: 'sawtooth' },
  steal: { id: 'steal', frequencyHz: 520, durationMs: 90, gain: 0.025, waveType: 'square' },
  ending: { id: 'ending', frequencyHz: 440, durationMs: 160, gain: 0.028, waveType: 'sine' },
};

export function createAudioSpikeDecision(): AudioSpikeDecision {
  return {
    status: 'go-generated-cues',
    startupPolicy: 'muted-until-start-overlay',
    license: 'Generated WebAudio oscillator envelopes; no external audio asset license required.',
    cueIds: ['dig', 'wave-start', 'trap', 'steal', 'ending'],
  };
}

export function resolveAudioCue(input: AudioCueInput, settings: AudioSettings = { enabled: true, volume: 1 }): AudioCue | null {
  if (!settings.enabled) return null;
  const cue = input.type === 'action' ? cues[input.action] : resolveEventCue(input.event);
  if (!cue) return null;
  const volume = Math.max(0, Math.min(1, settings.volume));
  return { ...cue, gain: Number((cue.gain * volume).toFixed(4)) };
}

function resolveEventCue(event: SimEvent): AudioCue | null {
  if (event.type === 'trap-triggered' || event.type === 'trap-disarmed') return cues.trap;
  if (event.type === 'loot-stolen') return cues.steal;
  if (event.type === 'run-won' || event.type === 'game-over') return cues.ending;
  return null;
}
