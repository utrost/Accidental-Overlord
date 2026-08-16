import type { GameState } from '../simulation/state';
import { createDefenseGuidanceView } from './defenseGuidanceView';
import { createMicroTutorialView } from './microTutorialView';
import { createPrepRiskView } from './prepRiskView';
import { createWavePreviewView } from './wavePreviewView';

export type PostWaveDialogueOptions = {
  compact: boolean;
  collapsed?: boolean;
};

export function createPostWaveDialogueLines(state: GameState, { compact, collapsed = false }: PostWaveDialogueOptions): string[] {
  if (!compact || state.phase !== 'wave-complete') return [];
  if (collapsed) return ['Planning hidden — tap to show'];

  const guidance = createDefenseGuidanceView(state);
  const microTutorial = createMicroTutorialView(state, { compact: true });
  const prepRisk = createPrepRiskView(state, { compact: true }).summary;
  const nextWave = createWavePreviewView(state).summary;

  const lines = [
    'Planning window  [tap to hide]',
    guidance,
    microTutorial.title,
    ...microTutorial.steps,
    prepRisk,
    nextWave,
  ].filter(Boolean);

  return lines.length > 1 ? lines : [];
}
