import type { GamePhase } from '../simulation/state';
import type { MissionDefinition } from '../simulation/missions';

export type TitleOverlayAction = 'start' | 'reset' | 'start-wave' | 'prepare-wave';

export type TitleOverlayView = {
  title: string;
  subtitle: string;
  body: string[];
  buttonLabel: string;
  missionButtons?: TitleMissionButton[];
  action: TitleOverlayAction;
  backdropAlpha: number;
  suppressBackgroundHud: boolean;
};

export type TitleMissionButton = {
  missionId: string;
  label: string;
  primary: boolean;
};

export type TitleOverlayInput = {
  phase: GamePhase;
  started: boolean;
  compact: boolean;
  missions?: readonly MissionDefinition[];
  mission?: MissionDefinition | null;
};

export function createTitleOverlayView({ phase, compact, missions, mission }: TitleOverlayInput): TitleOverlayView {
  if (mission?.id === 'hold-20' && (phase === 'run-won' || phase === 'game-over')) {
    return createHoldTwentyTerminalCard(phase);
  }
  if (mission?.id === 'visible-wealth-was-a-mistake' && (phase === 'run-won' || phase === 'game-over')) {
    return createVisibleWealthTerminalCard(phase);
  }

  if (phase === 'run-won') {
    return {
      title: 'Run survived',
      subtitle: 'Jan Janssen\'s Turnip Box endured seven lessons. That is probably how paperwork becomes overlordship.',
      body: [
        'The cellar held. The heroes will now insist it was an organized dungeon.',
        'Reset for a fresh layout before the rumor gets ideas.',
      ],
      buttonLabel: 'RESET AND TRY A STRANGER CELLAR',
      action: 'reset',
      backdropAlpha: 0.82,
      suppressBackgroundHud: true,
    };
  }

  if (phase === 'game-over') {
    return {
      title: 'Turnip Box smashed',
      subtitle: 'The heroes are confused but victorious. Jan is taking notes.',
      body: [
        'The box fell before the seven-lesson prologue was complete.',
        'Reset, dig a better route, and make the cellar look less negotiable.',
      ],
      buttonLabel: 'RESET AND TRY AGAIN',
      action: 'reset',
      backdropAlpha: 0.82,
      suppressBackgroundHud: true,
    };
  }

  if (missions && missions.length > 0) {
    return {
      title: 'Accidental Overlord',
      subtitle: 'Chapter 1: Root Cellar Accident',
      body: createMissionStartBody(missions, compact),
      buttonLabel: 'START PROLOGUE',
      missionButtons: createMissionButtons(missions),
      action: 'start',
      backdropAlpha: 0.82,
      suppressBackgroundHud: true,
    };
  }

  return {
    title: 'Accidental Overlord',
    subtitle: 'Jan Janssen owns a root cellar. Everyone else has mistaken it for a dungeon.',
    body: compact
      ? [
          'Jan\'s Turnip Box is turnips, not a relic chest.',
          'First: tap MON, tap RAT, then tap a dug corridor to station one rat defender for 2 Loot.',
          'Build, dig, then tap WAVE twice when ready.',
        ]
      : [
          'Task: protect Jan\'s Turnip Box through seven lessons.',
          'The box is turnips, not a relic chest. This distinction is lost on armed visitors.',
          'First: press R, then click a dug corridor to station one rat defender for 2 Loot.',
          'Build, dig, then press SPACE twice when ready.',
        ],
    buttonLabel: 'START CELLAR DEFENSE',
    action: 'start',
    backdropAlpha: 0.82,
    suppressBackgroundHud: true,
  };
}

function createVisibleWealthTerminalCard(phase: GamePhase): TitleOverlayView {
  if (phase === 'run-won') {
    return {
      title: 'Visible Wealth survived',
      subtitle: 'The Treasury was both budget and bait, and Jan survived the accounting lesson.',
      body: [
        'The thieves learned that accounting is easier when rats object in person.',
        'Reset to try another cellar incident before anyone invents invoices.',
      ],
      buttonLabel: 'RESET AND TRY ANOTHER INCIDENT',
      action: 'reset',
      backdropAlpha: 0.82,
      suppressBackgroundHud: true,
    };
  }

  return {
    title: 'Visible Wealth lost',
    subtitle: 'The thieves have opinions about visible wealth. Jan has a smashed Turnip Box.',
    body: [
      'A Treasury without enough teeth is just an invitation with a lid.',
      'Reset, guard the shiny mistake, and make the route less charitable.',
    ],
    buttonLabel: 'RESET AND TRY AGAIN',
    action: 'reset',
    backdropAlpha: 0.82,
    suppressBackgroundHud: true,
  };
}

