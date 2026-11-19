import { effectiveCapacity } from '../simulation/effectiveRules';
import { survivalGoal } from '../simulation/extendedSurvival';
import { survivalContracts } from '../content/survivalContracts';
import { getRoomCounts, resourceLabels } from '../gameLogic';
import type { GamePhase, GameState } from '../simulation/state';
import { createThreatSummary } from './heroIntentView';
import { createGuardZoneSummaryView } from './guardZoneView';
import { createPrepRiskView } from './prepRiskView';
import { createWavePreviewView } from './wavePreviewView';
import { createMonsterAttractionView } from '../simulation/monsterAttraction';
import { createTutorialView } from './tutorialView';
import { createRunEndingView } from './runEndingView';
import { createAudioSettingsView } from './audioSettingsView';
import { createDefenseGuidanceView } from './defenseGuidanceView';
import { createMicroTutorialView } from './microTutorialView';
import type { AudioSettings } from '../phaser/audioPresenter';
import type { MissionDefinition } from '../simulation/missions';
import { lessonGoalSummary } from '../simulation/lessonGoals';

export type HudMode = 'dig' | 'seal' | 'door' | 'rat' | 'fungus' | 'goose' | 'pan' | 'inspect' | 'treasury' | 'lair' | 'guard' | 'trap';

export type HudViewInput = {
  state: GameState;
  mode: HudMode;
  compact: boolean;
  condensed?: boolean;
  short?: boolean;
  audioSettings?: AudioSettings;
  mission?: MissionDefinition | null;
};

export type CommandLegendInput = {
  audioSettings?: AudioSettings;
};

export function createCommandLegendLines({ audioSettings = { enabled: true, volume: 1 } }: CommandLegendInput = {}): string[] {
  const audio = createAudioSettingsView(audioSettings);
  return [
    'DIG D   SEAL V   DOOR B   RAT R   GUARD G   TRAP S   TREASURY T   LAIR L   LOOK I   UNITS N   PAN P   PLAN O   VIEW F',
    `WAVE/PAUSE SPACE   PAUSE K   TIME E   HERO H   ZOOM Wheel/+/-   AUDIO ${audio.hint} / ${audio.label}   RESET C`,
  ];
}

