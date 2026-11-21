import { createMissionWavePlan, type MissionDefinition } from '../simulation/missions';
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
  mission?: MissionDefinition | null;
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
      'The portable clipboard tribunal targets suspicious evidence: rooms, traps, and Guard Zones.',
      'If they inspect evidence, they file Rumor now, then escape to make the paperwork contagious.',
      'Counterplay: Intercept the clipboard carrier before Jan\'s cellar receives a municipal dungeon rating.',
    ],
    buttonLabel: 'START THE PAPERWORK INCIDENT',
  },
};

const doorOpenerIntro = {
  eyebrow: 'Door lesson / A capable visitor',
  title: 'NEW PROBLEM: DOOR OPENER',
  subtitle: 'The Thief has discovered the handle. Jan would like an appeal.',
  body: [
    'Thieves can open closed Doors even before veteran Fighters learn how.',
    'This mission has no Treasury tool, so the Thief heads for the Turnip Box. Use rats to defend the reopened route.',
    'The Door buys time; the defenders still have to do the biting.',
  ],
  buttonLabel: 'TEST THE HINGE POLICY',
};

const finaleOpeningIntro = {
  eyebrow: 'Finale / Two kinds of trouble',
  title: 'FIRST WAVE: FIGHTER AND THIEF',
  subtitle: 'One wants the turnips. The other has a business plan.',
  body: [
    'A Fighter heads for the Turnip Box while a Thief prefers reachable Treasury Loot, then tries to escape with it.',
    'Guard the Box route and the Treasury escape route. Without reachable Treasury, the Thief also heads for the Box.',
    'All Chapter 1 tools are available: use budget bait, defended traps, route-safe Doors, and Lair capacity together.',
  ],
  buttonLabel: 'START THE COMBINED MISUNDERSTANDING',
};

export function createMechanicIntroView(wave: number, { compact, mission }: MechanicIntroOptions): MechanicIntroView | null {
  if(mission?.id==='special-delivery')return wave===1 ? {wave,eyebrow:'Delivery incident · three waves',title:'TWO BOXES. ONE DELIVERY NOTE.',subtitle:'Jan ordered turnips. The heroes have discovered express shipping.',
    body:['Keep BOTH the original Box (20 HP) and the side-branch Delivery crate (8 HP) intact through three waves. Losing either ends this incident.',
      'Alternating Fighters target the Box and Delivery. The party card and tactical routes show the real destinations.',
      'Blue puddles and WET marks halve walking speed for everyone. Defender walking recovery doubles; attack intervals stay normal. Dry side posts reinforce sooner.',
      'There is no crate repair. Build beside the crates, protect both legal routes and rearm fired traps with Materials.'],buttonLabel:'ACCEPT DELIVERY, UNDER PROTEST',backdropAlpha:.82,suppressBackgroundHud:true} : null;

  const lessonWave = introLessonForMission(wave, mission);
  const copy = mission?.wavePlan.kind === 'door-delay' && wave === 2 ? doorOpenerIntro
    : mission?.wavePlan.kind === 'known-nuisance' && wave === 1 ? finaleOpeningIntro
      : lessonWave ? introCopy[lessonWave] : null;
  if (!copy) return null;
  const inputHint = compact ? 'tap WAVE again' : 'press SPACE again';
  const body = compact
    ? [copy.body[0], compactMechanicSummary(lessonWave!, copy.body), `Dismiss this splash or ${inputHint} to start wave ${wave}.`]
    : [...copy.body, `Dismiss this splash or ${inputHint} to start wave ${wave}.`];
  return {
    wave,
    ...copy,
    eyebrow: mission && mission.wavePlan.kind !== 'tutorial-prologue' ? `${mission.title} / Wave ${wave}` : copy.eyebrow,
    body,
    backdropAlpha: 0.7,
    suppressBackgroundHud: false,
  };
}

function compactMechanicSummary(wave: number, body: string[]): string {
  if (wave === 7) return 'Files Rumor now, then tries to escape. Intercept the clipboard carrier before paperwork becomes weather.';
  return body[1];
}

function introLessonForMission(wave: number, mission?: MissionDefinition | null): number | null {
  if (!mission || mission.wavePlan.kind === 'tutorial-prologue') return getTutorialWaveLesson(wave) ? wave : null;
  if (!(mission.wavePlan.waves as readonly number[]).includes(wave)) return null;
  if (wave === 1) {
    if (mission.wavePlan.kind === 'door-delay') return 6;
    return 1;
  }
  const roster = createMissionWavePlan(mission, wave)?.heroKinds ?? [];
  const previousRoles = new Set(mission.wavePlan.waves.filter(number => number < wave)
    .flatMap(number => createMissionWavePlan(mission, number)?.heroKinds ?? []));
  if (roster.includes('inspector') && !previousRoles.has('inspector')) return 7;
  if (roster.includes('scout') && !previousRoles.has('scout')) return 5;
  if (roster.includes('thief') && !previousRoles.has('thief')) return 3;
  return null;
}

export function shouldShowMechanicIntro(wave: number, alreadyShown: ReadonlySet<number>, mission?: MissionDefinition | null): boolean {
  return introLessonForMission(wave, mission) !== null && !alreadyShown.has(wave);
}