function createHoldTwentyTerminalCard(phase: GamePhase): TitleOverlayView {
  if (phase === 'run-won') {
    return {
      title: 'Twenty held, unfortunately',
      subtitle: 'Hold Twenty survived without becoming a chronicle.',
      body: [
        'The cellar held twenty waves. Jan remains legally confused.',
        'Reset for another incident before someone suggests wave 100.',
      ],
      buttonLabel: 'RESET AND TRY ANOTHER INCIDENT',
      action: 'reset',
      backdropAlpha: 0.82,
      suppressBackgroundHud: true,
    };
  }

  return {
    title: 'Hold Twenty lost',
    subtitle: 'The long test found a weak seam in the cellar paperwork.',
    body: [
      'Reset and try a sturdier route, more Lair capacity, and better trap maintenance.',
    ],
    buttonLabel: 'RESET AND TRY AGAIN',
    action: 'reset',
    backdropAlpha: 0.82,
    suppressBackgroundHud: true,
  };
}

function createMissionButtons(missions: readonly MissionDefinition[]): TitleMissionButton[] {
  return missions
    .filter(mission => mission.status === 'playable')
    .map((mission, index) => ({
      missionId: mission.id,
      label: createMissionButtonLabel(mission, index),
      primary: index === 0,
    }));
}

function createMissionButtonLabel(mission: MissionDefinition, index: number): string {
  if (index === 0) return 'START PROLOGUE';
  if (mission.id === 'hold-20') return 'START HOLD 20';
  if (mission.id === 'municipal-dungeon-rating') return 'START MUNICIPAL RATING';
  if (mission.id === 'door-with-aspirations') return 'START DOOR ASPIRATIONS';
  if (mission.id === 'known-nuisance') return 'START KNOWN NUISANCE';
  return `START ${mission.title.split(' ').slice(0, 2).join(' ').toUpperCase()}`;
}

function createMissionStartBody(missions: readonly MissionDefinition[], compact: boolean): string[] {
  const playableMissions = missions.filter(mission => mission.status === 'playable');
  const playableChallenges = playableMissions.filter(mission => mission.chapter === 'challenge');
  const playableChapterMissions = playableMissions.filter(mission => mission.chapter !== 'challenge');
  const playable = playableMissions[0] ?? missions[0];
  const nextPlayableMissions = playableChapterMissions.filter(mission => mission.id !== playable.id);
  const locked = missions.filter(mission => mission.status !== 'playable');
  const duration = `${playable.targetDurationMinutes.min}–${playable.targetDurationMinutes.max} min`;

  if (compact) {
    if (nextPlayableMissions.length >= 5 && locked.length === 0) {
      return [
        'No saves. Jan\'s Turnip Box: still turnips.',
        '▶ Prologue · 5 more · Finale',
        ...(playableChallenges.length > 0 ? ['Challenge: Hold 20'] : []),
      ];
    }

    return [
      'Jan\'s Turnip Box is turnips, not a relic chest.',
      `▶ ${playable.title} — ${duration}`,
      nextPlayableMissions[0] ? `Next: ${nextPlayableMissions[0].title}` : `Locked: ${locked.length} later Chapter 1 incidents`,
      nextPlayableMissions.length > 1
        ? `More playable: ${nextPlayableMissions.length - 1} · ${locked.length === 0 ? 'Chapter 1 finale selectable' : `Locked: ${locked.length} later incidents`}`
        : `Locked: ${locked.length} later Chapter 1 incidents`,
    ];
  }

  const nextPlayableLines = nextPlayableMissions.map(
    mission => `${mission.id === 'known-nuisance' ? 'Playable finale' : 'Playable next'}: ${mission.title} — ${mission.targetDurationMinutes.min}–${mission.targetDurationMinutes.max} min`,
  );
  const challengeLines = playableChallenges.map(
    mission => `Challenge available: ${mission.title} — ${mission.targetDurationMinutes.min}–${mission.targetDurationMinutes.max} min`,
  );
  if (playableChallenges.length > 0 && nextPlayableMissions.length >= 5 && locked.length === 0) {
    return [
      'Save-free playtest selector: six Chapter 1 incidents remain directly selectable; no progress is stored.',
      `▶ Start Prologue: ${playable.title} — ${duration}`,
      'Chapter 1: Visible Wealth · Suspicious Floor · Municipal Rating · Door Aspirations · Known Nuisance',
      ...challengeLines,
    ];
  }

  return [
    'Jan Janssen owns a root cellar. Everyone else has mistaken it for a dungeon.',
    'Save-free playtest selector: pick any implemented incident; no progress is stored.',
    `▶ Start Prologue: ${playable.title} — ${duration}`,
    ...(nextPlayableLines.length > 0 ? nextPlayableLines : [locked[0] ? `Locked next: ${locked[0].title}` : 'Locked next: none']),
    ...challengeLines,
    locked.length > 0 ? `Locked later: ${locked.map(mission => mission.title).join(' · ')}` : 'Locked later: none',
    'First move: station a rat, dig a route, then start the wave when ready.',
  ];
}
