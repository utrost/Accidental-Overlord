import {prepareWorldEvent} from './worldEvents';
import {domainSignature} from './transactionSignature';
import {createSurvivalRaidPlan} from './survivalPlanner';
import type {GameState} from './state';
import type {SurvivalRaidPlan} from './survivalTypes';

export type GossipDirection='treasure'|'safety';
export const GOSSIP_PRICE={loot:3,materials:1} as const;
export const farmMilestones=[
  {name:'Mend the farmhouse roof',loot:12,materials:8,story:'The rain now requires an appointment.'},
  {name:'Restore the orchard fence',loot:20,materials:12,story:'The apples have accepted the revised boundary.'},
  {name:'Reopen the farm kitchen',loot:28,materials:16,story:'One table. Several spoons. A peace conference with soup.'},
] as const;
const signature=domainSignature;
const preparing=(s:GameState)=>['preparing','wave-complete'].includes(s.phase);
export function gossipOffer(state:GameState,direction:GossipDirection) {
  const run=state.survival,preview=structuredClone(state);
  const event=prepareWorldEvent(preview);
  const plan:SurvivalRaidPlan=run?createSurvivalRaidPlan(preview):{wave:state.wave+1,heroKinds:[],heroesToSpawn:0,budget:0,effectiveRumor:0,eventId:'quiet',entryId:'front',entry:{row:0,col:0}};
  const desired=direction==='treasure'?'thief':'inspector';
  const index=plan.heroKinds.findIndex((kind,index)=>index>0&&kind!==desired);
  const available=Boolean(run&&preparing(state)&&state.wave>=6&&state.wave<240&&plan.eventId==='quiet'&&run.gossip?.raid!==plan.wave&&index>0);
  const message=!available?'Gossip needs preparation before raid 7 or later, a quiet event, and an unchanged non-lead slot. Fixed events and already-paid parties cannot be redirected.':`Replace visitor ${index+1} with one ${desired}. Lead, size, entrance, HP, Rumor and ordinances stay unchanged. A specialist without a reachable target uses its ordinary fallback.`;
  if(available)plan.heroKinds[index]=desired;
  const affordable=state.resources.loot>=GOSSIP_PRICE.loot&&state.resources.materials>=GOSSIP_PRICE.materials;
  return {ok:available&&affordable,available,plan,event,price:GOSSIP_PRICE,signature:signature(state),message:message+(!affordable?' Need 3 Loot and 1 Material.':'')};
}
export function commitGossip(state:GameState,direction:GossipDirection,quote:string) {
  const offer=gossipOffer(state,direction);
  if(!offer.ok||offer.signature!==quote)return {ok:false,message:'Gossip quote changed or is unavailable. Nothing was spent.'};
  state.resources.loot-=offer.price.loot;state.resources.materials-=offer.price.materials;
  state.survival!.nextEvent=offer.event;
  state.survival!.gossip={raid:offer.plan.wave,direction,plan:structuredClone(offer.plan)};
  return {ok:true,message:`Gossip paid once for raid ${offer.plan.wave}. The displayed party is fixed; no further charge at WAVE.`};
}
export function projectOffer(state:GameState) {
  const run=state.survival,progress=run?.farmRestoration??0,milestone=farmMilestones[progress];
  const eligible=Boolean(run&&run.contract==='standard'&&run.extended&&!run.retired&&state.wave>=12&&state.wave<240&&preparing(state));
  const ok=Boolean(eligible&&milestone&&state.resources.loot>=milestone.loot&&state.resources.materials>=milestone.materials);
  return {ok,eligible,progress,milestone,signature:signature(state)};
}
export function purchaseProject(state:GameState,quote:string) {
  const offer=projectOffer(state);
  if(!offer.ok||!offer.milestone||offer.signature!==quote)return {ok:false,message:'Project quote changed or is unavailable. Nothing was spent.'};
  state.resources.loot-=offer.milestone.loot;state.resources.materials-=offer.milestone.materials;
  state.survival!.farmRestoration=offer.progress+1;
  return {ok:true,message:`${offer.milestone.name} completed. ${offer.milestone.story} No combat bonus or income was granted.`};
}
export function finishRestoration(state:GameState) {
  const offer=projectOffer(state);
  if(!offer.eligible||offer.progress!==farmMilestones.length)return {ok:false,message:'Finish the three projects during standard extended preparation first.'};
  state.survival!.restorationEnding=true;state.survival!.retired=true;state.survival!.pendingOffers=[];state.phase='run-won';
  return {ok:true,message:'Jan returned upstairs to the restored farm. The turnips and remaining reserves are safe.'};
}
