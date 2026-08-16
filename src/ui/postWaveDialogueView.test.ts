import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../simulation/state';
import { createPostWaveDialogueLines } from './postWaveDialogueView';

describe('post-wave dialogue view model', () => {
  it('moves compact post-wave planning into a separate dialogue window', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 1;
    state.resources = { loot: 8, materials: 4, rumor: 11 };
    state.traps[0][3] = { kind: 'spike-trap', usesRemaining: 0 };
    state.rooms[1][4] = 'lair';

    const lines = createPostWaveDialogueLines(state, { compact: true });

    expect(lines[0]).toBe('Planning window  [tap to hide]');
    expect(lines).toContain('Hint: Wave 2 needs depth — dig a small side spur, add a Lair bed, then place traps before spending all Loot on rats.');
    expect(lines).toContain('Next prep: build wave-2 depth');
    expect(lines).toContain('1. Tap DIG and carve one side spur off the Turnip route for +2 Materials.');
    expect(lines.some(line => line.startsWith('Prep:'))).toBe(true);
    expect(lines.some(line => line.startsWith('Next wave:'))).toBe(true);
  });

  it('stays empty outside compact wave-complete planning', () => {
    const state = createInitialGameState();

    expect(createPostWaveDialogueLines(state, { compact: true })).toEqual([]);
    state.phase = 'wave-complete';
    expect(createPostWaveDialogueLines(state, { compact: false })).toEqual([]);
  });

  it('can collapse to a one-line handle so the play field is visible', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 1;

    expect(createPostWaveDialogueLines(state, { compact: true, collapsed: true })).toEqual([
      'Planning hidden — tap to show',
    ]);
  });
});
