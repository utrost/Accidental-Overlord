import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../simulation/state';
import { createPlayerPlacementCommand, describePlayerPlacementResult } from './playerPlacementCommand';

describe('player placement command view-model', () => {
  it('maps every player placement mode to one shared placement command shape', () => {
    const state = createInitialGameState();
    const tile = { row: 0, col: 1 };

    expect(createPlayerPlacementCommand(state, 'dig', tile)).toEqual({ type: 'dig', row: 0, col: 1 });
    expect(createPlayerPlacementCommand(state, 'seal', tile)).toEqual({ type: 'seal', row: 0, col: 1 });
    expect(createPlayerPlacementCommand(state, 'rat', tile)).toEqual({ type: 'place-creature', row: 0, col: 1, creature: 'rat' });
    expect(createPlayerPlacementCommand(state, 'guard', tile)).toEqual({ type: 'place-guard-zone', row: 0, col: 1 });
    expect(createPlayerPlacementCommand(state, 'trap', tile)).toEqual({ type: 'place-trap', row: 0, col: 1, trap: 'spike-trap' });
    expect(createPlayerPlacementCommand(state, 'treasury', tile)).toEqual({ type: 'place-room', row: 0, col: 1, room: 'treasury' });
    expect(createPlayerPlacementCommand(state, 'lair', tile)).toEqual({ type: 'place-room', row: 0, col: 1, room: 'lair' });
  });

  it('turns trap mode into a rearm command when the focused tile already contains a trap', () => {
    const state = createInitialGameState();
    state.traps[0][1] = { kind: 'spike-trap', usesRemaining: 0 };

    expect(createPlayerPlacementCommand(state, 'trap', { row: 0, col: 1 })).toEqual({ type: 'rearm-trap', row: 0, col: 1 });
  });

  it('keeps UI-specific failure prefixes outside the simulation command executor', () => {
    const state = createInitialGameState();

    expect(describePlayerPlacementResult(state, { type: 'place-room', row: 2, col: 2, room: 'treasury' }, { ok: false, reason: 'not-dug', message: 'Need dug earth for a Treasury.', events: [] }))
      .toBe('Treasury: Need dug earth for a Treasury.');
    expect(describePlayerPlacementResult(state, { type: 'place-trap', row: 2, col: 2, trap: 'spike-trap' }, { ok: false, reason: 'not-dug', message: 'Need dug earth for a Spike Trap.', events: [] }))
      .toBe('Spike Trap: Need dug earth for a Spike Trap.');
    expect(describePlayerPlacementResult(state, { type: 'place-creature', row: 0, col: 1, creature: 'rat' }, { ok: false, reason: 'rat-capacity-full', message: 'Need more lair space before stationing another rat.', events: [] }))
      .toBe('Need more lair space. Rats: 0/2.');
  });
});
