import { describe, expect, it } from 'vitest';
import { creatureDefinitions } from '../content/creatures';
import { createInitialGameState } from '../simulation/state';
import { createRoomIdentityFocusView } from './roomIdentityView';

describe('room identity focus view', () => {
  it('frames connected Treasury tiles as one vault with entrances and pressure', () => {
    const state = createInitialGameState();
    state.tiles[5][5] = { row: 5, col: 5, kind: 'dug' };
    state.tiles[5][6] = { row: 5, col: 6, kind: 'dug' };
    state.tiles[5][7] = { row: 5, col: 7, kind: 'dug' };
    state.rooms[5][5] = 'treasury';
    state.rooms[5][6] = 'treasury';
    state.resources.loot = 7;

    expect(createRoomIdentityFocusView(state, { row: 5, col: 5 })).toEqual({
      message: 'Treasury vault: 2 connected tiles, 1 entrance; +2 base Rumor +1 connected-vault pressure at wave start; 7 Loot at risk. This reads as one room, not isolated floor paint.',
      highlightColor: 0xffd86b,
    });
  });

  it('frames connected Lair tiles as one habitat with bed occupancy and capacity', () => {
    const state = createInitialGameState();
    state.tiles[5][4] = { row: 5, col: 4, kind: 'dug' };
    state.tiles[5][5] = { row: 5, col: 5, kind: 'dug' };
    state.tiles[5][6] = { row: 5, col: 6, kind: 'dug' };
    state.tiles[5][7] = { row: 5, col: 7, kind: 'dug' };
    state.tiles[6][6] = { row: 6, col: 6, kind: 'dug' };
    state.rooms[5][5] = 'lair';
    state.rooms[5][6] = 'lair';
    state.rooms[5][7] = 'lair';
    state.creatures = [
      { id: 'rat-1', kind: 'rat', row: 5, col: 6, hp: creatureDefinitions.rat.hp, cooldown: 0 },
    ];

    expect(createRoomIdentityFocusView(state, { row: 5, col: 5 })).toEqual({
      message: 'Lair burrow: 3 connected tiles, 2 entrances; beds 1 occupied / 2 open; +3 base rat capacity +1 connected-burrow bonus; total rat capacity 6. Rats and goblins treat this footprint as one habitat.',
      highlightColor: 0x9bd78e,
    });
  });

  it('returns null when the focused tile is not part of a room', () => {
    const state = createInitialGameState();

    expect(createRoomIdentityFocusView(state, { row: 0, col: 1 })).toBeNull();
  });
});
