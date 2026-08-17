import { describe, expect, it } from 'vitest';
import { createPostWaveDialogueLines } from '../ui/postWaveDialogueView';
import { createDogfoodScenarioState, resolveDogfoodScenarioId } from './dogfoodScenarios';

describe('dogfood scenario launch states', () => {
  it('resolves only explicit route-screen and final-hold dogfood query parameters', () => {
    expect(resolveDogfoodScenarioId('?dogfood=route-screen')).toBe('route-screen');
    expect(resolveDogfoodScenarioId('?dogfood=final-hold')).toBe('final-hold');
    expect(resolveDogfoodScenarioId('?dogfood=unknown')).toBeUndefined();
    expect(resolveDogfoodScenarioId('')).toBeUndefined();
  });

  it('starts the route-screen dogfood scenario at wave-3 complete with contextual planning copy visible', () => {
    const state = createDogfoodScenarioState('route-screen');

    expect(state).toMatchObject({ phase: 'wave-complete', wave: 3 });
    expect(state.heartHp).toBeGreaterThan(0);
    expect(state.creatures.length).toBeGreaterThanOrEqual(4);

    const compactLines = createPostWaveDialogueLines(state, { compact: true });
    expect(compactLines).toContain('Next prep: make a sacrificial route screen');
    expect(compactLines).toContain('1. Tap INFO/PAN and inspect the main Turnip route; use Tile actions to find RAT/GUARD approach spots.');
  });

  it('starts the final-hold dogfood scenario at wave-4 complete with rearm/lair planning copy visible', () => {
    const state = createDogfoodScenarioState('final-hold');

    expect(state).toMatchObject({ phase: 'wave-complete', wave: 4 });
    expect(state.heartHp).toBeGreaterThan(0);
    expect(state.traps.flat().some(trap => trap?.usesRemaining === 0)).toBe(true);

    const compactLines = createPostWaveDialogueLines(state, { compact: true });
    expect(compactLines).toContain('Next prep: final hold checklist');
    expect(compactLines).toContain('1. Tap TRAP on fired traps, or use Tile actions: REARM, before WAVE.');
    expect(compactLines).toContain('3. Tap RAT for fresh rats on the Turnip route; tap WAVE twice only after screen and traps are ready.');
  });
});
