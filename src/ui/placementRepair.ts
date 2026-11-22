import {validatePlacement,describePlacementCommandFailure,type PlacementCommand,type PlacementFailureReason} from '../simulation/placement';
import {requiredPlacementAction} from '../simulation/commands';
import {requiredMaterials,permanentOrdinaryRoutes,activePlacementEscapeRoutes} from '../simulation/placement';
import {effectiveCreature} from '../simulation/effectiveRules';
import {getMission,type MissionUnlockedAction} from '../simulation/missions';
import type {GameState} from '../simulation/state';
import type {GridPoint} from '../gameLogic';
import {createPlayerPlacementCommand,type PlayerPlacementMode} from './playerPlacementCommand';
import type {ModalView} from '../phaser/modalPresenter';
export type PlacementRepair={reason:PlacementFailureReason;title:string;lines:string[];highlight:GridPoint[];actions:{id:string;label:string}[]};
export function createPlacementRepair(state:GameState&{missionId?:string},c:PlacementCommand,unlocked:readonly MissionUnlockedAction[]=[]):PlacementRepair|null {
 const result=unlocked.includes(requiredPlacementAction(c))?validatePlacement(state,c):{ok:false as const,reason:'locked-action' as const};if(result.ok)return null;
 const reason=result.reason,lines=[describePlacementCommandFailure(state,c,reason)],actions:{id:string;label:string}[]=[];
 const tool=(mode:string,action:MissionUnlockedAction,label:string)=>{
  if(mode==='inspect'){actions.push({id:`repair:tool:${mode}`,label});return;}
  if(!unlocked.includes(action)){lines.push(`${label} is locked or unavailable in ${getMission(state.missionId??'')?.title??'this mission'} at this wave.`);return;}
  const legal=state.tiles.some((line,row)=>line.some((_,col)=>validatePlacement(state,createPlayerPlacementCommand(state,mode as PlayerPlacementMode,{row,col})).ok));
  if(legal)actions.push({id:`repair:tool:${mode}`,label});else lines.push(`${label} is unlocked, but no placement is legal with the current floor, stores and phase. Inspect PLAN for the available budget; guidance grants no resources.`);
 };
 if(reason==='rat-capacity-full'||reason==='needs-lair'){lines.push('Build connected Lairs on legal dug floor for capacity; a Lair does not heal or create a purchased defender.');tool('lair','place-lair','CHOOSE LAIR');}
 if(reason==='insufficient-loot'){const cost=c.type==='dig'?1:c.type==='place-creature'?effectiveCreature(state,c.creature).cost.loot??0:0;lines.push(`Have ${state.resources.loot}; short ${Math.max(0,cost-state.resources.loot)} Loot. Survive encounters for ordinary rewards; no repair is purchased here.`);}
 if(reason==='insufficient-materials'){const cost=requiredMaterials(state,c)??0;lines.push(`Have ${state.resources.materials}; short ${Math.max(0,cost-state.resources.materials)} Materials. Digging eligible adjacent rock costs 1 Loot and yields Materials.`);tool('dig','dig','CHOOSE DIG');}
 if(reason==='not-dug'||reason==='not-adjacent-to-dungeon'){lines.push('Start from existing open floor and dig outward. The chosen tool still requires its own legal tile.');tool('dig','dig','CHOOSE DIG');}
 if(reason==='locked-action')lines.push('Mission tools unlock with its teaching waves. Choose an available tool; switching missions does not bypass locks.');
 if(['creature-already-present','room-already-present','trap-already-present','door-already-present','guard-zone-already-present','heart-tile','delivery-tile','reserved-entry'].includes(reason)){lines.push('Inspect this cell and choose another compatible floor tile. Occupants are not removed or refunded by guidance.');tool('inspect','dig','INSPECT CELL');}
 let highlight:GridPoint[]=state.tiles[c.row]?.[c.col]?[{row:c.row,col:c.col}]:[];
 if(reason==='turnip-route-blocked'){
  const routes=protectedPlacementRoutes(state);highlight=[...highlight,...routes];lines.push('Cross marks identify the rejected cell. The highlighted existing ordinary route must remain open, even when every Door closes. Current visitor escape paths are also protected and shown when visitors remain. Dig an alternate open connection before retrying this edit; any work still needs its normal cost and validation.');tool('dig','dig','CHOOSE DIG');
 }
 actions.push({id:'repair:focus',label:reason==='turnip-route-blocked'?'SHOW PROTECTED ROUTE':'SHOW REJECTED CELL'},{id:'repair:planning',label:'OPEN PLAN'});
 return{reason,title:'Repair this placement',lines,highlight:highlight.filter((p,i,a)=>a.findIndex(q=>q.row===p.row&&q.col===p.col)===i).slice(0,1296),actions};
}
/** Same permanent-ordinary passability query used by edit validation. */
export function protectedPlacementRoutes(state:GameState):GridPoint[]{return [...permanentOrdinaryRoutes(state),...activePlacementEscapeRoutes(state)].flat();}
export function placementRepairModal(v:PlacementRepair):ModalView{return{kind:'planning',closeLabel:'Return without spending',eyebrow:'Placement guidance',title:v.title,subtitle:'Read and choose a tool · no automatic correction',body:v.lines,buttonLabel:'RETURN WITHOUT SPENDING',actions:v.actions};}
