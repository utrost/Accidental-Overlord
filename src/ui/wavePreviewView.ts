import { createSurvivalRaidPlan } from '../simulation/survivalPlanner';
import { eventDescription } from '../simulation/worldEvents';
import { effectiveWaveRumor } from '../simulation/effectiveRules';
import { createNextWavePlan } from '../simulation/wavePlanning';
import type { MissionDefinition } from '../simulation/missions';
import type { GameState } from '../simulation/state';
import { type TutorialWavePlan } from '../simulation/tutorialWavePlan';
import { createWaveTargetPressure } from '../simulation/waveTargetPressure';

export type WavePreviewView = {
  summary: string;
  compactSummary: string;
  bark: string;
  reason: string;
};

export function createWavePreviewView(state: GameState, mission?: MissionDefinition | null): WavePreviewView {
  if (state.phase !== 'preparing' && state.phase !== 'wave-complete') return { summary: '', compactSummary: '', bark: '', reason: '' };

  const pressure = createWaveTargetPressure(state);
  const nextWave = state.wave + 1;
  const roomRumor = effectiveWaveRumor(state);
  const effectiveRumor = Math.max(0,state.resources.rumor + roomRumor);
  const plan = createNextWavePlan(state, mission);
  const tutorialPlan = 'lesson' in plan ? plan : null;
  const shieldCount=plan.heroKinds.filter(kind=>kind==='shieldbearer').length;
  const priestCount = plan.heroKinds.filter(kind=>kind==='priest').length;
  const fighterCount = plan.heroKinds.filter(kind => kind === 'fighter').length;
  const thiefCount = plan.heroKinds.filter(kind => kind === 'thief').length;
  const scoutCount = plan.heroKinds.filter(kind => kind === 'scout').length;
  const inspectorCount = plan.heroKinds.filter(kind => kind === 'inspector').length;
  const composition = [
    formatCount(shieldCount,'Shieldbearer','Shieldbearers'),
    formatCount(priestCount,'priest','priests'),
    formatCount(fighterCount, 'fighter', 'fighters'),
    formatCount(thiefCount, 'thief', 'thieves'),
    formatCount(scoutCount, 'scout', 'scouts'),
    formatCount(inspectorCount, 'inspector', 'inspectors'),
  ].filter(Boolean).join(', ');
  const compactSummary = `${state.survival?`Raid ${nextWave} · ${plan.heroesToSpawn}`:`Next wave ${plan.heroesToSpawn}`}: ${[['F', fighterCount], ['T', thiefCount], ['S', scoutCount], ['I', inspectorCount], ['P',priestCount],['B',shieldCount]].filter(([, count]) => Number(count) > 0).map(([role, count]) => `${role}${count}`).join(' ')}${plan.pressure?.addedRole ? ' · Rumor +1' : ''}${state.survival?` · ${createSurvivalRaidPlan(state).entryId} entry`:''}`;
  const rumorText = roomRumor > 0
    ? `effective Rumor ${effectiveRumor} after Treasury pressure`
    : `Rumor ${effectiveRumor}`;

  if (tutorialPlan) {
    return {
      compactSummary,
      summary: `Next wave: ${plan.heroesToSpawn} ${pluralize('hero', plan.heroesToSpawn)} — ${composition}.${plan.pressure?.addedRole ? ' Rumor +1 visitor.' : ''}`,
      bark: createTutorialBark(tutorialPlan),
      reason: createTutorialReason(tutorialPlan),
    };
  }

  return {
    compactSummary,
    summary: `Next wave: ${plan.heroesToSpawn} ${pluralize('hero', plan.heroesToSpawn)} — ${composition}.${plan.pressure?.addedRole ? ' Rumor +1 visitor.' : ''}`,
    bark: shieldCount>0?'Bark: Shieldbearer protection reduces frontal melee by 1. Flank from the sides or use traps; the arrow shows its last step.':priestCount>0 ? 'Bark: A Priest can mend 6 HP across the party, range 2 through open paths. Intercept beside the Priest to interrupt healing; it cannot heal itself.' : createWaveBark({
      fighterCount,
      thiefCount,
      scoutCount,
      inspectorCount,
      effectiveRumor,
      reachableTreasuryCount: pressure.reachableTreasuryCount,
      reachableArmedTrapCount: pressure.reachableArmedTrapCount,
    }),
    reason: state.survival ? `${eventDescription(state)} Entry: ${createSurvivalRaidPlan(state).entryId} (${createSurvivalRaidPlan(state).entry.row},${createSurvivalRaidPlan(state).entry.col}). Why: seed ${state.survival.seed} · ${state.survival.version}; raid ${nextWave}; effective Rumor ${effectiveRumor}; capped party budget ${plan.heroesToSpawn}. Defend specialist targets and the Box. Reopening this preview cannot reroll it.` : mission ? `Why: ${mission.title}, wave ${nextWave}. ${plan.pressure?.summary ?? 'Fixed mission party.'} ${plan.pressure?.active ? 'Counterplay: guard escape routes and limit unnecessary digging and exposed wealth.' : 'Prepare for the shown party using this mission’s unlocked tools.'}` : `Why: Wave ${nextWave}, ${rumorText}, ${formatReachableTargetCount(pressure.reachableTreasuryCount, pressure.totalTreasuryCount, 'Treasury', 'Treasuries')}, ${formatReachableTargetCount(pressure.reachableArmedTrapCount, pressure.totalArmedTrapCount, 'armed trap', 'armed traps')}, ${formatReachableTargetCount(pressure.reachableEvidenceCount, pressure.totalEvidenceCount, 'evidence tile', 'evidence tiles')}${inspectorCount > 0 ? '; Inspector evidence can file Rumor +1 before escape' : ''}.`,
  };
}

