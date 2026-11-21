import type { MissionDefinition } from './missions';
import type { GameState } from './state';
import type { PlacementCommand } from './placement';
import type { SimEvent } from './events';

export type LessonProgress = { treasuryBuilt: number; lairsBuilt: number; doorsBuilt: number; trapsBuilt: number; trapsFired: number; trapsRearmed: number; doorsOpened: number; inspectorsIntercepted: number };
export function createLessonProgress(): LessonProgress {
  return { treasuryBuilt: 0, lairsBuilt: 0, doorsBuilt: 0, trapsBuilt: 0, trapsFired: 0, trapsRearmed: 0, doorsOpened: 0, inspectorsIntercepted: 0 };
}
export function recordLessonCommand(state: GameState, command: PlacementCommand): void {
  const p = state.lessonProgress;
  if (command.type === 'place-room') p[command.room === 'treasury' ? 'treasuryBuilt' : 'lairsBuilt'] += 1;
  if (command.type === 'place-door') p.doorsBuilt += 1;
  if (command.type === 'place-trap') p.trapsBuilt += 1;
  if (command.type === 'rearm-trap') p.trapsRearmed += 1;
}
export function recordLessonEvents(state: GameState, events: readonly SimEvent[]): void {
  for (const event of events) {
    if (event.type === 'trap-triggered') state.lessonProgress.trapsFired += 1;
    if (event.type === 'door-opened') state.lessonProgress.doorsOpened += 1;
    if (event.type === 'hero-defeated' && event.heroKind === 'inspector'
      && (state.rooms.flat().some(Boolean) || state.traps.flat().some(Boolean) || state.guardZones.flat().some(Boolean))) state.lessonProgress.inspectorsIntercepted += 1;
  }
}
export type LessonGoalView = { title: string; progress: string; achieved: boolean; requiredForCompletion: boolean };

/** Focused lessons evaluate mastery separately from the explicit Box-survival win. */
export function createLessonGoalView(state: GameState, mission: MissionDefinition): LessonGoalView {
  if(state.survival?.extended)return {title:'Survive and retire with the turnips intact',progress:`${state.stats.wavesSurvived} raids held · session limit 240`,achieved:state.phase==='run-won'&&state.heartHp>0,requiredForCompletion:true};
  const p = state.lessonProgress;
  let title: string, achieved: boolean, progress: string;
  switch (mission.id) {
    case 'special-delivery':
      title='Protect BOTH crates through three delivery waves';
      achieved=state.stats.wavesSurvived>=3&&state.heartHp>0&&(state.delivery?.hp??0)>0;
      progress=`${state.stats.wavesSurvived}/3 waves · Box ${state.heartHp} HP · Delivery ${state.delivery?.hp??0}/8 HP`;break;
    case 'visible-wealth-was-a-mistake':
      title = 'Build Treasury and finish with at least the starting Loot reserve';
      achieved = state.phase === 'run-won' && p.treasuryBuilt > 0 && state.resources.loot >= mission.startingResources.loot;
      progress = `${p.treasuryBuilt} Treasury built · reserve ${state.resources.loot}/${mission.startingResources.loot} Loot`; break;
    case 'suspicious-floor-technology':
      title = 'Trigger a trap and pay to rearm it'; achieved = p.trapsFired > 0 && p.trapsRearmed > 0;
      progress = `${p.trapsFired} fired · ${p.trapsRearmed} rearmed`; break;
    case 'municipal-dungeon-rating':
      title = 'Build evidence and intercept an Inspector before it escapes'; achieved = p.inspectorsIntercepted > 0;
      progress = `${p.inspectorsIntercepted} Inspectors intercepted`; break;
    case 'door-with-aspirations':
      title = 'Build a route-safe Door and observe an opener'; achieved = p.doorsBuilt > 0 && p.doorsOpened > 0;
      progress = `${p.doorsBuilt} Doors built · ${p.doorsOpened} openings`; break;
    case 'known-nuisance':
      title = 'Combine Treasury, Lair, Door, and maintained traps';
      achieved = p.treasuryBuilt > 0 && p.lairsBuilt > 0 && p.doorsBuilt > 0 && p.trapsFired > 0 && p.trapsRearmed > 0;
      progress = `${p.treasuryBuilt} Treasury · ${p.lairsBuilt} Lair · ${p.doorsBuilt} Door · ${p.trapsFired} fired/${p.trapsRearmed} rearmed`; break;
    default:
      title = mission.id==='rumor-economy' ? 'Hold all 12 seeded raids' : mission.chapter === 'challenge' ? 'Hold all 20 challenge waves' : 'Protect the Box through all seven teaching waves';
      achieved = state.stats.wavesSurvived >= mission.winCondition.wavesRequired && state.heartHp > 0;
      progress = `${state.stats.wavesSurvived}/${mission.winCondition.wavesRequired} waves`;
  }
  return { title, progress, achieved, requiredForCompletion: mission.id === 'root-cellar-allegedly' || mission.chapter === 'challenge' };
}

export function lessonGoalSummary(state: GameState, mission: MissionDefinition): string {
  const goal = createLessonGoalView(state, mission);
  return `${goal.requiredForCompletion ? 'Goal' : 'Lesson (optional)'}: ${goal.title}. ${goal.achieved ? 'Demonstrated' : state.phase === 'run-won' || state.phase === 'game-over' ? 'Not demonstrated' : 'In progress'} · ${goal.progress}.`;
}
