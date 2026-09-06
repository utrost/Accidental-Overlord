import { describe, expect, it } from 'vitest';
import { createHoldTwentyWavePlan, holdTwentyMilestoneForCompletedWave, holdTwentyWaveNumbers } from './holdTwentyChallenge';

describe('hold-20 challenge contract', () => {
  it('defines exactly twenty deterministic challenge waves', () => {
    expect(holdTwentyWaveNumbers).toEqual(Array.from({ length: 20 }, (_, index) => index + 1));

    expect(createHoldTwentyWavePlan(0)).toBeNull();
    expect(createHoldTwentyWavePlan(21)).toBeNull();
  });

  it('stages the twenty waves from forgiving recap to finale pressure without a boss', () => {
    expect(createHoldTwentyWavePlan(1)).toMatchObject({
      wave: 1,
      stage: 'chapter-one-recap',
      heroKinds: ['fighter', 'thief'],
      milestoneAfter: null,
    });
    expect(createHoldTwentyWavePlan(5)).toMatchObject({
      wave: 5,
      stage: 'chapter-one-recap',
      heroKinds: ['fighter', 'thief', 'scout', 'inspector'],
      milestoneAfter: 5,
    });
    expect(createHoldTwentyWavePlan(10)).toMatchObject({
      wave: 10,
      stage: 'maintenance-pressure',
      heroKinds: ['fighter', 'thief', 'scout', 'inspector', 'fighter'],
      milestoneAfter: 10,
    });
    expect(createHoldTwentyWavePlan(15)).toMatchObject({
      wave: 15,
      stage: 'rumor-paperwork-pressure',
      heroKinds: ['inspector', 'fighter', 'thief', 'scout', 'inspector'],
      milestoneAfter: 15,
    });
    expect(createHoldTwentyWavePlan(20)).toMatchObject({
      wave: 20,
      stage: 'finale-pressure',
      heroKinds: ['fighter', 'thief', 'scout', 'inspector', 'fighter', 'thief'],
      milestoneAfter: 20,
      boss: null,
    });
  });

  it('returns short milestone cards every five waves', () => {
    expect(holdTwentyMilestoneForCompletedWave(4)).toBeNull();
    expect(holdTwentyMilestoneForCompletedWave(5)).toEqual({
      completedWave: 5,
      title: 'Complaint received',
      body: 'Jan has been informed that his cellar now has hours. Continue without opening a shop.',
      terminal: false,
    });
    expect(holdTwentyMilestoneForCompletedWave(10)).toMatchObject({ completedWave: 10, terminal: false });
    expect(holdTwentyMilestoneForCompletedWave(15)).toMatchObject({ completedWave: 15, terminal: false });
    expect(holdTwentyMilestoneForCompletedWave(20)).toEqual({
      completedWave: 20,
      title: 'Twenty held, unfortunately',
      body: 'The cellar survived twenty waves without becoming a 100-wave chronicle. Jan remains legally confused.',
      terminal: true,
    });
  });
});
