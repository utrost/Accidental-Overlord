import { describe, expect, it } from 'vitest';
import { creatureDefinitions } from '../content/creatures';
import { roomDefinitions } from '../content/rooms';
import { trapDefinitions } from '../content/traps';
import { createInitialGameState, type GameState } from './state';
import { SEAL_MATERIAL_COST, validatePlacement, placementFailureMessages } from './placement';

function stateWithMaterials(materials: number): GameState {
  const state = createInitialGameState();
  state.resources.materials = materials;
  return state;
}

describe('placement validation', () => {
  it('allows digging rock when loot is available and blocks non-rock or unfunded digs', () => {
    const state = createInitialGameState();

    expect(validatePlacement(state, { type: 'dig', row: 1, col: 0 })).toEqual({ ok: true });
    expect(validatePlacement(state, { type: 'dig', row: 0, col: 0 })).toEqual({ ok: false, reason: 'not-rock' });

    state.resources.loot = 0;
    expect(validatePlacement(state, { type: 'dig', row: 1, col: 0 })).toEqual({ ok: false, reason: 'insufficient-loot' });
  });

  it('only allows digging rock adjacent to existing corridors, rooms, or the Turnip Box', () => {
    const state = createInitialGameState();

    expect(validatePlacement(state, { type: 'dig', row: 5, col: 5 })).toEqual({ ok: false, reason: 'not-adjacent-to-dungeon' });
    expect(validatePlacement(state, { type: 'dig', row: 1, col: 0 })).toEqual({ ok: true });

    state.tiles[5][4] = { row: 5, col: 4, kind: 'dug' };
    state.rooms[5][4] = 'treasury';
    expect(validatePlacement(state, { type: 'dig', row: 5, col: 5 })).toEqual({ ok: true });

    expect(validatePlacement(state, { type: 'dig', row: 10, col: 11 })).toEqual({ ok: true });
  });

  it('allows sealing redundant plain corridor tiles when materials are available', () => {
    const state = stateWithMaterials(SEAL_MATERIAL_COST);

    expect(validatePlacement(state, { type: 'seal', row: 10, col: 8 })).toEqual({ ok: true });
  });

  it('rejects sealing the only route from hero entry to the Turnip Box', () => {
    const state = stateWithMaterials(SEAL_MATERIAL_COST);

    expect(validatePlacement(state, { type: 'seal', row: 0, col: 1 })).toEqual({ ok: false, reason: 'turnip-route-blocked' });
  });

  it('rejects sealing occupied or built tiles and active-wave corridor edits', () => {
    const state = stateWithMaterials(SEAL_MATERIAL_COST);
    state.rooms[10][8] = 'lair';
    state.traps[10][9] = { kind: 'spike-trap', usesRemaining: 1 };
    state.guardZones[11][10] = { row: 11, col: 10, radius: 3, capacity: 1 };
    state.creatures.push({ id: 'rat-1', kind: 'rat', row: 0, col: 2, hp: 3, cooldown: 0 });

    expect(validatePlacement(state, { type: 'seal', row: 10, col: 8 })).toEqual({ ok: false, reason: 'room-already-present' });
    expect(validatePlacement(state, { type: 'seal', row: 10, col: 9 })).toEqual({ ok: false, reason: 'trap-already-present' });
    expect(validatePlacement(state, { type: 'seal', row: 11, col: 10 })).toEqual({ ok: false, reason: 'guard-zone-already-present' });
    expect(validatePlacement(state, { type: 'seal', row: 0, col: 2 })).toEqual({ ok: false, reason: 'creature-already-present' });

    state.rooms[10][8] = null;
    state.phase = 'wave-active';
    expect(validatePlacement(state, { type: 'seal', row: 10, col: 8 })).toEqual({ ok: false, reason: 'not-prep-phase' });
  });

  it('rejects sealing when materials are short or terrain is not a plain dug corridor', () => {
    const state = stateWithMaterials(SEAL_MATERIAL_COST - 1);

    expect(validatePlacement(state, { type: 'seal', row: 10, col: 8 })).toEqual({ ok: false, reason: 'insufficient-materials' });
    state.resources.materials = SEAL_MATERIAL_COST;
    expect(validatePlacement(state, { type: 'seal', row: 1, col: 0 })).toEqual({ ok: false, reason: 'not-dug' });
    expect(validatePlacement(state, { type: 'seal', row: 10, col: 10 })).toEqual({ ok: false, reason: 'heart-tile' });
  });

  it('validates room placement with specific failure reasons', () => {
    const state = stateWithMaterials(roomDefinitions.treasury.materialCost);

    expect(validatePlacement(state, { type: 'place-room', row: 0, col: 1, room: 'treasury' })).toEqual({ ok: true });
    expect(validatePlacement(state, { type: 'place-room', row: 2, col: 2, room: 'treasury' })).toEqual({ ok: false, reason: 'not-dug' });
    expect(validatePlacement(state, { type: 'place-room', row: 10, col: 10, room: 'treasury' })).toEqual({ ok: false, reason: 'heart-tile' });

    state.rooms[0][1] = 'lair';
    expect(validatePlacement(state, { type: 'place-room', row: 0, col: 1, room: 'treasury' })).toEqual({ ok: false, reason: 'room-already-present' });

    state.rooms[0][2] = null;
    state.resources.materials = roomDefinitions.treasury.materialCost - 1;
    expect(validatePlacement(state, { type: 'place-room', row: 0, col: 2, room: 'treasury' })).toEqual({ ok: false, reason: 'insufficient-materials' });
  });

  it('validates guard zone placement with specific failure reasons', () => {
    const state = stateWithMaterials(2);

    expect(validatePlacement(state, { type: 'place-guard-zone', row: 0, col: 1 })).toEqual({ ok: true });

    state.guardZones[0][1] = { row: 0, col: 1, radius: 3, capacity: 1 };
    expect(validatePlacement(state, { type: 'place-guard-zone', row: 0, col: 1 })).toEqual({ ok: false, reason: 'guard-zone-already-present' });

    expect(validatePlacement(state, { type: 'place-guard-zone', row: 2, col: 2 })).toEqual({ ok: false, reason: 'not-dug' });

    state.resources.materials = 1;
    expect(validatePlacement(state, { type: 'place-guard-zone', row: 0, col: 2 })).toEqual({ ok: false, reason: 'insufficient-materials' });
  });

  it('validates spike trap placement with duplicate and cost reasons', () => {
    const state = stateWithMaterials(trapDefinitions['spike-trap'].materialCost);

    expect(validatePlacement(state, { type: 'place-trap', row: 0, col: 1, trap: 'spike-trap' })).toEqual({ ok: true });
    expect(validatePlacement(state, { type: 'place-trap', row: 2, col: 2, trap: 'spike-trap' })).toEqual({ ok: false, reason: 'not-dug' });

    state.traps[0][1] = { kind: 'spike-trap', usesRemaining: 1 };
    expect(validatePlacement(state, { type: 'place-trap', row: 0, col: 1, trap: 'spike-trap' })).toEqual({ ok: false, reason: 'trap-already-present' });

    state.resources.materials = trapDefinitions['spike-trap'].materialCost - 1;
    expect(validatePlacement(state, { type: 'place-trap', row: 0, col: 2, trap: 'spike-trap' })).toEqual({ ok: false, reason: 'insufficient-materials' });
  });

  it('allows Door placement only on plain dug corridors with enough materials', () => {
    const state = stateWithMaterials(2);

    expect(validatePlacement(state, { type: 'place-door', row: 10, col: 8 })).toEqual({ ok: true });

    state.doors[10][8] = { state: 'closed' };
    expect(validatePlacement(state, { type: 'place-door', row: 10, col: 8 })).toEqual({ ok: false, reason: 'door-already-present' });

    state.doors[10][8] = null;
    state.resources.materials = 1;
    expect(validatePlacement(state, { type: 'place-door', row: 10, col: 9 })).toEqual({ ok: false, reason: 'insufficient-materials' });
    expect(validatePlacement(state, { type: 'place-door', row: 2, col: 2 })).toEqual({ ok: false, reason: 'not-dug' });
    expect(validatePlacement(state, { type: 'place-door', row: 10, col: 10 })).toEqual({ ok: false, reason: 'heart-tile' });
  });

  it('rejects Door placement on built, occupied, or only-route tiles', () => {
    const state = stateWithMaterials(2);
    state.rooms[10][8] = 'lair';
    state.traps[10][9] = { kind: 'spike-trap', usesRemaining: 1 };
    state.guardZones[11][10] = { row: 11, col: 10, radius: 3, capacity: 1 };
    state.creatures.push({ id: 'rat-1', kind: 'rat', row: 0, col: 2, hp: 3, cooldown: 0 });

    expect(validatePlacement(state, { type: 'place-door', row: 10, col: 8 })).toEqual({ ok: false, reason: 'room-already-present' });
    expect(validatePlacement(state, { type: 'place-door', row: 10, col: 9 })).toEqual({ ok: false, reason: 'trap-already-present' });
    expect(validatePlacement(state, { type: 'place-door', row: 11, col: 10 })).toEqual({ ok: false, reason: 'guard-zone-already-present' });
    expect(validatePlacement(state, { type: 'place-door', row: 0, col: 2 })).toEqual({ ok: false, reason: 'creature-already-present' });
    expect(validatePlacement(state, { type: 'place-door', row: 0, col: 1 })).toEqual({ ok: false, reason: 'turnip-route-blocked' });
  });

  it('validates rat placement against terrain, capacity, duplicates, and loot', () => {
    const state = createInitialGameState();

    expect(validatePlacement(state, { type: 'place-creature', row: 0, col: 1, creature: 'rat' })).toEqual({ ok: true });
    expect(validatePlacement(state, { type: 'place-creature', row: 10, col: 10, creature: 'rat' })).toEqual({ ok: true });
    expect(validatePlacement(state, { type: 'place-creature', row: 2, col: 2, creature: 'rat' })).toEqual({ ok: false, reason: 'not-dug' });

    state.creatures.push({ id: 'rat-1', kind: 'rat', row: 0, col: 1, hp: 2, cooldown: 0 });
    expect(validatePlacement(state, { type: 'place-creature', row: 0, col: 1, creature: 'rat' })).toEqual({ ok: false, reason: 'creature-already-present' });

    state.creatures.push({ id: 'rat-2', kind: 'rat', row: 0, col: 2, hp: 2, cooldown: 0 });
    expect(validatePlacement(state, { type: 'place-creature', row: 0, col: 3, creature: 'rat' })).toEqual({ ok: false, reason: 'rat-capacity-full' });

    state.creatures.pop();
    state.resources.loot = (creatureDefinitions.rat.cost.loot ?? 0) - 1;
    expect(validatePlacement(state, { type: 'place-creature', row: 0, col: 3, creature: 'rat' })).toEqual({ ok: false, reason: 'insufficient-loot' });
  });

  it('rejects direct goblin placement because goblins are passive-attraction only for now', () => {
    const state = createInitialGameState();

    expect(validatePlacement(state, { type: 'place-creature', row: 0, col: 1, creature: 'goblin' })).toEqual({ ok: false, reason: 'unsupported-creature' });
  });

  it('maps failure reasons to readable player messages', () => {
    expect(placementFailureMessages['not-dug']).toBe('Needs a dug tile.');
    expect(placementFailureMessages['not-adjacent-to-dungeon']).toContain('existing corridor or room');
    expect(placementFailureMessages['rat-capacity-full']).toContain('lair');
    expect(placementFailureMessages['unsupported-creature']).toContain('directly stationed');
  });
});
