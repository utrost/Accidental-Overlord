import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../simulation/state';
import { createTileFocusView } from './tileFocusView';

describe('createTileFocusView', () => {
  it('describes rock as diggable corridor material', () => {
    const state = createInitialGameState();

    expect(createTileFocusView(state, { row: 5, col: 5 }).message)
      .toBe('Rock: dig to extend the corridor.');
  });

  it('marks the current Turnip Box route as the main path', () => {
    const state = createInitialGameState();

    expect(createTileFocusView(state, { row: 0, col: 5 }).message)
      .toBe('Dug corridor: on the current hero route to the Turnip Box.');
  });

  it('surfaces treasury loot risk before waves start', () => {
    const state = createInitialGameState();
    state.tiles[1][0] = { row: 1, col: 0, kind: 'dug' };
    state.rooms[1][0] = 'treasury';
    state.resources.loot = 7;

    expect(createTileFocusView(state, { row: 1, col: 0 }).message)
      .toBe('Treasury: 7 Loot at risk; attracts thieves.');
  });

  it('surfaces armed spike trap danger and scout counterplay', () => {
    const state = createInitialGameState();
    state.tiles[1][0] = { row: 1, col: 0, kind: 'dug' };
    state.traps[1][0] = { kind: 'spike-trap', usesRemaining: 1 };

    expect(createTileFocusView(state, { row: 1, col: 0 }).message)
      .toBe('Armed Spike Trap: hurts heroes; Scouts try to disarm it.');
  });

  it('surfaces fired spike trap rearm cost', () => {
    const state = createInitialGameState();
    state.tiles[1][0] = { row: 1, col: 0, kind: 'dug' };
    state.traps[1][0] = { kind: 'spike-trap', usesRemaining: 0 };

    expect(createTileFocusView(state, { row: 1, col: 0 }).message)
      .toBe('Fired Spike Trap: safe until rearmed for 1 Material.');
  });

  it('returns a highlight color with every message', () => {
    const state = createInitialGameState();

    expect(createTileFocusView(state, { row: 5, col: 5 }).highlightColor).toBe(0xffe27a);
  });
});
