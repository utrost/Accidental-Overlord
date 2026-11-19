import { effectiveCapacity } from '../simulation/effectiveRules';
import { survivalGoal } from '../simulation/extendedSurvival';
import { survivalContracts } from '../content/survivalContracts';
import type { MissionDefinition } from '../simulation/missions';
import type { GameState } from '../simulation/state';
import type { HudMode } from './hudView';
import { createWavePreviewView } from './wavePreviewView';
import { createThreatSummary } from './heroIntentView';
import { lessonGoalSummary } from '../simulation/lessonGoals';
import type { CombatPlayback } from '../phaser/playbackClock';

export function createCellarHudView(state: GameState, mission: MissionDefinition | null, mode: HudMode, audio: boolean, playback?: CombatPlayback) {
  const phase = state.phase === 'wave-active' ? playback?.paused ? 'PAUSED' : playback?.battleSpeed === 2 ? 'Defending 2×' : 'Defending' : state.phase === 'run-won' ? 'Held!' : state.phase === 'game-over' ? 'Overrun' : 'Planning';
  const outlook = state.phase === 'wave-active' ? createThreatSummary(state.heroes)
    : state.phase === 'preparing' || state.phase === 'wave-complete' ? createWavePreviewView(state, mission).compactSummary : '';
  return {
    title: state.survival?.restless ? 'Restless village' : state.survival ? survivalContracts[state.survival.contract].label : 'Accidental Overlord',
    mission: [outlook, state.survival ? survivalContracts[state.survival.contract].label : mission?.title ?? 'Jan’s root cellar'].filter(Boolean).join(' · '),
    progress: `${phase} · ${state.wave}/${state.survival ? survivalGoal(state) : mission?.winCondition.wavesRequired ?? 7}`,
    resources: [
      { id: 'loot', label: 'Loot', value: String(state.resources.loot), color: 0xe5be64 },
      { id: 'materials', label: 'Materials', value: String(state.resources.materials), color: 0xc49a70 },
      { id: 'rumor', label: 'Rumor', value: String(state.resources.rumor), color: 0xd48a68 },
      { id: 'box', label: 'Box HP', value: String(state.heartHp), color: 0xb4c98b },
    ],
    detail: `${playback?.paused ? 'PAUSED · ' : ''}${playback?.battleSpeed===2&&(state.phase==='preparing'||state.phase==='wave-complete')?'BATTLE 2× · ':''}${mode.toUpperCase()} · Defenders ${state.creatures.length}/${effectiveCapacity(state)} · Audio ${audio ? 'ON' : 'OFF'}`,
    goal: state.survival ? `Hold ${survivalGoal(state)} raids with the Box intact.${state.survival.extended ? ' Retire between raids from PLAN.' : ''} ${survivalContracts[state.survival.contract].lesson}` : mission ? lessonGoalSummary(state, mission) : 'Protect Jan’s last turnips.',
  };
}
