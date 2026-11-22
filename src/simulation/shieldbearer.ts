import type {GridPoint} from '../gameLogic';
import {manhattanDistance} from '../gameLogic';
import type {GameState,HeroState} from './state';
/** Last movement determines facing, independently of the attacker; no instant auto-turning. */
export function shieldProtection(state:GameState,target:HeroState,attacker:GridPoint|undefined,amount:number){
 if(!attacker||amount<=1||manhattanDistance(attacker,target)===0)return{damage:amount,prevented:0};
 const shield=state.heroes.find(b=>{
  if(b.kind!=='shieldbearer'||b.hp<=0||b.escaping||manhattanDistance(b,target)>1||target.kind==='shieldbearer'&&target!==b)return false;
  if(state.doors[b.row]?.[b.col]?.state==='closed'||state.doors[target.row]?.[target.col]?.state==='closed')return false;
  const facing=b.facing??{row:0,col:1};return (attacker.row-b.row)*facing.row+(attacker.col-b.col)*facing.col>0;
 });
 return shield?{damage:amount-1,prevented:1,shieldId:shield.id}:{damage:amount,prevented:0};
}
