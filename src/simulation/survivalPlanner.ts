import { activeEntries, primaryEntry } from './board';
import type { HeroKind } from '../gameLogic';
import type { GameState } from './state';
import { effectiveWaveRumor } from './effectiveRules';
import { seededNumber } from './seededRandom';
import { createWaveTargetPressure } from './waveTargetPressure';
import type { SurvivalRaidPlan } from './survivalTypes';

export function createSurvivalRaidPlan(state: GameState): SurvivalRaidPlan {
  const run = state.survival!;
  if(run.gossip?.raid===state.wave+1)return structuredClone(run.gossip.plan);
  const wave = state.wave + 1,
    targets = createWaveTargetPressure(state);
  const effectiveRumor = Math.max(0, state.resources.rumor + effectiveWaveRumor(state));
  const budget = Math.min(
    5,
    1 +
      Math.floor((wave - 1) / 3) +
      (wave > 3 && seededNumber(run.streams.parties, wave * 16 + 15) < 0.4 ? 1 : 0) +
      (wave > 3 && effectiveRumor >= 60 ? 1 : 0),
  );
  const pool: HeroKind[] = ['fighter'];
  if (wave >= 2 && targets.reachableTreasuryCount > 0) pool.push('thief');
  if (wave >= 3 && targets.reachableArmedTrapCount > 0) pool.push('scout');
  if (wave >= 5 && targets.reachableEvidenceCount > 0) pool.push('inspector');
  if (wave >= 7) pool.push('priest');
  const heroKinds: HeroKind[] = ['fighter'];
  for (let index = 1; index < budget; index++)
    { const choice=pool[Math.floor(seededNumber(run.streams.parties, wave * 16 + index) * pool.length)]; heroKinds.push(choice === 'priest' && heroKinds.includes('priest') ? 'fighter' : choice); }
  // From raid two, seeds also vary the lead specialist when an eligible objective exists.
  if (budget === 1 && wave > 1 && pool.length > 1)
    heroKinds[0] = pool[Math.floor(seededNumber(run.streams.parties, wave * 16) * pool.length)];
  if(wave>=8&&seededNumber(run.streams.parties,wave*16+13)<.6){const index=heroKinds.findIndex((kind,i)=>i>0&&kind==='fighter');if(index>=0)heroKinds[index]='shieldbearer';}
  const entries=activeEntries(state,wave);
  const event=run.nextEvent?.raid===wave?run.nextEvent:undefined;
  if(event?.id==='inspection')heroKinds[heroKinds.length-1]=targets.reachableEvidenceCount>0?'inspector':'fighter';
  const entry=entries.find(e=>e.id===event?.entryId)??entries[Math.floor(seededNumber(run.streams.parties,wave*16+14)*entries.length)];
  return { wave, eventId:event?.id??'quiet',entryId:entry.id,entry:{row:entry.row,col:entry.col},heroKinds, heroesToSpawn: heroKinds.length, budget, effectiveRumor };
}

/** One entry seam for preview routes, highlights, camera landmarks and active combat. */
export function previewEntry(state:GameState){
  if(!state.survival)return primaryEntry(state);
  if(state.phase==='wave-active'||state.phase==='run-won'||state.phase==='game-over')return state.survival.committedRaid?.entry??primaryEntry(state);
  return createSurvivalRaidPlan(state).entry;
}
