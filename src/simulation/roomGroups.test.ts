import { describe, expect, it } from 'vitest';
import type { RoomGrid } from '../gameLogic';
import { createInitialGameState } from './state';
import { countConnectedRoomGroups, getConnectedRoomGroup, getConnectedRoomGroups, getProspectiveRoomGroupSize } from './roomGroups';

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

  it('enumerates mixed room kinds in row-major order with sorted tiles', () => {
    const rooms = [
      ['treasury', 'lair', null, 'lair'],
      ['treasury', 'lair', 'lair', null],
    ] satisfies RoomGrid;
    const before = structuredClone(rooms);
    const groups = getConnectedRoomGroups(rooms);
    expect(groups).toEqual([
      { room: 'treasury', size: 2, tiles: [{ row: 0, col: 0 }, { row: 1, col: 0 }] },
      { room: 'lair', size: 3, tiles: [{ row: 0, col: 1 }, { row: 1, col: 1 }, { row: 1, col: 2 }] },
      { room: 'lair', size: 1, tiles: [{ row: 0, col: 3 }] },
    ]);
    expect(getConnectedRoomGroups(rooms, 'lair')).toEqual(groups.slice(1));
    for (const group of groups) {
      for (const tile of group.tiles) expect(getConnectedRoomGroup(rooms, tile)).toEqual(group);
    }
    expect(countConnectedRoomGroups(rooms, 'lair', 2)).toBe(1);
    expect(rooms).toEqual(before);
  });

  it('counts a footprint touched on multiple sides only once in a nonmutating preview', () => {
    const rooms = [['lair', 'lair', 'lair'], ['lair', null, 'lair']] satisfies RoomGrid;
    const before = structuredClone(rooms);
    expect(getProspectiveRoomGroupSize(rooms, { row: 1, col: 1 }, 'lair')).toBe(6);
    expect(rooms).toEqual(before);
  });

  it('handles empty, uneven, missing and occupied cells without inventing connections', () => {
    const rooms = [['lair'], [], ['treasury', null]] satisfies RoomGrid;
    expect(getConnectedRoomGroups([])).toEqual([]);
    expect(getConnectedRoomGroups(rooms).map(group => group.size)).toEqual([1, 1]);
    for (const point of [{ row: -1, col: 0 }, { row: 0, col: -1 }, { row: 3, col: 0 }, { row: 1, col: 0 }]) {
      expect(getConnectedRoomGroup(rooms, point)).toBeNull();
      expect(getProspectiveRoomGroupSize(rooms, point, 'lair')).toBe(0);
    }
    expect(getProspectiveRoomGroupSize(rooms, { row: 0, col: 0 }, 'treasury')).toBe(0);
    expect(getProspectiveRoomGroupSize(rooms, { row: 2, col: 1 }, 'lair')).toBe(1);
  });
});
