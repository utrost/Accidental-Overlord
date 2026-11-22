import type {ModalView} from '../phaser/modalPresenter';
import type {GameState} from '../simulation/state';
import {farmMilestones,gossipOffer,projectOffer,type GossipDirection} from '../simulation/cellarProjects';
import {heroDefinitions} from '../content/heroes';
export function gossipView(state:GameState,direction?:GossipDirection,feedback?:string):ModalView {
 const offers=(['treasure','safety'] as const).map(id=>({id,...gossipOffer(state,id)}));
 const selected=offers.find(o=>o.id===direction);
 return {kind:'planning',closeLabel:'Cancel gossip without spending',title:'Village gossip',subtitle:'Optional · 3 Loot + 1 Material · one quiet upcoming raid',
  sections:[{title:'How gossip works',lines:[...(feedback?[feedback]:[]),'Available from the preparation before raid 7, once per quiet raid. Treasure gossip replaces one non-lead visitor with a Thief; safety complaints replace one with an Inspector. No extra slots or hidden strength modifier. Fixed world events and ordinances keep their terms.','The selected party stays fixed through later construction and checkpoint restore. Specialist targets still use ordinary live reachability and fallback rules. No choice preserves ordinary planning. This does not waive a village notice.']},...offers.map(o=>({title:`${o.id==='treasure'?'Treasure gossip':'Safety complaint'}${o.id===direction?' · REVIEWING':''}`,lines:[o.message,`Raid ${o.plan.wave} · ${o.plan.entryId} entry ${o.plan.entry.row},${o.plan.entry.col} · EXACT PARTY: ${o.plan.heroKinds.map(k=>heroDefinitions[k].label).join(' → ')}.`,...(o.id===direction?['Confirm below to pay 3 Loot + 1 Material. Back cancels without spending.']:[])]}))],body:[],buttonLabel:'CANCEL · KEEP CURRENT PARTY',
  navigation:offers.map(o=>({id:`gossip:review:${o.id}`,label:o.id==='treasure'?'REVIEW TREASURE':'REVIEW SAFETY',selected:o.id===direction})),
  actions:selected?[{id:`gossip:confirm:${selected.id}`,label:'CONFIRM GOSSIP · PAY 3 LOOT + 1 MATERIAL',disabled:!selected.ok}]:[],
 };
}
export function farmProjectView(state:GameState,confirm=false,feedback?:string):ModalView {
 const q=projectOffer(state);
 return {kind:'planning',closeLabel:'Return without investing',title:'Restore the farm',subtitle:`${q.progress}/3 finite projects · voluntary · no combat bonus`,
  sections:[{title:'The agreement',lines:[...(feedback?[feedback]:[]),'Standard run only, after choosing continuation at raid 12, between raids before the 240-raid limit. Short contracts keep their original goals. There is no deadline or automatic deduction.','Each project consumes defense reserves once. No healing, income, Rumor reduction, upgrade, stat bonus or repeated reward. After all three, choose an explicit farm ending, ordinary retirement, or keep defending. Pending upgrades do not block an explicit ending.']},...farmMilestones.map((m,i)=>({title:`${i<q.progress?'COMPLETE':i===q.progress?'NEXT':'LATER'} · ${m.name}`,lines:[`${m.loot} Loot + ${m.materials} Materials. ${i<q.progress?m.story:'Paid in this order; reserves remain available if you choose not to invest.'}`]})),{title:'Current choice',lines:[q.eligible?(q.milestone?`${confirm?'CONFIRM':'REVIEW'}: pay ${q.milestone.loot} Loot + ${q.milestone.materials} Materials for ${q.milestone.name}. Stores now ${state.resources.loot} Loot / ${state.resources.materials} Materials. ${q.ok?'Affordable.':'Insufficient reserves.'}`:'All three projects complete. No further purchase is available.'):'Continue the standard run after raid 12 to open these voluntary projects.']}],body:[],buttonLabel:'KEEP DEFENSE RESERVES',
  actions:[...(q.milestone&&q.eligible?[{id:confirm?'farm:confirm':'farm:review',label:confirm?'CONFIRM PROJECT · PAY EXACT COST':'REVIEW NEXT PROJECT',disabled:!q.ok}]:[]),...(q.eligible&&q.progress===3?[{id:'farm:ending-review',label:'REVIEW FARM ENDING'}]:[])],
 };
}
