import type {CreatureState,GameState} from '../simulation/state';
import {creatureActivity} from './entityInspectionView';
export type PreparationRoutine='bedding'|'spoon'|'clipboard';
export function preparationRoutine(state:GameState,c:CreatureState,paused:boolean,reduced:boolean):PreparationRoutine|null{
 if(paused||reduced||c.hp<=0||!['preparing','wave-complete'].includes(state.phase)||state.heroes.length||creatureActivity(state,c)!=='idle')return null;
 return c.kind==='rat'?'bedding':c.kind==='goblin'?'spoon':c.kind==='goose'?'clipboard':null;
}
export function defeatReaction(role:string,reduced:boolean){return{prop:role==='fighter'||role==='shieldbearer'?'shield':role==='thief'?'sack':role==='inspector'?'forms':'cross',duration:reduced?240:600,travel:reduced?0:role==='fighter'||role==='shieldbearer'?8:0,angle:reduced?0:role==='fighter'||role==='shieldbearer'?60:0};}
