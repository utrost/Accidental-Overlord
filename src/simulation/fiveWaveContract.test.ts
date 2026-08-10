import { describe, expect, it } from 'vitest';
import { createFiveWaveScenarioContract } from './fiveWaveContract';

describe('five-wave scenario contract', () => {
  it('defines the short-run arc as setup, first specialist, combined pressure, climax, and final hold', () => {
    const contract = createFiveWaveScenarioContract();

    expect(contract.steps.map(step => step.label)).toEqual([
      'setup',
      'first thief pressure',
      'combined specialist pressure',
      'climax pressure',
      'final hold',
    ]);
    expect(contract.steps).toHaveLength(5);
    expect(contract.steps.map(step => step.wave)).toEqual([1, 2, 3, 4, 5]);
    expect(contract.steps.map(step => step.plan.heroKinds)).toEqual([
      ['fighter', 'fighter', 'fighter'],
      ['fighter', 'fighter', 'fighter', 'fighter', 'thief'],
      ['fighter', 'fighter', 'fighter', 'fighter', 'fighter', 'scout', 'thief'],
      ['fighter', 'fighter', 'fighter', 'fighter', 'fighter', 'fighter', 'scout', 'thief', 'thief'],
      ['fighter', 'fighter', 'fighter', 'fighter', 'fighter', 'fighter', 'scout', 'scout', 'thief', 'thief'],
    ]);
    expect(contract.eliteDecision).toBe('defer-boss-until-five-wave-contract-is-playable');
  });

  it('keeps wave pressure monotonically escalating through the final hold', () => {
    const contract = createFiveWaveScenarioContract();

    expect(contract.steps.map(step => step.plan.heroesToSpawn)).toEqual([3, 5, 7, 9, 10]);
    expect(contract.steps.map(step => step.pressure)).toEqual([
      { rumor: 0, reachableTreasuryCount: 0, reachableArmedTrapCount: 0 },
      { rumor: 5, reachableTreasuryCount: 1, reachableArmedTrapCount: 0 },
      { rumor: 10, reachableTreasuryCount: 1, reachableArmedTrapCount: 1 },
      { rumor: 15, reachableTreasuryCount: 2, reachableArmedTrapCount: 1 },
      { rumor: 20, reachableTreasuryCount: 2, reachableArmedTrapCount: 2 },
    ]);
  });
});
