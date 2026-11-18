import { describe, expect, it } from 'vitest';
import { calculateRoomWaveRumor, getRatCapacity, type GridPoint, type RoomKind } from '../gameLogic';
import { createPlacementAffordanceView } from '../ui/placementAffordanceView';
import { createRoomIdentityFocusView } from '../ui/roomIdentityView';
import { applyGameCommand } from './commands';
import { createMonsterAttractionView } from './monsterAttraction';
import { countConnectedRoomGroups, getConnectedRoomGroup, getProspectiveRoomGroupSize } from './roomGroups';
import { createInitialGameState } from './state';

const layouts = [
  { name: 'isolated top-edge tile', existing: [], at: [0, 1], size: 1, bonuses: 0, capacity: 3, pressure: 1, attraction: 2 },
  { name: 'joining isolated rooms', existing: [[0, 1], [0, 3]], at: [0, 2], size: 3, bonuses: 1, capacity: 6, pressure: 4, attraction: 7 },
  { name: 'extending an existing footprint', existing: [[0, 1], [0, 2]], at: [0, 3], size: 3, bonuses: 1, capacity: 6, pressure: 4, attraction: 7 },
  { name: 'bridging two bonused footprints', existing: [[0, 1], [0, 2], [0, 4], [0, 5]], at: [0, 3], size: 5, bonuses: 1, capacity: 8, pressure: 6, attraction: 11 },
  { name: 'bridging three bonused footprints', existing: [[0, 0], [0, 1], [2, 1], [3, 1], [1, 2], [1, 3]], at: [1, 1], size: 7, bonuses: 1, capacity: 10, pressure: 8, attraction: 15 },
  { name: 'bottom-right edge with a diagonal separate room', existing: [[19, 18], [18, 17]], at: [19, 19], size: 2, bonuses: 1, capacity: 6, pressure: 4, attraction: 7 },
];

describe.each<RoomKind>(['lair', 'treasury'])('%s room consumers', room => {
  it.each(layouts)('agree for $name', layout => {
    const state = createInitialGameState();
    state.resources.materials = 20;
    for (const [row, col] of layout.existing) {
      state.rooms[row][col] = room;
      state.tiles[row][col].kind = 'dug';
    }
    const point: GridPoint = { row: layout.at[0], col: layout.at[1] };
    state.tiles[point.row][point.col].kind = 'dug';
    const before = structuredClone(state);
    expect(getProspectiveRoomGroupSize(state.rooms, point, room)).toBe(layout.size);
    const preview = createPlacementAffordanceView(state, { type: 'place-room', ...point, room }).message;
    expect(preview)
      .toContain(layout.size === 1 ? 'single tile' : `${layout.size} connected tiles`);
    if (layout.size >= 2) expect(preview).toContain(room === 'lair' ? 'with +1 footprint capacity bonus' : 'with +1 vault pressure bonus');
    expect(state).toEqual(before);

    const built = applyGameCommand(state, { type: 'place-room', ...point, room });
    expect(built.ok).toBe(true);
    expect(getConnectedRoomGroup(state.rooms, point)?.size).toBe(layout.size);
    expect(countConnectedRoomGroups(state.rooms, room, 2)).toBe(layout.bonuses);
    const focus = createRoomIdentityFocusView(state, point)!;
    expect(focus.message).toContain(`${layout.size} connected tile`);
    if (room === 'lair') {
      expect(getRatCapacity(state.rooms)).toBe(layout.capacity);
      expect(createMonsterAttractionView(state).score).toBe(layout.attraction);
      expect(built.message).toContain(`Rat capacity now ${layout.capacity}.`);
      expect(focus.message).toContain(`total rat capacity ${layout.capacity}.`);
    } else {
      expect(calculateRoomWaveRumor(state.rooms)).toBe(layout.pressure);
      expect(createMonsterAttractionView(state).score).toBe(layout.existing.length + 1);
      expect(built.message).toContain(`+${layout.size + (layout.size >= 2 ? 1 : 0)} Rumor pressure`);
    }
  });

  it('preserves the loss of excess footprint bonuses when three rooms merge', () => {
    const state = createInitialGameState();
    for (const [row, col] of layouts[4].existing) state.rooms[row][col] = room;
    expect(room === 'lair' ? getRatCapacity(state.rooms) : calculateRoomWaveRumor(state.rooms)).toBe(room === 'lair' ? 11 : 9);
    state.rooms[1][1] = room;
    expect(room === 'lair' ? getRatCapacity(state.rooms) : calculateRoomWaveRumor(state.rooms)).toBe(room === 'lair' ? 10 : 8);
  });
});
