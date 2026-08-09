import { describe, expect, it } from 'vitest';
import { createInitialGameState } from './state';
import { getConnectedRoomGroup } from './roomGroups';

describe('room group helpers', () => {
  it('finds only orthogonally connected rooms of the same kind', () => {
    const state = createInitialGameState();
    state.rooms[1][1] = 'treasury';
    state.rooms[1][2] = 'treasury';
    state.rooms[2][2] = 'lair';
    state.rooms[2][1] = 'treasury';
    state.rooms[2][3] = 'treasury';

    expect(getConnectedRoomGroup(state.rooms, { row: 1, col: 1 })).toEqual({
      room: 'treasury',
      size: 3,
      tiles: [
        { row: 1, col: 1 },
        { row: 1, col: 2 },
        { row: 2, col: 1 },
      ],
    });
  });

  it('returns null for non-room tiles', () => {
    const state = createInitialGameState();

    expect(getConnectedRoomGroup(state.rooms, { row: 0, col: 1 })).toBeNull();
  });
});
