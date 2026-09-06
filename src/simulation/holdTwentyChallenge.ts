import type { HeroKind } from '../gameLogic';

export type HoldTwentyStage =
  | 'chapter-one-recap'
  | 'maintenance-pressure'
  | 'rumor-paperwork-pressure'
  | 'finale-pressure';

export type HoldTwentyWavePlan = {
  wave: number;
  stage: HoldTwentyStage;
  heroKinds: HeroKind[];
  heroesToSpawn: number;
  milestoneAfter: 5 | 10 | 15 | 20 | null;
  boss: null;
};

export type HoldTwentyMilestone = {
  completedWave: 5 | 10 | 15 | 20;
  title: string;
  body: string;
  terminal: boolean;
};

export const holdTwentyWaveNumbers = Array.from({ length: 20 }, (_, index) => index + 1);

const holdTwentyHeroKinds: Record<number, HeroKind[]> = {
  1: ['fighter', 'thief'],
  2: ['fighter', 'scout'],
  3: ['fighter', 'thief', 'scout'],
  4: ['inspector', 'fighter', 'thief'],
  5: ['fighter', 'thief', 'scout', 'inspector'],
  6: ['fighter', 'fighter', 'thief'],
  7: ['fighter', 'scout', 'thief', 'fighter'],
  8: ['inspector', 'fighter', 'scout', 'thief'],
  9: ['fighter', 'thief', 'scout', 'inspector'],
  10: ['fighter', 'thief', 'scout', 'inspector', 'fighter'],
  11: ['inspector', 'fighter', 'thief', 'scout'],
  12: ['fighter', 'inspector', 'thief', 'fighter'],
  13: ['scout', 'inspector', 'fighter', 'thief', 'scout'],
  14: ['fighter', 'thief', 'inspector', 'fighter', 'scout'],
  15: ['inspector', 'fighter', 'thief', 'scout', 'inspector'],
  16: ['fighter', 'thief', 'scout', 'inspector', 'fighter'],
  17: ['scout', 'fighter', 'inspector', 'thief', 'fighter'],
  18: ['thief', 'fighter', 'scout', 'inspector', 'thief'],
  19: ['inspector', 'fighter', 'thief', 'scout', 'fighter'],
  20: ['fighter', 'thief', 'scout', 'inspector', 'fighter', 'thief'],
};

function stageForWave(wave: number): HoldTwentyStage {
  if (wave <= 5) return 'chapter-one-recap';
  if (wave <= 10) return 'maintenance-pressure';
  if (wave <= 15) return 'rumor-paperwork-pressure';
  return 'finale-pressure';
}

function milestoneAfterWave(wave: number): HoldTwentyWavePlan['milestoneAfter'] {
  if (wave === 5 || wave === 10 || wave === 15 || wave === 20) return wave;
  return null;
}

export function createHoldTwentyWavePlan(wave: number): HoldTwentyWavePlan | null {
  const heroKinds = holdTwentyHeroKinds[wave];
  if (!heroKinds) return null;
  return {
    wave,
    stage: stageForWave(wave),
    heroKinds,
    heroesToSpawn: heroKinds.length,
    milestoneAfter: milestoneAfterWave(wave),
    boss: null,
  };
}

const holdTwentyMilestones: Record<5 | 10 | 15 | 20, HoldTwentyMilestone> = {
  5: {
    completedWave: 5,
    title: 'Complaint received',
    body: 'Jan has been informed that his cellar now has hours. Continue without opening a shop.',
    terminal: false,
  },
  10: {
    completedWave: 10,
    title: 'Planning card, not a shop',
    body: 'Ten waves held. Repair the route, rearm the teeth, and resist inventing a campaign economy.',
    terminal: false,
  },
  15: {
    completedWave: 15,
    title: 'Administratively famous',
    body: 'The cellar is now paperwork-famous. Guard evidence routes before the final complaints arrive.',
    terminal: false,
  },
  20: {
    completedWave: 20,
    title: 'Twenty held, unfortunately',
    body: 'The cellar survived twenty waves without becoming a 100-wave chronicle. Jan remains legally confused.',
    terminal: true,
  },
};

export function holdTwentyMilestoneForCompletedWave(completedWave: number): HoldTwentyMilestone | null {
  if (completedWave === 5 || completedWave === 10 || completedWave === 15 || completedWave === 20) {
    return holdTwentyMilestones[completedWave];
  }
  return null;
}
