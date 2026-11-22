import { describe, expect, it } from 'vitest';
import { createAudioSpikeDecision, resolveAudioCue } from './audioPresenter';

describe('audio presenter spike', () => {
  it('documents the feasibility decision as generated optional cues with no external assets', () => {
    expect(createAudioSpikeDecision()).toEqual({
      status: 'go-generated-cues',
      startupPolicy: 'muted-until-start-overlay',
      license: 'Generated WebAudio oscillator envelopes; no external audio asset license required.',
      cueIds: ['dig', 'wave-start', 'trap', 'steal', 'ending', 'door', 'spoon', 'honk', 'citation'],
    });
  });

  it('maps key gameplay actions and events to tiny distinct cues', () => {
    expect(resolveAudioCue({ type: 'action', action: 'dig' })).toMatchObject({ id: 'dig', frequencyHz: 170, durationMs: 55 });
    expect(resolveAudioCue({ type: 'action', action: 'wave-start' })).toMatchObject({ id: 'wave-start', frequencyHz: 330, durationMs: 110 });
    expect(resolveAudioCue({ type: 'event', event: { type: 'trap-triggered', trap: 'spike-trap', heroId: 'h1', at: { row: 0, col: 1 }, damage: 2 } })).toMatchObject({ id: 'trap', frequencyHz: 90, durationMs: 75 });
    expect(resolveAudioCue({ type: 'event', event: { type: 'loot-stolen', heroId: 'h1', from: { row: 1, col: 2 }, amount: 3 } })).toMatchObject({ id: 'steal', frequencyHz: 520, durationMs: 90 });
    expect(resolveAudioCue({ type: 'event', event: { type: 'run-won', wave: 5 } })).toMatchObject({ id: 'ending', frequencyHz: 440, durationMs: 160 });
  });

  it('keeps generated cues optional through a shared volume setting', () => {
    expect(resolveAudioCue({ type: 'action', action: 'dig' }, { enabled: false, volume: 1 })).toBeNull();
    expect(resolveAudioCue({ type: 'action', action: 'dig' }, { enabled: true, volume: 0.5 })).toMatchObject({ id: 'dig', gain: 0.0175 });
    expect(resolveAudioCue({ type: 'action', action: 'dig' }, { enabled: true, volume: 2 })).toMatchObject({ id: 'dig', gain: 0.035 });
  });
});
