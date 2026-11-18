import { createLessonGoalView, lessonGoalSummary } from '../simulation/lessonGoals';
import { resolveRunUnlockedActions, type MissionDefinition } from '../simulation/missions';
import { createMonsterAttractionView } from '../simulation/monsterAttraction';
import type { GameState } from '../simulation/state';
import { createDefenseGuidanceView } from './defenseGuidanceView';
import { createMicroTutorialView } from './microTutorialView';
import { createPrepRiskView } from './prepRiskView';
import { createTutorialView } from './tutorialView';
import { createWavePreviewView } from './wavePreviewView';
import { createPreparationPlan } from './preparationPlan';
import { supplyPlansForMission } from '../simulation/supplyPlans';
import { survivalPlanningLines } from './survivalView';
import { needsSurvivalChoice } from '../simulation/survivalUpgrades';

/** Full guidance has a scrollable home instead of overflowing the status HUD. */
export function createObjectivesView(state: GameState, mission: MissionDefinition, compact: boolean) {
  const goal = createLessonGoalView(state, mission);
  const preparing = state.phase === 'preparing' || state.phase === 'wave-complete';
  const preview = createWavePreviewView(state, mission);
  const tutorial = createTutorialView(state, 'dig', { compact, mission });
  const micro = createMicroTutorialView(state, { compact, mission });
  const attraction = createMonsterAttractionView(state);
  const canAttract = resolveRunUnlockedActions(mission, state).includes('place-lair');
  const choices = supplyPlansForMission(mission.id);
  const canChoose = state.phase === 'preparing' && state.wave === 0 && !state.supplyPlanId && choices.length > 0;
  const sections = [
    { title: 'Run charter', lines: survivalPlanningLines(state) },
    { title: 'Incident goal', lines: [
      state.survival?.extended?'Completion: retire between raids with the Box intact, or reach the 240-raid session limit.':`Completion: hold ${mission.winCondition.wavesRequired} waves with the Box intact.`,
      lessonGoalSummary(state, mission),
      goal.requiredForCompletion ? 'This survival goal completes the incident.' : 'Lesson mastery is optional and evaluated separately from survival.',
    ] },
    { title: 'Next wave & coverage', lines: preparing ? createPreparationPlan(state, mission).lines : [] },
    { title: 'Supplies', lines: canChoose ? ['Before wave one, choose supplies once or keep the current stores. Survival remains the goal; no choice is required.', ...choices.map(plan=>`${plan.label}: ${plan.tradeoff}`)] : state.supplyPlanId ? [`Supplies: ${choices.find(plan=>plan.id===state.supplyPlanId)?.label ?? 'Current stores kept'}. Locked for this run.`] : [] },
    { title: 'Field notes', lines: preparing ? [tutorial.line, createDefenseGuidanceView(state, mission), micro.title, ...micro.steps,
        createPrepRiskView(state, { compact, mission }).summary, ...(canAttract ? [attraction.summary, attraction.detail] : []),
        preview.summary, preview.reason] : [] },
  ].map(section => ({ ...section, lines: section.lines.filter(Boolean) })).filter(section => section.lines.length);
  return {
    kind: 'planning' as const,
    title: 'Cellar objectives', subtitle: mission.title,
    sections,
    body: sections.flatMap(section => section.lines),
    buttonLabel: 'RETURN TO THE CELLAR',
    actions: [...(preparing ? [{ id:'show-routes',label:'SHOW NEXT-WAVE ROUTES' }] : []),
      ...(state.survival?[{id:'survival:copy-seed',label:'COPY / VIEW SEED'},{id:'survival:setup',label:'START ANOTHER SEED'},{id:'survival:saved',label:'SAVED RUN / EXPORT / IMPORT'},...(preparing?[{id:'survival:expand',label:'EXPAND THE CELLAR'},{id:'survival:posts',label:'MOVE / DISMISS DEFENDERS'},...(state.survival?.nextEvent?.id==='complaint'&&!state.survival.nextEvent.resolved?[{id:'survival:respond',label:'MEND FENCE · 2 MATERIALS'}]:[])]:[]),...(preparing&&state.wave>=12?[{id:'survival:retire',label:'RETIRE WITH THE TURNIPS'}]:[])]:[]),
      ...(needsSurvivalChoice(state)?[{id:'survival:choices',label:'CHOOSE UPGRADE'}]:[]),
      ...(canChoose ? [...choices.map(plan=>({ id:`supply:${plan.id}`,label:plan.label.toUpperCase(),disabled:state.resources.loot+plan.delta.loot<0||state.resources.materials+plan.delta.materials<0 })),{ id:'supply:keep-stores',label:'KEEP CURRENT STORES' }] : [])],
  };
}
