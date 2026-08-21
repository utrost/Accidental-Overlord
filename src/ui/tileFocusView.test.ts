import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../simulation/state';
import { createTileFocusView } from './tileFocusView';

describe('createTileFocusView', () => {
  it('describes rock as diggable corridor material', () => {
    const state = createInitialGameState();

    expect(createTileFocusView(state, { row: 5, col: 5 }).message)
      .toBe('Rock: dig to extend the corridor.');
  });

  it('marks the current Turnip Box route as a narrow choke', () => {
    const state = createInitialGameState();

    expect(createTileFocusView(state, { row: 0, col: 5 }).message)
      .toBe('Dug corridor: narrow choke on the current Turnip Box route; 1 rat can engage here.');
  });

  it('marks wider junctions as better engagement tiles', () => {
    const state = createInitialGameState();
    state.tiles[1][5] = { row: 1, col: 5, kind: 'dug' };

    expect(createTileFocusView(state, { row: 0, col: 5 }).message)
      .toBe('Dug corridor: wider junction on the current Turnip Box route; up to 2 rats can engage here.');
  });

  it('surfaces treasury loot risk before waves start', () => {
    const state = createInitialGameState();
    state.tiles[1][0] = { row: 1, col: 0, kind: 'dug' };
    state.tiles[1][1] = { row: 1, col: 1, kind: 'dug' };
    state.rooms[1][0] = 'treasury';
    state.rooms[1][1] = 'treasury';
    state.resources.loot = 7;

    expect(createTileFocusView(state, { row: 1, col: 0 }).message)
      .toBe('Treasury vault: 2 connected tiles, 2 entrances; +2 base Rumor +1 connected-vault pressure at wave start; 7 Loot at risk. This reads as one room, not isolated floor paint.');
  });

  it('explains that isolated Treasury tiles have no footprint bonus yet', () => {
    const state = createInitialGameState();
    state.tiles[1][0] = { row: 1, col: 0, kind: 'dug' };
    state.rooms[1][0] = 'treasury';
    state.resources.loot = 7;

    expect(createTileFocusView(state, { row: 1, col: 0 }).message)
      .toBe('Treasury vault: 1 connected tile, 1 entrance; +1 Rumor at wave start; 7 Loot at risk. This reads as one room, not isolated floor paint.');
  });

  it('surfaces lair footprint capacity and connected-room bonus', () => {
    const state = createInitialGameState();
    state.tiles[1][0] = { row: 1, col: 0, kind: 'dug' };
    state.tiles[1][1] = { row: 1, col: 1, kind: 'dug' };
    state.rooms[1][0] = 'lair';
    state.rooms[1][1] = 'lair';

    expect(createTileFocusView(state, { row: 1, col: 0 }).message)
      .toBe('Lair burrow: 2 connected tiles, 2 entrances; beds 0 occupied / 2 open; +2 base rat capacity +1 connected-burrow bonus; total rat capacity 5. Rats and goblins treat this footprint as one habitat.');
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

  it('surfaces guard-zone assignment capacity', () => {
    const state = createInitialGameState();
    const zone = { row: 0, col: 1, radius: 3, capacity: 1 };
    state.guardZones[0][1] = zone;
    state.creatures = [
      { id: 'rat-1', kind: 'rat', row: 0, col: 2, hp: 3, cooldown: 0, home: zone },
    ];

    expect(createTileFocusView(state, { row: 0, col: 1 }).message)
      .toBe('Guard Zone 0,1: 1/1 assigned (full; new rats choose another zone or stay unguarded); radius 3.');
  });

  it('describes closed and open Doors as route valves', () => {
    const state = createInitialGameState();
    state.doors[10][8] = { state: 'closed' };

    expect(createTileFocusView(state, { row: 10, col: 8 }).message).toContain('Closed Door: blocks most heroes; thieves and wave-4 veteran fighters can open it');

    state.doors[10][8] = { state: 'open' };
    expect(createTileFocusView(state, { row: 10, col: 8 }).message).toContain('Open Door: passable until the wave ends');
  });

  it('returns a highlight color with every message', () => {
    const state = createInitialGameState();

    expect(createTileFocusView(state, { row: 5, col: 5 }).highlightColor).toBe(0xffe27a);
  });
});
