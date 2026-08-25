import { describe, expect, it } from 'vitest';
import { createTutorialWavePlan, getTutorialWaveLesson } from './tutorialWavePlan';

describe('tutorial wave plan', () => {
  it('introduces one primary mechanic at a time with small readable waves', () => {
    const plans = [1, 2, 3, 4, 5, 6, 7].map(wave => createTutorialWavePlan(wave));

    expect(plans.map(plan => plan?.lesson.concept)).toEqual([
      'fighter-rat-fight',
      'digging-materials',
      'thief-treasury',
      'lair-support',
      'trap-scout',
      'door-breach',
      'inspector-evidence',
    ]);
    expect(plans.map(plan => plan?.heroKinds)).toEqual([
      ['fighter'],
      ['fighter'],
      ['thief'],
      ['fighter', 'fighter'],
      ['scout'],
      ['fighter'],
      ['inspector'],
    ]);
    expect(plans.every(plan => plan !== null && plan.heroesToSpawn <= 2)).toBe(true);
  });

  it('keeps explicit teaching copy for motivation, player lesson, and unlock gate', () => {
    expect(getTutorialWaveLesson(1)).toMatchObject({
      concept: 'fighter-rat-fight',
      title: 'Lesson 1: one confused Fighter',
      motivation: 'He thinks Jan Janssen is guarding a relic chest. It is turnips.',
      playerLesson: 'One rat on the route can stop one idiot with a sword.',
      unlocksAfter: ['dig'],
    });
    expect(getTutorialWaveLesson(7)).toMatchObject({
      concept: 'inspector-evidence',
      title: 'Lesson 7: the Inspector has paperwork',
      motivation: 'Jan wrote labels on rooms and accidentally created evidence.',
      playerLesson: 'Inspectors care about Jan\'s rooms, traps, and Guard Zones as evidence before they escape with Rumor.',
      unlocksAfter: [],
    });
  });

  it('hands later waves back to the freeform wave planner', () => {
    expect(createTutorialWavePlan(8)).toBeNull();
    expect(getTutorialWaveLesson(8)).toBeNull();
  });
});
