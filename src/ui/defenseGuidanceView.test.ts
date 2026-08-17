import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../simulation/state';
import { createDefenseGuidanceView } from './defenseGuidanceView';

describe('defense guidance view', () => {
  it('stays quiet before the player has resolved the first wave', () => {
    const state = createInitialGameState();

    expect(createDefenseGuidanceView(state)).toBe('');
  });

  it('turns the staged dogfood recipe into a short wave-1 reinforcement hint', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 1;

    expect(createDefenseGuidanceView(state)).toBe('Hint: Wave 2 needs depth — dig a small side spur, add a Lair bed, then place traps before spending all Loot on rats.');
  });

  it('names the next-wave scout risk after wave 2', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 2;

    expect(createDefenseGuidanceView(state)).toBe('Hint: Wave 3 can bring Scouts — guard trap approaches and add another Lair so replacement rats fit.');
  });

  it('points wave-4 prep toward a route screen instead of isolated upgrades', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 3;

    expect(createDefenseGuidanceView(state)).toBe('Hint: Wave 4 rewards a sacrificial route screen — use Tile actions to find RAT/GUARD spots on the main approach, not only distant rooms.');
  });

  it('points final prep toward rearmed traps and late depth', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 4;

    expect(createDefenseGuidanceView(state)).toBe('Hint: Final hold — use Tile actions: REARM/RAT/LAIR, then start only after traps, route screen, and beds are ready.');
  });
});
