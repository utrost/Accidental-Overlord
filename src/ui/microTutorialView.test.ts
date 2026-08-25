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

  it('turns wave-1 guidance into the next digging/materials lesson', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 1;
    state.resources = { loot: 12, materials: 1, rumor: 3 };

    expect(createMicroTutorialView(state)).toEqual({
      title: 'Next prep: learn digging for Materials',
      steps: [
        '1. Press D and dig one adjacent rock tile off the existing corridor.',
        '2. Watch Loot drop by 1, Materials rise by 2, and Rumor rise by 1.',
        '3. Press SPACE twice only after you can explain what changed.',
      ],
    });
  });

  it('uses compact touch labels for the next digging/materials lesson', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 1;

    expect(createMicroTutorialView(state, { compact: true })).toEqual({
      title: 'Next prep: learn digging for Materials',
      steps: [
        '1. Tap DIG and carve one adjacent rock tile off the existing corridor.',
        '2. Watch Loot drop by 1, Materials rise by 2, and Rumor rise by 1.',
        '3. Tap WAVE twice only after you can explain what changed.',
      ],
    });
  });

  it('turns wave-2 guidance into the first Treasury/Thief setup', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 2;

    expect(createMicroTutorialView(state)).toEqual({
      title: 'Next prep: show the Thief one shiny mistake',
      steps: [
        '1. Press T and build one reachable Treasury on a defended dug side tile.',
        '2. Keep Loot bait small; this lesson is about what a Thief targets, not getting rich.',
        '3. Press SPACE twice and watch whether the Thief steals, flees, or gets stopped.',
      ],
    });
  });

  it('turns wave-3 guidance into Lair support instead of a route-screen recipe', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 3;

    expect(createMicroTutorialView(state)).toEqual({
      title: 'Next prep: make defenders replaceable',
      steps: [
        '1. Press L and add one connected Lair bed near the defended route.',
        '2. Press R only if the Lair summary says there is an open rat bed.',
        '3. The next wave is two Fighters; learn whether support beats clutter.',
      ],
    });
  });

  it('turns wave-4 guidance into Trap/Scout counterplay', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 4;

    expect(createMicroTutorialView(state)).toEqual({
      title: 'Next prep: make the Scout reveal trap counterplay',
      steps: [
        '1. Press S and arm one reachable Spike Trap on the obvious route.',
        '2. Put a rat or Guard Zone close enough that the Scout is not just a free disarm.',
        '3. Start wave 5 and watch for DISARM, FIRED, or REARM cues.',
      ],
    });
  });

  it('adds new wave-5 Door lesson guidance', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 5;

    expect(createMicroTutorialView(state)).toEqual({
      title: 'Next prep: make one Door a delay',
      steps: [
        '1. Press B and place one Door on a redundant plain corridor, never the only Turnip path.',
        '2. Use the preview: it should say the Turnip route stays reachable.',
        '3. Start wave 6 and watch the veteran Fighter open or route around it.',
      ],
    });
  });

  it('adds new wave-6 Inspector lesson guidance', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 6;

    expect(createMicroTutorialView(state)).toEqual({
      title: 'Next prep: prepare for paperwork',
      steps: [
        '1. Inspect rooms, traps, and Guard Zones as evidence the Inspector can file.',
        '2. Put at least one defender on the exit route, because filed paperwork still must escape.',
        '3. Start wave 7 and stop the Inspector before the citation becomes village Rumor.',
      ],
    });
  });

  it('uses compact touch labels for Door and Inspector prep', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';

    state.wave = 5;
    expect(createMicroTutorialView(state, { compact: true }).steps).toEqual([
      '1. Tap DOOR and place one Door on a redundant plain corridor, never the only Turnip path.',
      '2. Use the preview: it should say the Turnip route stays reachable.',
      '3. Tap WAVE twice and watch the veteran Fighter open or route around it.',
    ]);

    state.wave = 6;
    expect(createMicroTutorialView(state, { compact: true }).steps).toEqual([
      '1. Tap existing rooms, traps, and Guard Zones to read Inspector evidence.',
      '2. Tap RAT or GUARD on the exit route, because filed paperwork still must escape.',
      '3. Tap WAVE twice and stop the Inspector before the citation becomes village Rumor.',
    ]);
  });
});
