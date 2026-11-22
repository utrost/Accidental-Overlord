import { survivalContracts } from '../content/survivalContracts';
import { canContinueSurvival } from '../simulation/extendedSurvival';
import { SURVIVAL_LIMIT } from '../simulation/extendedSurvival';
import { survivalUpgradeDefinitions } from '../content/survivalUpgrades';
import type { GameState } from '../simulation/state';
import type { MissionDefinition } from '../simulation/missions';
import { lessonGoalSummary } from '../simulation/lessonGoals';
import { supplyPlansForMission } from '../simulation/supplyPlans';

export type RunEndingView = {
  title: string;
  summary: string;
  prompt: string;
};

export function createRunEndingView(state: GameState, mission?: MissionDefinition | null): RunEndingView {
  if (state.survival) {
    const run = state.survival, contract = survivalContracts[run.contract];
    return {
      title: run.restorationEnding?'Jan returned to the restored farm':run.retired ? 'Jan retired with the turnips safe' : state.phase === 'game-over' ? `${contract.label} overrun` : run.extended ? `${run.restless ? 'Restless' : 'Extended'} cellar held` : `${contract.label} · ${contract.raids} raids held`,
      summary: `${run.farmRestoration?`Farm restoration ${run.farmRestoration}/3 · `:''}${state.stats.wavesSurvived} raids held · Box ${state.heartHp} HP · ${state.stats.heroesDefeated} intruders defeated · ${state.stats.ratsLost} defenders lost · Loot ${state.resources.loot} · Rumor ${state.resources.rumor}.`,
      prompt: `Seed ${run.seed} · ${run.version} · ${contract.label}. ${run.upgrades.length} improvements chosen: ${run.upgrades.slice(-6).map(id => survivalUpgradeDefinitions[id].label).join(', ') || 'none'}. ${canContinueSurvival(state) ? `Finish here or choose ordinary continuation or Restless village; later improvements every three raids, retirement between raids, session limit ${SURVIVAL_LIMIT}.` : `${contract.lesson} Resume/export a checkpoint or start another seed or contract.`}`,
    };
  }
  if (mission) {
    const won = state.phase === 'run-won';
    const kind = mission.chapter === 'challenge' ? 'Challenge' : 'Mission';
    return {
      title: `${kind} ${won ? 'survived' : 'lost'}: ${mission.title}`,
      summary: `${state.stats.wavesSurvived}/${mission.winCondition.wavesRequired} waves held · Box ${state.heartHp} HP${state.delivery ? ` · Delivery ${state.delivery.hp}/${state.delivery.maximum} HP${state.delivery.hp===0?' · REQUIRED DELIVERY LOST':''}` : ''} · ${state.stats.heroesDefeated} heroes defeated · ${state.stats.ratsLost} defenders lost · Loot ${state.resources.loot} · Rumor ${state.resources.rumor}.`,
      prompt: `${missionLessons[mission.id] ?? mission.summary} ${lessonGoalSummary(state, mission)}${state.supplyPlanId ? ` Supplies: ${supplyPlansForMission(mission.id).find(plan=>plan.id===state.supplyPlanId)?.label ?? 'Current stores kept'}.` : ''} ${state.survival ? 'Reset to restart the same seed, or choose another seed or incident.' : won ? 'Reset to try another incident.' : 'Reset and try a different defense.'}`,
    };
  }

  if (state.phase === 'run-won') {
    return {
      title: 'Run survived: seven lessons held',
      summary: `The Turnip Box survived wave ${state.wave} with ${state.heartHp} HP. ${state.stats.heroesDefeated} heroes defeated, ${state.stats.ratsLost} defenders lost, Rumor ${state.resources.rumor}.`,
      prompt: 'Jan calls this normal cellar maintenance. Everyone else is updating the maps. Press C or RESET to start over.',
    };
  }

  return {
    title: 'Run lost: Turnip Box smashed',
    summary: `Jan's cellar held for ${state.stats.wavesSurvived} waves before the heroes reached the turnips.`,
    prompt: 'The heroes are confused but victorious. Jan is mostly annoyed about the smashed vegetables. Press C or RESET to try a better floor plan.',
  };
}

export const missionLessons: Record<string, string> = {
  'root-cellar-allegedly': 'Protect the Box while learning each unlocked tool.',
  'visible-wealth-was-a-mistake': 'Treasury is budget and bait: protect the valuables and the escape route.',
  'suspicious-floor-technology': 'Fire and rearm traps; intercept Scouts before they disarm the floor.',
  'municipal-dungeon-rating': 'Guard suspicious evidence and intercept Inspectors before paperwork escapes.',
  'door-with-aspirations': 'Doors buy time on a redundant route; defend the route after an opener passes.',
  'known-nuisance': 'Combine guarded bait, traps, Doors, and replacement defenders.',
  'special-delivery': 'Both crates must survive three waves. Wet floors slow walking on both sides; use dry reinforcement posts and protect the short branch.',
  'hold-20': 'Twenty waves require paid maintenance. Challenge survival is separate from lesson evaluation.',
};
