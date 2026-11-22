import {quoteTrapMaintenance} from '../simulation/maintenance';
import type { GameState } from '../simulation/state';
import type { MissionDefinition } from '../simulation/missions';
import { effectiveCreature } from '../simulation/effectiveRules';
import { needsSurvivalChoice } from '../simulation/survivalUpgrades';
import { createNextWavePlan } from '../simulation/wavePlanning';

export type PriorityAction = { id: string; label: string; description?: string };
export function createPreparationPriorities(state: GameState, mission: MissionDefinition): PriorityAction[] {
  if (!['preparing','wave-complete'].includes(state.phase)) return [];
  const items: PriorityAction[]=[];
  if(state.delivery && state.delivery.hp<state.delivery.maximum)items.push({id:`cellar:focus:${state.delivery.at.row}:${state.delivery.at.col}`,label:`Delivery crate: ${state.delivery.hp} HP`,description:'Protect it too. There is no crate repair.'});
  if(state.battleLedger && state.battleLedger.report.boxAfter<state.battleLedger.report.boxBefore)items.push({id:'battle:report',label:'Inspect the last Box breach',description:`${state.battleLedger.report.boxBefore-state.battleLedger.report.boxAfter} HP lost in the last encounter.`});
  const fired=state.traps.flat().filter(t=>t&&t.usesRemaining===0).length;
  if(fired)items.push({id:'maintenance:open',label:`${fired} trap${fired===1?' needs':'s need'} rearming`,description:`${quoteTrapMaintenance(state).materials} Materials for the full job; review before paying.`});
  const wounded=state.creatures.filter(c=>c.hp<effectiveCreature(state,c.kind).hp).length;
  if(wounded)items.push({id:'roster:open',label:`${wounded} wounded defender${wounded===1?'':'s'}`,description:'Inspect living units and their posts. No automatic healing.'});
  const plan=createNextWavePlan(state,mission);
  const specials=[...new Set(plan.heroKinds.filter(k=>k!=='fighter'))];
  items.push({id:'party:open',label:specials.length?`${specials.map(k=>k[0].toUpperCase()+k.slice(1)).join(' / ')} arriving`:`${plan.heroesToSpawn} incoming visitor${plan.heroesToSpawn===1?'':'s'}`,description:'Review the actual party, objectives and entrances.'});
  return [...items.slice(0,3),{id:needsSurvivalChoice(state)?'survival:choices':'preparation:wave',label:needsSurvivalChoice(state)?'Choose before the next raid':`Prepare ${state.survival?'raid':'wave'} ${state.wave+1}`,description:'Uses the ordinary wave confirmation. Nothing starts here automatically.'}];
}
