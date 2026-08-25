import type { HeroKind, WavePlan } from '../gameLogic';

export type TutorialWaveConcept =
  | 'fighter-rat-fight'
  | 'digging-materials'
  | 'thief-treasury'
  | 'lair-support'
  | 'trap-scout'
  | 'door-breach'
  | 'inspector-evidence';

export type TutorialUnlock = 'dig' | 'treasury' | 'lair' | 'trap' | 'door' | 'inspector';

export type TutorialWaveLesson = {
  wave: number;
  concept: TutorialWaveConcept;
  title: string;
  motivation: string;
  playerLesson: string;
  unlocksAfter: TutorialUnlock[];
};

export type TutorialWavePlan = WavePlan & {
  lesson: TutorialWaveLesson;
};

export const TUTORIAL_RUN_WIN_WAVE = 7;

const tutorialLessons: TutorialWaveLesson[] = [
  {
    wave: 1,
    concept: 'fighter-rat-fight',
    title: 'Lesson 1: one confused Fighter',
    motivation: 'He thinks Jan Janssen is guarding a relic chest. It is turnips.',
    playerLesson: 'One rat on the route can stop one idiot with a sword.',
    unlocksAfter: ['dig'],
  },
  {
    wave: 2,
    concept: 'digging-materials',
    title: 'Lesson 2: digging makes Materials',
    motivation: 'A second cellar enthusiast is coming while Jan expands the downstairs by one regrettable tile.',
    playerLesson: 'Dig adjacent rock to make Materials before buying bigger mistakes.',
    unlocksAfter: ['treasury'],
  },
  {
    wave: 3,
    concept: 'thief-treasury',
    title: 'Lesson 3: shiny boxes attract Thieves',
    motivation: 'Someone saw Jan storing valuables near the turnips and invented a better story.',
    playerLesson: 'Treasury helps the dungeon grow, but Thieves steal Loot and spread Rumor if they escape.',
    unlocksAfter: ['lair'],
  },
  {
    wave: 4,
    concept: 'lair-support',
    title: 'Lesson 4: Lairs make defenders reliable',
    motivation: 'Two Fighters arrive because the cellar now has bedding and a reputation.',
    playerLesson: 'Lair space supports more rats before the route gets crowded.',
    unlocksAfter: ['trap'],
  },
  {
    wave: 5,
    concept: 'trap-scout',
    title: 'Lesson 5: traps invite Scouts',
    motivation: 'Someone noticed the pointy floor and sent a Scout to poke it first.',
    playerLesson: 'Spike Traps hit hard once, but Scouts can disarm obvious trap floors.',
    unlocksAfter: ['door'],
  },
  {
    wave: 6,
    concept: 'door-breach',
    title: 'Lesson 6: Doors are delays, not walls',
    motivation: 'A veteran Fighter heard Jan added a proper dungeon door and took that personally.',
    playerLesson: 'Closed Doors can redirect or delay, but capable heroes can open or breach them.',
    unlocksAfter: ['inspector'],
  },
  {
    wave: 7,
    concept: 'inspector-evidence',
    title: 'Lesson 7: the Inspector has paperwork',
    motivation: 'The cellar now looks organized enough to violate several village rules.',
    playerLesson: 'Inspectors care about rooms, traps, and Guard Zones as evidence before they escape with Rumor.',
    unlocksAfter: [],
  },
];

const tutorialHeroKinds: Record<number, HeroKind[]> = {
  1: ['fighter'],
  2: ['fighter'],
  3: ['thief'],
  4: ['fighter', 'fighter'],
  5: ['scout'],
  6: ['fighter'],
  7: ['inspector'],
};

export function getTutorialWaveLesson(wave: number): TutorialWaveLesson | null {
  return tutorialLessons.find(lesson => lesson.wave === wave) ?? null;
}

export function createTutorialWavePlan(wave: number): TutorialWavePlan | null {
  const lesson = getTutorialWaveLesson(wave);
  if (!lesson) return null;
  const heroKinds = tutorialHeroKinds[wave];
  return {
    wave,
    heroesToSpawn: heroKinds.length,
    heroKinds,
    lesson,
  };
}
