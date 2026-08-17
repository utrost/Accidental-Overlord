import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../simulation/state';
import { createMicroTutorialView } from './microTutorialView';

describe('micro tutorial view', () => {
  it('stays quiet outside wave-complete planning', () => {
    const state = createInitialGameState();
    state.phase = 'preparing';
    state.wave = 1;

    expect(createMicroTutorialView(state)).toEqual({ title: '', steps: [] });
  });

  it('turns wave-1 guidance into concrete next actions with current costs', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 1;
    state.resources = { loot: 12, materials: 7, rumor: 5 };

    expect(createMicroTutorialView(state)).toEqual({
      title: 'Next prep: build wave-2 depth',
      steps: [
        '1. Press D and dig one side spur off the Turnip route for +2 Materials.',
        '2. Press L and spend 3 Materials on a Lair tile connected to the new spur.',
        '3. Press S and spend 2 Materials on a Spike Trap before buying every rat you can afford.',
      ],
    });
  });

  it('uses compact touch button labels instead of keyboard-only keys', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 1;
    state.resources = { loot: 12, materials: 7, rumor: 5 };

    expect(createMicroTutorialView(state, { compact: true })).toEqual({
      title: 'Next prep: build wave-2 depth',
      steps: [
        '1. Tap DIG and carve one side spur off the Turnip route for +2 Materials.',
        '2. Tap LAIR, then spend 3 Materials on a connected Lair tile.',
        '3. Tap TRAP and spend 2 Materials on a Spike Trap before buying every rat you can afford.',
      ],
    });
  });

  it('warns when the player cannot afford the recommended wave-1 Lair and trap yet', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 1;
    state.resources = { loot: 12, materials: 2, rumor: 5 };

    expect(createMicroTutorialView(state).steps).toContain('Materials are tight: dig before building so the Lair + Spike Trap plan reaches 5 Materials.');
  });

  it('uses existing trap and lair state to choose the wave-2 scout counterplay prompt', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 2;
    state.rooms[9][10] = 'lair';
    state.traps[3][10] = { kind: 'spike-trap', usesRemaining: 0 };

    expect(createMicroTutorialView(state)).toEqual({
      title: 'Next prep: prepare for Scouts',
      steps: [
        '1. Press S on fired Spike Traps to rearm them before starting wave 3.',
        '2. Press G near the trap approach so rats answer Scouts before they disarm everything.',
        '3. Add another connected Lair bed if replacement rats have no open bed.',
      ],
    });
  });

  it('turns wave-3 guidance into a stronger route-screen prompt', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 3;

    expect(createMicroTutorialView(state)).toEqual({
      title: 'Next prep: make a sacrificial route screen',
      steps: [
        '1. Press P and hover the main Turnip route; use Tile actions to find RAT/GUARD approach spots.',
        '2. Press D for a short bend or side pocket, then R to station rats directly on that approach.',
        '3. Press G if the route tile offers GUARD; the screen works best with home territory.',
      ],
    });
  });

  it('turns wave-4 guidance into final-hold chores', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 4;

    expect(createMicroTutorialView(state)).toEqual({
      title: 'Next prep: final hold checklist',
      steps: [
        '1. Press S on fired traps, or use Tile actions: REARM, before SPACE.',
        '2. Press D/L to add connected Lair depth if Tile actions offers LAIR on dug side tiles.',
        '3. Press R for fresh rats on the Turnip route; start only after the screen and traps are ready.',
      ],
    });
  });

  it('uses compact tile-action labels for route-screen and final-hold prep', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';

    state.wave = 3;
    expect(createMicroTutorialView(state, { compact: true }).steps).toEqual([
      '1. Tap INFO/PAN and inspect the main Turnip route; use Tile actions to find RAT/GUARD approach spots.',
      '2. Tap DIG for a short bend or side pocket, then tap RAT directly on that approach.',
      '3. Tap GUARD if the route tile offers it; the screen works best with home territory.',
    ]);

    state.wave = 4;
    expect(createMicroTutorialView(state, { compact: true }).steps).toEqual([
      '1. Tap TRAP on fired traps, or use Tile actions: REARM, before WAVE.',
      '2. Tap DIG/LAIR to add connected Lair depth if Tile actions offers LAIR on dug side tiles.',
      '3. Tap RAT for fresh rats on the Turnip route; tap WAVE twice only after screen and traps are ready.',
    ]);
  });
});
