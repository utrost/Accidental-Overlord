import type {GridPoint,TrapCell} from '../gameLogic';
import {manhattanDistance} from '../gameLogic';
import type {GameState,HeroState} from './state';
import {effectiveTrap} from './effectiveRules';
import {findGridPath} from './pathfinding';
export const trapModules=['spike','spring','alarm'] as const;
export type TrapModule=typeof trapModules[number];
export function trapModuleRules(state:GameState,trap:NonNullable<TrapCell>){
 const base=effectiveTrap(state),module=trap.module??'spike';
 return{module,label:module==='spike'?base.label:module==='spring'?'Spring Trap':'Alarm Trap',damage:module==='spike'?base.damage:0,resetCost:module==='spike'?base.resetCost?.materials??0:2,uses:module==='spike'?base.usesPerWave:1};
}
export function replaceTrapModule(state:GameState,at:GridPoint,module:TrapModule):{ok:boolean;message:string}{
 const trap=state.traps[at.row]?.[at.col];
 if(!state.survival||!['preparing','wave-complete'].includes(state.phase)||!trap||!trapModules.includes(module))return{ok:false,message:'Trap modules require an existing trap during Rumor Economy preparation.'};
 if((trap.module??'spike')===module)return{ok:false,message:'That module is already fitted. Nothing spent.'};
 if(state.resources.materials<2)return{ok:false,message:'Replacement needs 2 Materials. Nothing spent.'};
 state.resources.materials-=2;if(module==='spike')delete trap.module;else trap.module=module;
 return{ok:true,message:`${trapModuleRules(state,trap).label} fitted for 2 Materials. ${trap.usesRemaining?'Still armed.':'Still fired; paid rearm is separate.'} No refund.`};
}
export function pushbackDestination(state:GameState,hero:HeroState,previous:GridPoint):GridPoint|undefined{
 if(manhattanDistance(hero,previous)!==1||!state.tiles[previous.row]?.[previous.col]||state.tiles[previous.row][previous.col].kind==='rock'||state.doors[previous.row]?.[previous.col]?.state==='closed'||state.doors[hero.row]?.[hero.col]?.state==='closed')return;
 return{...previous};
}
export function alarmResponders(state:GameState,hero:HeroState){return state.creatures.filter(c=>{
 if(c.hp<=0||c.kind!=='rat'&&c.kind!=='goblin'||manhattanDistance(c,hero)>3)return false;
 const path=findGridPath({start:c,goal:hero,rows:state.tiles.length,cols:state.tiles[0].length,isPassable:p=>state.tiles[p.row][p.col].kind!=='rock'&&state.doors[p.row]?.[p.col]?.state!=='closed'});
 return path.length>0&&path.length<=4;
});}
