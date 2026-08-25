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
    expect(compactLines).toContain('Next prep: make defenders replaceable');
    expect(compactLines).toContain('1. Tap LAIR and add one connected Lair bed near the defended route.');
  });

  it('starts the final-hold dogfood scenario at wave-4 complete with rearm/lair planning copy visible', () => {
    const state = createDogfoodScenarioState('final-hold');

    expect(state).toMatchObject({ phase: 'wave-complete', wave: 4 });
    expect(state.heartHp).toBeGreaterThan(0);
    expect(state.traps.flat().some(trap => trap?.usesRemaining === 0)).toBe(true);

    const compactLines = createPostWaveDialogueLines(state, { compact: true });
    expect(compactLines).toContain('Next prep: make the Scout reveal trap counterplay');
    expect(compactLines).toContain('1. Tap TRAP and arm one reachable Spike Trap on the obvious route.');
    expect(compactLines).toContain('3. Tap WAVE twice and watch for DISARM, FIRED, or REARM cues.');
  });
});