function createTutorialBark(plan: TutorialWavePlan): string {
  return `Bark: ${plan.lesson.motivation}`;
}

function createTutorialReason(plan: TutorialWavePlan): string {
  const unlocks = plan.lesson.unlocksAfter.length > 0
    ? ` Unlocks after: ${plan.lesson.unlocksAfter.map(unlock => unlock.toUpperCase()).join(', ')}.`
    : '';
  return `${plan.lesson.title} — ${plan.lesson.playerLesson}${unlocks}`;
}

type WaveBarkInput = {
  fighterCount: number;
  thiefCount: number;
  scoutCount: number;
  inspectorCount: number;
  effectiveRumor: number;
  reachableTreasuryCount: number;
  reachableArmedTrapCount: number;
};

function createWaveBark({
  thiefCount,
  scoutCount,
  inspectorCount,
  effectiveRumor,
  reachableTreasuryCount,
  reachableArmedTrapCount,
}: WaveBarkInput): string {
  if (inspectorCount > 0) return 'Bark: The cellar looks organized. An Inspector is coming to file Rumor +1 evidence citations before escaping with paperwork.';
  if (thiefCount > 0 && scoutCount > 0) {
    return 'Bark: The village heard about gold and suspicious spikes. Thieves and scouts are arguing over who gets bitten first.';
  }
  if (thiefCount > 0) return 'Bark: Someone bragged about the shiny boxes. Thieves are coming for Treasury Loot.';
  if (scoutCount > 0) return 'Bark: Someone noticed the pointy floor. Scouts are coming to poke the traps first.';
  if (effectiveRumor >= 6 && reachableTreasuryCount <= 0 && reachableArmedTrapCount <= 0) {
    return 'Bark: Rumor is loud, but the bait is hidden. Fighters are marching at the turnips.';
  }
  return 'Bark: Bootprints in the carrot beds. Fighters are coming to thump the Turnip Box.';
}

function formatCount(count: number, singular: string, plural: string): string {
  if (count <= 0) return '';
  return `${count} ${count === 1 ? singular : plural}`;
}

function formatReachableTargetCount(reachable: number, total: number, singular: string, plural: string): string {
  if (reachable <= 0 && total > 0) return `no reachable ${singular === 'Treasury' ? singular : plural} (${total} total)`;
  if (reachable <= 0) return singular === 'Treasury' ? 'no Treasury' : `no ${plural}`;
  return `${reachable} ${reachable === 1 ? singular : plural}`;
}

function pluralize(word: string, count: number): string {
  if (count === 1) return word;
  if (word === 'hero') return 'heroes';
  return `${word}s`;
}
