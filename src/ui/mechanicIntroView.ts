import { getTutorialWaveLesson } from '../simulation/tutorialWavePlan';

export type MechanicIntroView = {
  wave: number;
  eyebrow: string;
  title: string;
  subtitle: string;
  body: string[];
  buttonLabel: string;
  backdropAlpha: number;
  suppressBackgroundHud: boolean;
};

export type MechanicIntroOptions = {
  compact: boolean;
};

const introCopy: Record<number, Omit<MechanicIntroView, 'wave' | 'backdropAlpha' | 'suppressBackgroundHud'>> = {
  1: {
    eyebrow: 'Lesson 1 / Armed misunderstanding',
    title: 'FIRST PROBLEM: FIGHTER',
    subtitle: 'A man with a sword has mistaken vegetables for destiny.',
    body: [
      'Fighters walk to the Turnip Box and hit it until either the box or the idea gives up.',
      'Rats are your legal department. Put one on the route and let the biting minutes begin.',
      'Absurd truth: this is still Jan\'s cellar. The sword man is the weird part.',
    ],
    buttonLabel: 'RELEASE THE FIRST IDIOT',
  },
  2: {
    eyebrow: 'Lesson 2 / Productive vandalism',
    title: 'NEW MECHANIC: DIGGING',
    subtitle: 'Rock becomes corridor. Corridor becomes problem. Problem becomes content.',
    body: [
      'Dig adjacent rock to extend Jan\'s unfortunate basement empire.',
      'Digging spends Loot but produces Materials, which is how a farmer accidentally discovers procurement.',
      'Use Materials for rooms, traps, Guard Zones, and other regrettable improvements.',
    ],
    buttonLabel: 'CONTINUE THE EXCAVATION CRIME',
  },
  3: {
    eyebrow: 'Lesson 3 / Shiny bait economics',
    title: 'NEW PROBLEM: THIEF',
    subtitle: 'Someone saw a box and developed a career.',
    body: [
      'Thieves prefer reachable Treasury tiles over the Turnip Box.',
      'If they steal and escape, they carry Loot away and return with Rumor. Very professional. Deeply annoying.',
      'Treasury grows the dungeon, but it is also a glowing sign that says: please rob Jan politely.',
    ],
    buttonLabel: 'START THE PETTY BURGLARY',
  },
  4: {
    eyebrow: 'Lesson 4 / Bedding-based logistics',
    title: 'NEW ROOM: LAIR',
    subtitle: 'A rat bed is not glamorous. It is, however, policy.',
    body: [
      'Lair tiles increase defender capacity so the route can hold more useful teeth.',
      'Connected Lairs add a small bonus, because even monsters enjoy not sleeping in a spreadsheet.',
      'Build Lairs near the route before Jan\'s cellar becomes a hero-shaped footpath.',
    ],
    buttonLabel: 'APPROVE THE BEDROOM NONSENSE',
  },
  5: {
    eyebrow: 'Lesson 5 / Pointy-floor disclosure',
    title: 'NEW PROBLEM: SCOUT',
    subtitle: 'The Scout is here to make traps less funny.',
    body: [
      'Scouts target reachable armed Spike Traps before the real bruisers arrive.',
      'If a Scout disarms a trap and escapes, the village learns that Jan owns suspicious floor technology.',
      'Counterplay: defend trap routes, spread danger, and avoid building one giant sign reading FREE DISARMING LESSON.',
    ],
    buttonLabel: 'LET THE FLOOR CRITIC ENTER',
  },
  6: {
    eyebrow: 'Lesson 6 / Hinged optimism',
    title: 'NEW MECHANIC: DOOR',
    subtitle: 'A Door is a delay wearing a tiny hat.',
    body: [
      'Doors close routes for ordinary pathing and can redirect pressure.',
      'Thieves and veteran Fighters can open them, because apparently literacy includes handles.',
      'Use Doors to buy time, not to declare physics solved forever.',
    ],
    buttonLabel: 'AUTHORIZE THE HINGE EVENT',
  },
  7: {
    eyebrow: 'Lesson 7 / Evidence bureaucracy',
    title: 'NEW NUISANCE: INSPECTOR',
    subtitle: 'A portable clipboard tribunal has entered the vegetable dispute.',
    body: [
      'The portable clipboard tribunal targets suspicious evidence: rooms, traps, Doors, and Guard Zones.',
      'If they inspect evidence, they file Rumor now, then escape to make the paperwork contagious.',
      'Counterplay: Intercept the square purple nerd before Jan\'s cellar receives a municipal dungeon rating.',
    ],
    buttonLabel: 'START THE PAPERWORK INCIDENT',
  },
};

export function createMechanicIntroView(wave: number, { compact }: MechanicIntroOptions): MechanicIntroView | null {
  const lesson = getTutorialWaveLesson(wave);
  const copy = introCopy[wave];
  if (!lesson || !copy) return null;
  const inputHint = compact ? 'tap WAVE again' : 'press SPACE again';
  const body = compact
    ? [copy.body[0], compactMechanicSummary(wave, copy.body), `Dismiss this splash or ${inputHint} to start wave ${wave}.`]
    : [...copy.body, `Dismiss this splash or ${inputHint} to start wave ${wave}.`];
  return {
    wave,
    ...copy,
    body,
    backdropAlpha: 0.7,
    suppressBackgroundHud: false,
  };
}

function compactMechanicSummary(wave: number, body: string[]): string {
  if (wave === 7) return 'Files Rumor now, then tries to escape. Intercept the square purple nerd before paperwork becomes weather.';
  return body[1];
}

export function shouldShowMechanicIntro(wave: number, alreadyShown: ReadonlySet<number>): boolean {
  return Boolean(getTutorialWaveLesson(wave)) && !alreadyShown.has(wave);
}
