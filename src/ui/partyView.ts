import type { HeroKind } from '../gameLogic';
import type { GameState } from '../simulation/state';
import type { MissionDefinition } from '../simulation/missions';
import { heroDefinitions } from '../content/heroes';
import { createNextWavePlan } from '../simulation/wavePlanning';
import { createHeroIntentView } from './heroIntentView';
import { resolveSpawnObjective } from '../simulation/objectives';
import { boxPoint, primaryEntry } from '../simulation/board';
import { previewEntry } from '../simulation/survivalPlanner';
import { isDeliveryTile } from '../simulation/deliveryIncident';
import { storybookAssets } from '../phaser/storybookAssets';
import type { ModalView } from '../phaser/modalPresenter';

export type PartyRole = {kind:HeroKind;name:string;count:number;objective:string;image:string;key:string};
export type PartyView = { phase:'Next party'|'In the cellar'|'Run finished';scheduled:number;roles:PartyRole[];entry:string };
const order:HeroKind[]=['fighter','thief','scout','inspector','priest','shieldbearer'];
export function createPartyView(state:GameState,mission:MissionDefinition|null):PartyView {
  if(['run-won','game-over'].includes(state.phase))return {phase:'Run finished',scheduled:0,roles:[],entry:''};
  const active=state.phase==='wave-active';
  const plan=active?null:createNextWavePlan(state,mission);
  const party=active?state.heroes.map(h=>({kind:h.kind,intent:createHeroIntentView(h,state).intent})):plan!.heroKinds.map((kind,index)=>{
    const target=resolveSpawnObjective({...state,wave:state.wave+1},kind,previewEntry(state),index),box=boxPoint(state);
    return {kind,intent:kind==='priest'?'Party support':isDeliveryTile(state,target)?'Delivery crate':target.row===box.row&&target.col===box.col?'Turnip Box':kind==='thief'?'Treasury':kind==='scout'?'Trap':'Evidence'};
  });
  const entry=active?state.survival?.committedRaid?.entry??primaryEntry(state):previewEntry(state);
  return {phase:active?'In the cellar':'Next party',scheduled:active?Math.max(0,state.heroesScheduled-state.heroesSpawnedThisWave):0,entry:`Entrance ${entry.row},${entry.col}`,
    roles:order.flatMap(kind=>{const members=party.filter(p=>p.kind===kind);const art=storybookAssets[kind];return members.length?[{kind,name:heroDefinitions[kind].label,count:members.length,objective:[...new Set(members.map(m=>m.intent))].join(' / '),image:art.path,key:art.key}]:[];})};
}
export function partyDetails(state:GameState,mission:MissionDefinition|null):ModalView {
  const p=createPartyView(state,mission);
  return {kind:'planning',closeLabel:'Return to the cellar',title:p.phase,subtitle:p.entry||'This run is over.',
    body:[p.scheduled?`${p.scheduled} more scheduled visitor${p.scheduled===1?'':'s'} have not entered yet.`:p.phase==='In the cellar'?'All scheduled visitors have entered.':'This is the actual planned party, not a damage or victory forecast.',...(state.delivery?['Alternating Fighters target the Box and Delivery crate. Both must survive. Wet floor halves walking speed for everyone; attack intervals are unchanged.']:[])],
    sections:[{title:'Party instructions',lines:[p.scheduled?`${p.scheduled} more scheduled visitors have not entered yet.`:p.phase==='In the cellar'?'All scheduled visitors have entered.':'Actual next party; construction can change specialist targets.',...(state.delivery?['Alternating Fighters target the Box and Delivery crate. Both must survive. Wet floor halves walking speed for everyone; attack intervals are unchanged.']:[])]},...p.roles.map(r=>({title:`${r.count} × ${r.name}`,portrait:{path:r.image,alt:r.name},lines:[`Objective: ${r.objective}.`,p.phase==='In the cellar'?'Current living occupants only; scheduled arrivals are listed separately.':'Actual next-party composition; construction can change specialist targets.']}))],
    buttonLabel:'RETURN TO THE CELLAR',actions:[{id:'roster:open',label:'LIVE UNITS / HEALTH'},{id:'guide:intruders',label:'ROLE GUIDE'}]};
}
