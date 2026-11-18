import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../simulation/state';
import { createRoomComposition } from './roomComposition';

describe('connected room furnishings', () => {
  it('one shared storage anchor per group survives L shapes and joining tiles deterministically', () => {
    const state = createInitialGameState();
    for (const [r,c] of [[1,1],[1,2],[2,1],[1,4]]) state.rooms[r][c] = 'treasury';
    const roomsBefore = structuredClone(state.rooms);
    const a = createRoomComposition(state.rooms);
    expect(a.filter(tile => tile.feature === 'storage')).toHaveLength(2);
    expect(createRoomComposition(state.rooms)).toEqual(a);
    expect(state.rooms).toEqual(roomsBefore);
    state.rooms[1][3] = 'treasury';
    expect(createRoomComposition(state.rooms).filter(tile => tile.feature === 'storage')).toHaveLength(1);
  });
  it('keeps one real bed for every Lair tile and a single communal furnishing', () => {
    const state = createInitialGameState();
    for (const [r,c] of [[0,1],[0,2],[1,2]]) state.rooms[r][c] = 'lair';
    const plan = createRoomComposition(state.rooms);
    expect(plan).toHaveLength(3);
    expect(plan.every(tile => tile.feature === 'bed')).toBe(true);
    expect(plan.filter(tile => tile.communal)).toHaveLength(1);
  });
});
