import {domainSignature} from './transactionSignature';
import type { Resources,GridPoint } from '../gameLogic';
import { applyUnlockedGameCommand } from './commands';
import { effectiveCapacity, effectiveWaveRumor } from './effectiveRules';
import type { GameCommand } from './events';
import type { MissionUnlockedAction } from './missions';
import type { GameState } from './state';

export type BlueprintCommand = Extract<GameCommand,{type:'dig'|'place-room'}>;
export const BLUEPRINT_LIMIT=64;
export type BlueprintBrush='dig'|'lair'|'treasury';
export function blueprintCommand(mode:BlueprintBrush,point:GridPoint):BlueprintCommand{return mode==='dig'?{type:'dig',...point}:{type:'place-room',room:mode,...point};}
export function quoteBlueprint(state:GameState,commands:readonly BlueprintCommand[],unlocks?:readonly MissionUnlockedAction[]) {
  const candidate=structuredClone(state),cells:{command:BlueprintCommand;ok:boolean;message:string}[]=[];
  const preparing=['preparing','wave-complete'].includes(state.phase);
  for(const command of commands.slice(0,BLUEPRINT_LIMIT)) {
    const result=applyUnlockedGameCommand(candidate,command,unlocks);
    cells.push({command,ok:result.ok,message:result.message});
  }
  const delta:Resources={loot:candidate.resources.loot-state.resources.loot,materials:candidate.resources.materials-state.resources.materials,rumor:candidate.resources.rumor-state.resources.rumor};
  const ok=preparing&&commands.length>0&&commands.length<=BLUEPRINT_LIMIT&&cells.every(c=>c.ok);
  // Full domain snapshot also detects rule changes, room adjacency, phase and unlock changes.
  const signature=JSON.stringify([domainSignature(state),commands,unlocks??null]);
  return {ok,signature,cells,delta,candidate,summary:[
    `${commands.length}/${BLUEPRINT_LIMIT} commands. ${ok?'All commands valid.':'Not ready: fix marked cells, add commands or return to preparation.'}`,
    `Net stores: ${delta.loot} Loot, ${delta.materials} Materials, ${delta.rumor} Rumor.${ok?'':' Estimate for valid steps only; invalid plans cannot be built.'}`,
    `After construction: ${effectiveCapacity(candidate)} defender capacity; ${effectiveWaveRumor(candidate)} Rumor at the next raid/wave start. Connected footprints are included.`,
  ]};
}
export function commitBlueprint(state:GameState,commands:readonly BlueprintCommand[],signature:string,unlocks?:readonly MissionUnlockedAction[]):{ok:boolean;message:string} {
  const quote=quoteBlueprint(state,commands,unlocks);
  if(!quote.ok||quote.signature!==signature)return {ok:false,message:'Blueprint changed or is invalid. Review the current quote; nothing was spent.'};
  // Preserve the caller's state identity, including scene-only fields; no entities/IDs are created.
  Object.assign(state,quote.candidate);
  return {ok:true,message:`Blueprint built atomically: ${commands.length} commands; ${quote.delta.loot} Loot, ${quote.delta.materials} Materials, ${quote.delta.rumor} Rumor.`};
}
