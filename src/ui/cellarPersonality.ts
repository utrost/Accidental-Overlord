import {janStorySections} from './cellarCharacters';
import type { GameState } from '../simulation/state';
import { heroDefinitions } from '../content/heroes';

/** Derived, bounded cosmetic text; no new run fields or random-stream consumption. */
export function survivorReviews(state:GameState):{author:string;text:string;stars:number}[] {
  const report=state.battleLedger?.report;
  if(!report||report.outcome==='active'||state.phase==='wave-active')return [];
  return report.intruders.filter(h=>h.status==='escaped').slice(0,3).map((hero,index)=>{
    const quotes=hero.kind==='thief'&&report.lootStolen===0
      ? ['The treasure advertising was wildly optimistic. Left empty-handed.','A disappointing lack of portable treasure. Excellent exits, though.','No Loot for anyone in our party. I shall be contacting the brochure.']
      : hero.damageTaken>0
        ? ['The injuries were not mentioned in the brochure.','A hostile reception. I have the bruises to support this assessment.','Someone tried to subtract my hit points. I object.']
        : ['The exit was the best part. Would leave again.','Nobody validated my heroic parking.','A root cellar with a deeply unreasonable admissions policy.'];
    return {author:`Escaped ${heroDefinitions[hero.kind].label} · wave ${report.wave}`,text:quotes[(report.wave+index)%quotes.length],stars:hero.damageTaken>0?1:2};
  });
}
export function cellarClassification(state:GameState):{rank:number;title:string;reason:string} {
  const rooms=state.rooms.flat().filter(Boolean).length;
  const structures=state.traps.flat().filter(Boolean).length+state.doors.flat().filter(Boolean).length+state.guardZones.flat().filter(Boolean).length;
  if(state.stats.wavesSurvived>=12)return {rank:4,title:'Directorate of Subterranean Hostilities',reason:`${state.stats.wavesSurvived} raids/waves survived. The committee has requested a department.`};
  if(state.resources.rumor>=40)return {rank:3,title:'Regional Vegetable Security Concern',reason:`Rumor is currently ${state.resources.rumor}. The title carries no extra modifier.`};
  if(structures>=3)return {rank:2,title:'Facility of Aggressive Storage',reason:`${structures} traps, Doors and Guard Zones currently installed.`};
  if(rooms>0||state.creatures.length>=2)return {rank:1,title:'Concerned Vegetable Owner',reason:rooms?`${rooms} furnished room tiles currently built.`:`${state.creatures.length} defenders currently resident.`};
  return {rank:0,title:'Ordinary Root Cellar, Allegedly',reason:'No qualifying room, staff or infrastructure milestone yet.'};
}
export function personalitySections(state:GameState) {
  const c=cellarClassification(state),reviews=survivorReviews(state);
  return [...janStorySections(state),{title:'Village classification · cosmetic',lines:[c.title,c.reason,'Classification changes no costs, parties, Rumor or abilities.']},...(reviews.length?[{title:'Survivor reviews · last completed encounter',lines:reviews.map(r=>`${'★'.repeat(r.stars)} · ${r.author}: “${r.text}”`)}]:[])];
}
