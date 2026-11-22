import type {ContinuationCard} from './continuationView';
import { personalitySections } from './cellarPersonality';
import { canContinueSurvival } from '../simulation/extendedSurvival';
import { ruralNote, milestoneIllustration } from './ruralPersonality';
import type { GamePhase } from '../simulation/state';
import type { MissionDefinition } from '../simulation/missions';
import { createGameStateForMission } from '../simulation/missions';
import type { GameState } from '../simulation/state';
import { createRunEndingView } from './runEndingView';

export type TitleOverlayAction = 'start' | 'reset' | 'start-wave' | 'prepare-wave' | 'dismiss' | 'back-to-selector' | 'upgrade-review' | 'preferences';

export type TitleOverlayView = {
  continuation?:ContinuationCard;
  title: string;
  subtitle: string;
  body: string[];
  buttonLabel: string;
  missionButtons?: TitleMissionButton[];
  actions?: {id:string;label:string;description?:string}[];
  illustration?: {path:string;alt:string};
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
  continuation?:ContinuationCard|null;
  savedStatus?:string;
  phase: GamePhase;
  started: boolean;
  compact: boolean;
  missions?: readonly MissionDefinition[];
  mission?: MissionDefinition | null;
  state?: GameState;
};

export function createTitleOverlayView({ phase, compact, missions, mission, state, continuation,savedStatus }: TitleOverlayInput): TitleOverlayView {
  if (mission && (phase === 'run-won' || phase === 'game-over')) {
    const ending = createRunEndingView(state ?? { ...createGameStateForMission(mission.id)!, phase }, mission);
    return {
      title: ending.title, subtitle: state?.delivery ? phase==='run-won'?'Both crates held. Jan would like his cellar back.':state.delivery.hp===0?'The delivery did not make it. The Box is still intact.':'The original Box fell; the delivery alone cannot complete the incident.' : phase === 'run-won' ? 'The turnips held. Jan would like his cellar back.' : 'The turnips became public evidence.',
      body: [ending.summary, ...(state ? [ruralNote(state).jan, ruralNote(state).notice, ...personalitySections(state).flatMap(s=>[s.title,...s.lines])] : []), ending.prompt], buttonLabel: state?.survival ? 'RESTART THE SAME SEED' : 'RESET AND TRY ANOTHER INCIDENT',
      ...(state ? { illustration: milestoneIllustration(state) } : {}),
      ...((state?.survival || state?.battleLedger) ? {actions:[...(state.battleLedger?[{id:'battle:report',label:'BATTLE REPORT · WHAT HAPPENED'}]:[]),...(state.survival?[...(canContinueSurvival(state)?[{id:'survival:continue',label:'CONTINUE · ORDINARY SURVIVAL',description:'Keep capped pressure, later upgrades and retirement up to raid 240.'},{id:'survival:continue-restless',label:'CONTINUE · RESTLESS VILLAGE',description:'Opt into a surplus levy above 40 Loot / 24 Materials and rotating three-raid conditions. PLAN previews conditions and optional paid exemptions.'},{id:'survival:retire',label:'FINISH WITH THE TURNIPS SAFE'}]:[]),{id:'survival:saved',label:'SAVED RUN / EXPORT'},{id:'survival:setup',label:'TRY ANOTHER SEED'},{id:'survival:incidents',label:'BACK TO INCIDENTS'}]:[])]} : {}),
      action: 'reset', backdropAlpha: 0.82, suppressBackgroundHud: true,
    };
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
      body: [...createMissionStartBody(missions, compact),...(!continuation&&savedStatus?[savedStatus]:[])],
      ...(continuation?{continuation}:{}),
      buttonLabel: 'START PROLOGUE',
      missionButtons: createMissionButtons(missions),
      actions: [{id:'survival:setup',label:'RUMOR ECONOMY · SEEDED RUN'},{id:'survival:saved',label:'RESUME / MANAGE SAVED RUN'},{id:'preferences:open',label:'READING / MOTION / AUDIO'}],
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
  if (mission.id === 'special-delivery') return 'TRY SPECIAL DELIVERY';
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
        'Incidents: no saves. Survival saves prep.',
        '▶ Prologue · 5 more · Finale',
        ...(playableChallenges.length > 0 ? [`Challenges: ${playableChallenges.map(m=>m.id==='hold-20'?'Hold 20':m.id==='special-delivery'?'Delivery':m.title).join(' · ')}`] : []),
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
