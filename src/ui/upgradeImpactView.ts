import type { GridPoint } from '../gameLogic';
import type { GameState } from '../simulation/state';
import type { ModalView } from '../phaser/modalPresenter';
import { survivalUpgradeDefinitions, type SurvivalUpgradeId, type SurvivalUpgradeEffects } from '../content/survivalUpgrades';
import { effectiveCapacity, effectiveCreature, effectiveRoomCost, effectiveTrap, effectiveWaveRumor, effectiveFungusBudget, isolatedGuardDamageBonus, shelteredDamageBonus } from '../simulation/effectiveRules';
import { needsSurvivalChoice } from '../simulation/survivalUpgrades';
import { activeOrdinance } from '../simulation/villagePressure';
import { fungusCanReach } from '../simulation/fungusTender';
import { getConnectedRoomGroup } from '../simulation/roomGroups';

export type UpgradePoint = GridPoint & {label:string;kind:'benefit'|'context'|'drawback'};
export type UpgradeImpact = {id:SurvivalUpgradeId;name:string;lines:string[];points:UpgradePoint[];totalPoints:number};
/** Candidate shares immutable world input; only its upgrade list is copied. No live HP or offers change. */
export function createUpgradeImpact(state:GameState,id:string):UpgradeImpact|null {
  if(!state.survival||!needsSurvivalChoice(state)||!state.survival.pendingOffers.includes(id as SurvivalUpgradeId)||!Object.hasOwn(survivalUpgradeDefinitions,id))return null;
  const key=id as SurvivalUpgradeId,definition=survivalUpgradeDefinitions[key];
  if(!definition.repeatable&&state.survival.upgrades.includes(key))return null;
  const candidate={...state,survival:{...state.survival,upgrades:[...state.survival.upgrades,key]}};
  const before=effectiveTrap(state),after=effectiveTrap(candidate),rat=effectiveCreature(state,'rat'),nextRat=effectiveCreature(candidate,'rat');
  const grants: Readonly<SurvivalUpgradeEffects> = definition.effects;
  const lines: string[] = [definition.description];
  if (grants.lootGrant || grants.materialsGrant || grants.rumorGrant) lines.push(
    `Immediate supplies: Loot ${state.resources.loot} → ${state.resources.loot+(grants.lootGrant??0)}; Materials ${state.resources.materials} → ${state.resources.materials+(grants.materialsGrant??0)}; Rumor ${state.resources.rumor} → ${state.resources.rumor+(grants.rumorGrant??0)}.`,
  );
  if (rat.hp !== nextRat.hp || rat.cost.loot !== nextRat.cost.loot) lines.push(
    `Rat maximum HP ${rat.hp} → ${nextRat.hp}; future hiring ${rat.cost.loot} → ${nextRat.cost.loot} Loot.`,
  );
  if (effectiveCapacity(state) !== effectiveCapacity(candidate)) lines.push(
    `Capacity ${effectiveCapacity(state)} → ${effectiveCapacity(candidate)}. Existing defenders keep their beds.`,
  );
  if (before.damage !== after.damage || before.materialCost !== after.materialCost || before.resetCost.materials !== after.resetCost.materials) lines.push(
    `Spike damage ${before.damage} → ${after.damage}; new trap ${before.materialCost} → ${after.materialCost}, rearm ${before.resetCost.materials} → ${after.resetCost.materials} Materials.`,
  );
  if (effectiveRoomCost(state,'lair') !== effectiveRoomCost(candidate,'lair') || effectiveRoomCost(state,'treasury') !== effectiveRoomCost(candidate,'treasury')) lines.push(
    `Future Lair ${effectiveRoomCost(state,'lair')} → ${effectiveRoomCost(candidate,'lair')}; future Treasury ${effectiveRoomCost(state,'treasury')} → ${effectiveRoomCost(candidate,'treasury')} Materials. Existing construction is not refunded.`,
  );
  if (effectiveFungusBudget(state) !== effectiveFungusBudget(candidate)) lines.push(
    `Fungus healing budget ${effectiveFungusBudget(state)} → ${effectiveFungusBudget(candidate)} HP next raid.`,
  );
  if (effectiveWaveRumor(state) !== effectiveWaveRumor(candidate)) lines.push(
    `Before-raid Rumor change ${effectiveWaveRumor(state)} → ${effectiveWaveRumor(candidate)} (final Rumor floors at zero).`,
  );
  const ordinance = activeOrdinance(state);
  lines.push(ordinance ? `Comparisons include the current ${ordinance.replaceAll('-',' ')} ordinance and effective limits.` : 'No active next-raid ordinance. Other effective costs and values are unchanged.');
  if(state.traps.flat().some(t=>t?.module&&t.module!=='spike'))lines.push('Spring and Alarm modules keep zero damage, 2 Material rearms and no reclamation refund. New traps still start as spikes.');
  lines.push('This candidate is not applied. Map marks explain current eligibility, not guaranteed damage, healing or victory.');
  const points:UpgradePoint[]=[];
  const add=(point:GridPoint,label:string,kind:UpgradePoint['kind'])=>{const duplicate=points.find(p=>p.row===point.row&&p.col===point.col);if(duplicate){if(!duplicate.label.includes(label))duplicate.label+=' · '+label;}else points.push({...point,label,kind});};
  for(const creature of state.creatures) {
    const old=effectiveCreature(state,creature.kind),next=effectiveCreature(candidate,creature.kind);
    if(next.hp!==old.hp)add(creature,`+${next.hp-old.hp} max/current HP`,'benefit');
    if(key==='lone-watch'&&['rat','goblin'].includes(creature.kind)) {
      const delta=isolatedGuardDamageBonus(candidate,creature)-isolatedGuardDamageBonus(state,creature);
      add(creature,delta?`+${delta} damage · isolated post`:'No isolated bonus here',delta?'benefit':'context');
    }
    if(key==='spore-network'&&creature.kind==='fungus') {
      add(creature,`+${effectiveFungusBudget(candidate)-effectiveFungusBudget(state)} budget · Lair network reach 3`,'benefit');
      for(const target of state.creatures.filter(c=>c.kind!=='fungus')) {
        const oldReach=fungusCanReach(state,creature,target),newReach=fungusCanReach(candidate,creature,target);
        add(target,newReach&&!oldReach?'New Fungus network reach':newReach?'Already in Fungus range':'Outside Fungus range',newReach&&!oldReach?'benefit':'context');
      }
    }
    if(key==='guarded-burrow'&&['rat','goblin'].includes(creature.kind)) {
      const delta=shelteredDamageBonus(candidate,creature)-shelteredDamageBonus(state,creature);
      add(creature,delta?`+${delta} damage · connected Lair`:'No connected-Lair bonus here',delta?'benefit':'context');
    }
  }
  for(let row=0;row<state.tiles.length;row++)for(let col=0;col<state.tiles[row].length;col++) {
    const at={row,col};
    if(state.traps[row]?.[col]&&(!state.traps[row][col]?.module||state.traps[row][col]?.module==='spike')&&['sharp-scrap','salvaged-springs','quiet-ledger','reclamation-club'].includes(key)) {
      const delta=after.damage-before.damage;
      add(at,key==='reclamation-club'?`${delta} damage · recover 1M only if fired`:`${delta>=0?'+':''}${delta} damage · rearm ${after.resetCost.materials}M`,delta<0?'drawback':'benefit');
    }
    if(state.rooms[row]?.[col]==='lair'&&['guarded-burrow','spore-network'].includes(key)) {
      const connected=(getConnectedRoomGroup(state.rooms,at)?.size??0)>=2;
      add(at,key==='guarded-burrow'?(connected?'Connected Lair: bonus eligible':'Single Lair: no damage bonus'):'Lair-network path (range/budget still required)',connected?'benefit':'context');
    }
  }
  return {id:key,name:definition.label,lines,points:points.slice(0,64),totalPoints:points.length};
}
export function upgradeImpactModal(impact:UpgradeImpact):ModalView {
  return {kind:'planning',closeLabel:'Return to fixed improvement choices',title:`Review: ${impact.name}`,subtitle:'Compare before choosing · live run unchanged',body:impact.lines,
    sections:[{title:'Candidate rules and tradeoffs',lines:impact.lines},{title:'Current map eligibility',lines:impact.points.length?[...impact.points.slice(0,12).map(p=>`${p.row},${p.col}: ${p.label}`),...(impact.totalPoints>12?[`${impact.totalPoints} affected/inspected positions in total; map marks capped at 64.`]:[])]:['No current positions receive a spatial mark. Cost/pressure/capacity effects above may still apply to future work.']}],
    buttonLabel:'RETURN TO FIXED CHOICES',actions:[{id:`upgrade-map:${impact.id}`,label:'SHOW ELIGIBILITY ON MAP'},{id:`upgrade:${impact.id}`,label:`CHOOSE ${impact.name.toUpperCase()}`} ]};
}
