import type { MissionDefinition } from '../simulation/missions';
import { lessonGoalSummary } from '../simulation/lessonGoals';
import type { GameState } from '../simulation/state';
import { createDefenseGuidanceView } from './defenseGuidanceView';
import { createMicroTutorialView } from './microTutorialView';
import { createPrepRiskView } from './prepRiskView';
import { createWavePreviewView } from './wavePreviewView';

export type PostWaveDialogueOptions = {
  compact: boolean;
  collapsed?: boolean;
  mission?: MissionDefinition | null;
};

export function createPostWaveDialogueLines(state: GameState, { compact, collapsed = false, mission }: PostWaveDialogueOptions): string[] {
  if (!compact || state.phase !== 'wave-complete') return [];
  if(state.survival)return ['Planning & next raid — tap or PLAN'];
  if (collapsed) return ['Planning hidden — tap to show'];

  const guidance = createDefenseGuidanceView(state, mission);
  const microTutorial = createMicroTutorialView(state, { compact: true, mission });
  const prepRisk = createPrepRiskView(state, { compact: true, mission }).summary;
  const preview = createWavePreviewView(state, mission);
  const nextWave = preview.summary;

  const lines = [
    'Planning window  [tap to hide]',
    guidance,
    ...(mission ? [lessonGoalSummary(state, mission)] : []),
    microTutorial.title,
    ...microTutorial.steps,
    prepRisk,
    nextWave,
    ...(mission ? [preview.reason] : []),
  ].filter(Boolean);

  return lines.length > 1 ? lines : [];
}
