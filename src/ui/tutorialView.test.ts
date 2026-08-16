import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../simulation/state';
import { createTutorialView } from './tutorialView';

describe('tutorial view model', () => {
  it('leaves the initial rat-placement briefing to the intro screen', () => {
    const state = createInitialGameState();

    expect(createTutorialView(state, 'dig')).toEqual({ intro: '', line: '' });
  });

  it('keeps compact first-run HUD prompts empty because the intro screen uses touch labels', () => {
    const state = createInitialGameState();

    expect(createTutorialView(state, 'dig', { compact: true })).toEqual({ intro: '', line: '' });
  });

  it('tells the player how to make Materials after placing a first rat', () => {
    const state = createInitialGameState();
    state.creatures = [{ id: 'rat-1', kind: 'rat', row: 0, col: 1, hp: 5, cooldown: 0 }];
    state.resources.loot = 16;

    const view = createTutorialView(state, 'rat');

    expect(view.intro).toBe('');
    expect(view.line).toBe('Tutorial: Need Materials for Guard/Trap/Rooms? Press D and click adjacent rock: -1 Loot, +2 Materials, +1 Rumor.');
  });

  it('points to the next structure once the player has materials and a rat', () => {
    const state = createInitialGameState();
    state.creatures = [{ id: 'rat-1', kind: 'rat', row: 0, col: 1, hp: 5, cooldown: 0 }];
    state.resources.loot = 15;
    state.resources.materials = 2;
    state.resources.rumor = 1;

    const view = createTutorialView(state, 'dig');

    expect(view.line).toBe('Tutorial: You have Materials. Press G for a Guard Zone or S for a Spike Trap, click a dug tile, then SPACE when ready.');
  });

  it('gets out of the way once the first wave has started', () => {
    const state = createInitialGameState();
    state.phase = 'wave-active';

    expect(createTutorialView(state, 'dig')).toEqual({ intro: '', line: '' });
  });
});
