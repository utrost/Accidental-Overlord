import { describe, expect, it } from 'vitest';
import { roomDefinitions } from '../content/rooms';
import { trapDefinitions } from '../content/traps';
import { createInitialGameState } from '../simulation/state';
import { createPlacementAffordanceView } from './placementAffordanceView';

describe('createPlacementAffordanceView', () => {
  it('previews a valid dig action with exact economy effects', () => {
    const state = createInitialGameState();

    const view = createPlacementAffordanceView(state, { type: 'dig', row: 1, col: 0 });

    expect(view).toEqual({
      message: 'Dig preview: tap to carve rock. -1 Loot, +2 Materials, +1 Rumor.',
      highlightColor: 0x7fd17f,
    });
  });

  it('explains invalid dig clicks before the player taps', () => {
    const state = createInitialGameState();

    expect(createPlacementAffordanceView(state, { type: 'dig', row: 5, col: 5 }).message)
      .toBe('Dig preview: Dig from an existing corridor or room.');
  });

  it('previews a valid seal action and explains protected Turnip route tiles', () => {
    const state = createInitialGameState();
    state.resources.materials = 2;

    expect(createPlacementAffordanceView(state, { type: 'seal', row: 10, col: 8 }).message)
      .toBe('Seal preview: tap to close corridor for 2 Materials. Turnip route remains open.');
    expect(createPlacementAffordanceView(state, { type: 'seal', row: 0, col: 1 }).message)
      .toBe('Seal preview: Turnip route must stay open.');
  });

  it('previews room build costs and reports contextual material shortages', () => {
    const state = createInitialGameState();
    state.resources.materials = roomDefinitions.lair.materialCost - 1;

    expect(createPlacementAffordanceView(state, { type: 'place-room', row: 0, col: 1, room: 'lair' }).message)
      .toBe('Lair preview: Not enough Materials: need 3.');

    state.resources.materials = roomDefinitions.lair.materialCost;
    expect(createPlacementAffordanceView(state, { type: 'place-room', row: 0, col: 1, room: 'lair' }).message)
      .toBe('Lair preview: single tile adds +1 rat capacity; connect another Lair to unlock a +1 footprint bonus. Build for 3 Materials.');
  });

  it('previews when room placement would complete a connected footprint bonus', () => {
    const state = createInitialGameState();
    state.resources.materials = roomDefinitions.lair.materialCost;
    state.rooms[0][2] = 'lair';

    expect(createPlacementAffordanceView(state, { type: 'place-room', row: 0, col: 1, room: 'lair' }).message)
      .toBe('Lair preview: extends footprint to 2 connected tiles and unlocks +1 capacity bonus. Build for 3 Materials.');
  });

  it('previews connected Treasury footprints as extra wave pressure', () => {
    const state = createInitialGameState();
    state.resources.materials = roomDefinitions.treasury.materialCost;
    state.rooms[0][2] = 'treasury';

    expect(createPlacementAffordanceView(state, { type: 'place-room', row: 0, col: 1, room: 'treasury' }).message)
      .toBe('Treasury preview: extends footprint to 2 connected tiles and unlocks +1 vault pressure bonus. Build for 4 Materials.');
  });

  it('names wrong-terrain placement failures for the selected action', () => {
    const state = createInitialGameState();
    state.resources.materials = roomDefinitions.lair.materialCost;

    expect(createPlacementAffordanceView(state, { type: 'place-room', row: 2, col: 2, room: 'lair' }).message)
      .toBe('Lair preview: Need dug earth for a Lair.');
  });

  it('previews trap placement and fired-trap rearming through the same trap mode affordance', () => {
    const state = createInitialGameState();
    state.resources.materials = trapDefinitions['spike-trap'].materialCost;

    expect(createPlacementAffordanceView(state, { type: 'place-trap', row: 0, col: 1, trap: 'spike-trap' }).message)
      .toBe('Spike Trap preview: tap to arm for 2 Materials.');

    state.traps[0][1] = { kind: 'spike-trap', usesRemaining: 0 };
    state.resources.materials = 0;
    expect(createPlacementAffordanceView(state, { type: 'rearm-trap', row: 0, col: 1 }).message)
      .toBe('Spike Trap preview: Not enough Materials: need 1.');

    state.resources.materials = 1;
    expect(createPlacementAffordanceView(state, { type: 'rearm-trap', row: 0, col: 1 }).message)
      .toBe('Spike Trap preview: tap to rearm for 1 Material.');
  });

  it('keeps rat placement shortages concrete', () => {
    const state = createInitialGameState();
    state.resources.loot = 1;

    expect(createPlacementAffordanceView(state, { type: 'place-creature', row: 0, col: 1, creature: 'rat' }).message)
      .toBe('Rat preview: Not enough Loot: need 2.');
  });
});
