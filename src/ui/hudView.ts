import { getRatCapacity, getRoomCounts, resourceLabels } from '../gameLogic';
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

export type HudMode = 'dig' | 'seal' | 'door' | 'rat' | 'pan' | 'treasury' | 'lair' | 'guard' | 'trap';

export type HudViewInput = {
  state: GameState;
  mode: HudMode;
  compact: boolean;
  audioSettings?: AudioSettings;
};

export function createHudLines({ state, mode, compact, audioSettings = { enabled: true, volume: 1 } }: HudViewInput): string[] {
  const ending = state.phase === 'run-won' || state.phase === 'game-over' ? createRunEndingView(state) : null;
  const summary = `Def:${state.stats.heroesDefeated} Rats:${state.stats.ratsLost} Surv:${state.stats.wavesSurvived}`;
  const rooms = getRoomCounts(state.rooms);
  const guardZoneCount = state.guardZones.flat().filter(Boolean).length;
  const trapCount = state.traps.flat().filter(Boolean).length;
  const armedTrapCount = state.traps.flat().filter(trap => trap && trap.usesRemaining > 0).length;
  const firedTrapCount = trapCount - armedTrapCount;
  const ratCapacity = getRatCapacity(state.rooms);
  const guardSummary = createGuardZoneSummaryView(state);
  const trapSummary = firedTrapCount > 0
    ? `Spike:${armedTrapCount} armed / ${firedTrapCount} fired`
    : `Spike:${armedTrapCount}/${trapCount}`;
  const roomSummary = `T:${rooms.treasury} Lair:${rooms.lair} G:${guardZoneCount} ${trapSummary} Rats:${state.creatures.length}/${ratCapacity} ${guardSummary}`;
  const phase = compactPhase(state.phase);
  const threatSummary = createThreatSummary(state.heroes);
  const prepRiskSummary = shouldShowAdvancedPrep(state) ? createPrepRiskView(state, { compact }).summary : '';
  const wavePreview = shouldShowWavePreview(state) ? createWavePreviewView(state) : { summary: '', bark: '', reason: '' };
  const attraction = shouldShowAdvancedPrep(state) ? createMonsterAttractionView(state) : { summary: '', detail: '' };
  const tutorial = createTutorialView(state, mode, { compact });
  const guidance = createDefenseGuidanceView(state);
  const microTutorial = createMicroTutorialView(state, { compact });
  const audio = createAudioSettingsView(audioSettings);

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
        `Phase: ${state.phase}   Mode: ${mode.toUpperCase()}   ${resourceLabels.loot}: ${state.resources.loot}   ${resourceLabels.materials}: ${state.resources.materials}   ${resourceLabels.rumor}: ${state.resources.rumor}   ${resourceLabels.turnipBox}: ${state.heartHp}   Wave: ${state.wave}`,
        ...(ending ? [ending.title, ending.summary, ending.prompt] : []),
        `${roomSummary}   ${summary}   Loot gained: ${state.stats.lootGained}   Materials gained: ${state.stats.materialsGained}`,
        threatSummary,
        ...(tutorial.intro ? [tutorial.intro] : []),
        ...(tutorial.line ? [tutorial.line] : []),
        ...(guidance ? [guidance] : []),
        ...(microTutorial.title ? [microTutorial.title, ...microTutorial.steps] : []),
        ...(prepRiskSummary ? [prepRiskSummary] : []),
        ...(attraction.summary ? [attraction.summary, attraction.detail] : []),
        ...(wavePreview.summary ? [wavePreview.summary, wavePreview.bark, wavePreview.reason] : []),
        `D: dig   V: seal   B: door   R: rat   G: guard   S: spike trap   T: treasury   L: lair   P: pan   Wheel/+/-: zoom   SPACE: wave   H: hero   ${audio.hint}   ${audio.label}   C: reset`,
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