export function createHudLines({ state, mode, compact, condensed = false, short = false, audioSettings = { enabled: true, volume: 1 }, mission }: HudViewInput): string[] {
  const ratCapacity = effectiveCapacity(state);
  const phase = compactPhase(state.phase);
  const goal = state.survival ? survivalGoal(state) : mission?.winCondition.wavesRequired ?? 7;
  const threatSummary = createThreatSummary(state.heroes);
  const wavePreview = shouldShowWavePreview(state) && !(compact && condensed && short) ? createWavePreviewView(state, mission) : { summary: '', compactSummary: '', bark: '', reason: '' };

  if (compact && condensed) {
    return [
      `${phase} · WAVE ${state.wave}/${goal} · ${mode.toUpperCase()}`,
      `Loot ${state.resources.loot}   Materials ${state.resources.materials}   Box ${state.heartHp}`,
      `Rumor ${state.resources.rumor}   Defenders ${state.creatures.length}/${ratCapacity}   Audio ${audioSettings.enabled ? 'ON' : 'OFF'}`,
      ...(state.heroes.length ? [threatSummary] : []),
      ...(short ? [] : [wavePreview.compactSummary]),
    ].filter(Boolean);
  }

  const ending = state.phase === 'run-won' || state.phase === 'game-over' ? createRunEndingView(state, mission) : null;
  const summary = `Def:${state.stats.heroesDefeated} Lost:${state.stats.ratsLost} Surv:${state.stats.wavesSurvived}`;
  const rooms = getRoomCounts(state.rooms);
  const guardZoneCount = state.guardZones.flat().filter(Boolean).length;
  const trapCount = state.traps.flat().filter(Boolean).length;
  const armedTrapCount = state.traps.flat().filter(trap => trap && trap.usesRemaining > 0).length;
  const firedTrapCount = trapCount - armedTrapCount;
  const guardSummary = createGuardZoneSummaryView(state);
  const trapSummary = firedTrapCount > 0
    ? `Spike:${armedTrapCount} armed / ${firedTrapCount} fired`
    : `Spike:${armedTrapCount}/${trapCount}`;
  const roomSummary = `T:${rooms.treasury} Lair:${rooms.lair} G:${guardZoneCount} ${trapSummary} Defenders:${state.creatures.length}/${ratCapacity} ${guardSummary}`;
  const prepRiskSummary = shouldShowAdvancedPrep(state) ? createPrepRiskView(state, { compact, mission }).summary : '';
  const attraction = shouldShowAdvancedPrep(state) ? createMonsterAttractionView(state) : { summary: '', detail: '' };
  const tutorial = createTutorialView(state, mode, { compact, mission });
  const guidance = createDefenseGuidanceView(state, mission);
  const microTutorial = createMicroTutorialView(state, { compact, mission });
  const audio = createAudioSettingsView(audioSettings);

  if (condensed) {
    return [
      'Accidental Overlord',
      state.survival ? survivalContracts[state.survival.contract].label : mission?.title ?? 'Root cellar defense',
      `${phase} · Wave ${state.wave}/${goal} · ${mode.toUpperCase()}`,
      `Loot ${state.resources.loot} · Materials ${state.resources.materials} · Box ${state.heartHp} HP`,
      `Rumor ${state.resources.rumor} · Defenders ${state.creatures.length}/${ratCapacity} · ${audio.label}`,
      `Defeated ${state.stats.heroesDefeated} · Defenders lost ${state.stats.ratsLost} · Held ${state.stats.wavesSurvived}`,
      roomSummary,
      ...(mission ? [lessonGoalSummary(state, mission)] : []),
      threatSummary,
      ...(tutorial.line ? [tutorial.line] : []),
      ...(wavePreview.summary ? [wavePreview.summary] : []),
      ...(prepRiskSummary ? [prepRiskSummary] : []),
    ];
  }

  const compactDiagnostics = compact && state.phase === 'wave-complete'
    ? []
    : [prepRiskSummary, attraction.summary, wavePreview.summary, wavePreview.bark];
  const compactPlanning = compact && state.phase === 'wave-complete'
    ? []
    : [guidance, microTutorial.title, ...microTutorial.steps];


  return compact
    ? [
        `AO ${phase} ${mode.toUpperCase()}  L:${state.resources.loot} M:${state.resources.materials} R:${state.resources.rumor} Box:${state.heartHp} W:${state.wave} ${audio.label.replace(' ', '')}`,
        [ending?.title, ending?.summary, ending?.prompt, roomSummary, summary, threatSummary, tutorial.intro, tutorial.line, ...compactPlanning, ...compactDiagnostics].filter(Boolean).join('  '),
      ]
    : [
        'Accidental Overlord — greybox',
        '',
        '━━ STATUS ━━',
        `Phase: ${state.phase}   Mode: ${mode.toUpperCase()}`,
        `${resourceLabels.loot}: ${state.resources.loot}   ${resourceLabels.materials}: ${state.resources.materials}   ${resourceLabels.rumor}: ${state.resources.rumor}   ${resourceLabels.turnipBox}: ${state.heartHp}   Wave: ${state.wave}`,
        `${roomSummary}   ${summary}`,
        `Loot gained: ${state.stats.lootGained}   Materials gained: ${state.stats.materialsGained}`,
        ...(mission ? [lessonGoalSummary(state, mission)] : []),
        threatSummary,
        ...(ending ? ['', '━━ ENDING ━━', ending.title, ending.summary, ending.prompt] : []),
        ...(tutorial.intro || tutorial.line || guidance || microTutorial.title
          ? [
              '',
              '━━ GUIDANCE ━━',
              ...(tutorial.intro ? [tutorial.intro] : []),
              ...(tutorial.line ? [tutorial.line] : []),
              ...(guidance ? [guidance] : []),
              ...(microTutorial.title ? [microTutorial.title, ...microTutorial.steps] : []),
            ]
          : []),
        ...(prepRiskSummary || attraction.summary || wavePreview.summary
          ? [
              '',
              '━━ NEXT WAVE ━━',
              ...(prepRiskSummary ? [prepRiskSummary] : []),
              ...(attraction.summary ? [attraction.summary, attraction.detail] : []),
              ...(wavePreview.summary ? [wavePreview.summary, wavePreview.bark, wavePreview.reason] : []),
            ]
          : []),
      ];
}

function shouldShowAdvancedPrep(state: GameState): boolean {
  if (state.phase === 'preparing' && state.wave === 0) return false;
  return state.phase === 'preparing' || state.phase === 'wave-complete';
}

function shouldShowWavePreview(state: GameState): boolean {
  return state.phase === 'preparing' || state.phase === 'wave-complete';
}

function compactPhase(phase: GamePhase): string {
  if (phase === 'wave-active') return 'WAVE';
  if (phase === 'wave-complete') return 'DONE';
  if (phase === 'run-won') return 'WON';
  if (phase === 'game-over') return 'OVER';
  return 'PREP';
}
