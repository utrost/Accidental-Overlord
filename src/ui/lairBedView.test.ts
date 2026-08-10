import { describe, expect, it } from 'vitest';
import { creatureDefinitions } from '../content/creatures';
import { createInitialGameState } from '../simulation/state';
import { createLairBedAssignmentView, createLairBedFocusView } from './lairBedView';

describe('lair bed readability view', () => {
  it('counts open guarded, open unguarded, and occupied Lair beds', () => {
    const state = createInitialGameState();
    state.rooms[0][1] = 'lair';
    state.rooms[0][2] = 'lair';
    state.rooms[0][3] = 'lair';
    state.guardZones[0][2] = { row: 0, col: 2, radius: 3, capacity: 1 };
    state.creatures = [
      { id: 'rat-1', kind: 'rat', row: 0, col: 1, hp: creatureDefinitions.rat.hp, cooldown: 0 },
    ];

    expect(createLairBedAssignmentView(state)).toEqual({
      summary: 'Lair beds: 1 occupied / 2 open — 2 guarded, 0 unguarded. Goblins prefer guarded open beds; rats use any open Lair.',
      labels: [
        { row: 0, col: 1, text: 'RAT BED', color: '#d7c1a3' },
        { row: 0, col: 2, text: 'GOB BED', color: '#9bd78e' },
        { row: 0, col: 3, text: 'GOB BED', color: '#9bd78e' },
      ],
    });
  });

  it('explains an occupied Lair bed on tile focus', () => {
    const state = createInitialGameState();
    state.rooms[0][1] = 'lair';
    state.creatures = [
      { id: 'rat-1', kind: 'rat', row: 0, col: 1, hp: creatureDefinitions.rat.hp, cooldown: 0 },
    ];

    expect(createLairBedFocusView(state, { row: 0, col: 1 }).message)
      .toBe('Bed: occupied by Rat rat-1. Passive arrivals need a free Lair tile.');
  });

  it('explains a guarded open Lair bed as preferred by goblins', () => {
    const state = createInitialGameState();
    state.rooms[0][1] = 'lair';
    state.guardZones[0][1] = { row: 0, col: 1, radius: 3, capacity: 1 };

    expect(createLairBedFocusView(state, { row: 0, col: 1 }).message)
      .toBe('Bed: open and guarded — Goblin Stabbers prefer this bed; rats can also arrive here.');
  });

  it('explains an unguarded open Lair bed as rat-friendly but not goblin-preferred', () => {
    const state = createInitialGameState();
    state.rooms[0][1] = 'lair';

    expect(createLairBedFocusView(state, { row: 0, col: 1 }).message)
      .toBe('Bed: open and unguarded — rats can arrive here; goblins prefer guarded Lair beds.');
  });
});
