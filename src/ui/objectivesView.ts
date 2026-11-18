import { createLessonGoalView, lessonGoalSummary } from '../simulation/lessonGoals';
import { resolveRunUnlockedActions, type MissionDefinition } from '../simulation/missions';
import { createMonsterAttractionView } from '../simulation/monsterAttraction';
import type { GameState } from '../simulation/state';
import { createDefenseGuidanceView } from './defenseGuidanceView';
import { createMicroTutorialView } from './microTutorialView';
import { createPrepRiskView } from './prepRiskView';
import { createTutorialView } from './tutorialView';
import { createWavePreviewView } from './wavePreviewView';

/** Full guidance has a scrollable home instead of overflowing the status HUD. */
export function createObjectivesView(state: GameState, mission: MissionDefinition, compact: boolean) {
  const goal = createLessonGoalView(state, mission);
  const preparing = state.phase === 'preparing' || state.phase === 'wave-complete';
  const preview = createWavePreviewView(state, mission);
  const tutorial = createTutorialView(state, 'dig', { compact, mission });
  const micro = createMicroTutorialView(state, { compact, mission });
  const attraction = createMonsterAttractionView(state);
  const canAttract = resolveRunUnlockedActions(mission, state).includes('place-lair');
  return {
    title: 'Cellar objectives', subtitle: mission.title,
    body: [
      `Completion: hold ${mission.winCondition.wavesRequired} waves with the Box intact.`,
      lessonGoalSummary(state, mission),
      goal.requiredForCompletion ? 'This survival goal completes the incident.' : 'Lesson mastery is optional and evaluated separately from survival.',
      ...(preparing ? [tutorial.line, createDefenseGuidanceView(state, mission), micro.title, ...micro.steps,
        createPrepRiskView(state, { compact, mission }).summary, ...(canAttract ? [attraction.summary, attraction.detail] : []),
        preview.summary, preview.reason] : []),
    ].filter(Boolean),
    buttonLabel: 'RETURN TO THE CELLAR',
  };
}
