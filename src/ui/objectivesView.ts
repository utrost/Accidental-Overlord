import { createPreparationPriorities } from './preparationPriorities';
import { personalitySections } from './cellarPersonality';
import { deliveryStatus } from '../simulation/deliveryIncident';
import { survivalGoal } from '../simulation/extendedSurvival';
import { battleReportSummary } from './battleReportView';
import { ruralNote } from './ruralPersonality';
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
import { createRunEndingView } from './runEndingView';
import { survivalContracts } from '../content/survivalContracts';
import { survivalUpgradeDefinitions } from '../content/survivalUpgrades';

/** Full guidance has a scrollable home instead of overflowing the status HUD. */
export function createObjectivesView(state: GameState, mission: MissionDefinition, compact: boolean, feedback?: string) {
  const goal = createLessonGoalView(state, mission);
  const preparing = state.phase === 'preparing' || state.phase === 'wave-complete';
  const terminal = state.phase === 'game-over' || state.phase === 'run-won';
  const ending = terminal ? createRunEndingView(state,mission) : null;
  const preview = createWavePreviewView(state, mission);
  const tutorial = createTutorialView(state, 'dig', { compact, mission });
  const micro = createMicroTutorialView(state, { compact, mission });
  const attraction = createMonsterAttractionView(state);
  const canAttract = resolveRunUnlockedActions(mission, state).includes('place-lair');
  const choices = supplyPlansForMission(mission.id);
  const canChoose = state.phase === 'preparing' && state.wave === 0 && !state.supplyPlanId && choices.length > 0;
  const sections = [
    { title: 'Ledger update', lines: feedback ? [feedback] : [] },
    { title: state.battleLedger?.report.outcome === 'active' ? 'Battle in progress' : 'Last battle', lines: battleReportSummary(state) },
    ...personalitySections(state),
    { title: 'From the farm', lines: [ruralNote(state).jan, ruralNote(state).notice] },
    { title: 'Run charter', lines: terminal && state.survival ? [
      `Seed: ${state.survival.seed} · ${state.survival.version} · ${survivalContracts[state.survival.contract].label}.`,
      ...[...new Set(state.survival.upgrades)].map(id=>`${survivalUpgradeDefinitions[id].label}: ${survivalUpgradeDefinitions[id].description}`),
    ] : survivalPlanningLines(state) },
    { title: terminal ? 'Incident result' : 'Incident goal', lines: ending ? [ending.title,ending.summary,ending.prompt] : [
      state.survival?.extended?'Completion: retire between raids with the Box intact, or reach the 240-raid session limit.':`Completion: hold ${state.survival?survivalGoal(state):mission.winCondition.wavesRequired} ${state.survival?'raids':'waves'} with the Box intact.`,
      ...(state.delivery ? [deliveryStatus(state)!, 'Both crates are required. Alternating Fighters target the Box and the short delivery branch. Wet ground halves walking speed on both sides; attacks and support ranges are unchanged.'] : []),
      state.survival ? 'Contract constraints and survival determine this optional run; Chapter 1 lesson mastery is separate.' : lessonGoalSummary(state, mission),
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
    closeLabel: 'Return to the cellar',
    title: 'Cellar objectives', subtitle: mission.title,
    priorities: createPreparationPriorities(state,mission),
    navigation: [
      {id:'party:open',label:'INCOMING / LIVE PARTY'},
      {id:'roster:open',label:'UNITS'},
      {id:'guide:intruders',label:'ROLE GUIDE'},
      ...(preparing ? [{id:'undo:open',label:'UNDO PREPARATION BUILD'},{id:'blueprint:open',label:'CONSTRUCTION BLUEPRINT'},{id:'show-routes',label:'TACTICAL MAP'},{id:'maintenance:open',label:'MAINTENANCE'}] : []),
      ...(terminal ? [{id:'battle:results',label:'RESULTS'}] : []),
      ...(state.phase==='wave-active' ? [{id:'time:open',label:'PAUSE / TIME'}] : []),
      ...(state.battleLedger ? [{id:'battle:report',label:state.battleLedger.report.outcome==='active'?'CURRENT BATTLE':'LAST BATTLE'}] : []),
    ],
    sections,
    body: sections.flatMap(section => section.lines),
    buttonLabel: 'RETURN TO THE CELLAR',
    actions: [
      ...(state.survival?[{id:'survival:copy-seed',label:'COPY / VIEW SEED'},{id:'survival:setup',label:'START ANOTHER SEED'},{id:'survival:saved',label:'SAVED RUN / EXPORT / IMPORT'},...(preparing?[{id:'gossip:open',label:'VILLAGE GOSSIP'},{id:'farm:open',label:'RESTORE THE FARM'},{id:'survival:expand',label:'EXPAND THE CELLAR'},{id:'survival:posts',label:'MOVE / DISMISS DEFENDERS'},...(state.survival?.nextEvent?.id==='complaint'&&!state.survival.nextEvent.resolved?[{id:'survival:respond',label:'MEND FENCE · 2 MATERIALS'}]:[])]:[]),...(preparing&&state.survival.contract==='standard'&&state.wave>=12?[{id:'survival:retire',label:'RETIRE WITH THE TURNIPS'}]:[])]:[]),
      ...(preparing&&state.survival?.restless&&state.survival.ordinance&&!state.survival.ordinance.waived?[{id:'survival:exemption',label:`WAIVE NOTICE · ${state.survival.ordinance.price.loot} LOOT + ${state.survival.ordinance.price.materials} MATERIALS`}]:[]),
      ...(needsSurvivalChoice(state)?[{id:'survival:choices',label:'CHOOSE UPGRADE'}]:[]),
      ...(canChoose ? [...choices.map(plan=>({ id:`supply:${plan.id}`,label:plan.label.toUpperCase(),disabled:state.resources.loot+plan.delta.loot<0||state.resources.materials+plan.delta.materials<0 })),{ id:'supply:keep-stores',label:'KEEP CURRENT STORES' }] : [])],
  };
}
