import type {GameState} from '../simulation/state';
import type {PlacementCommand} from '../simulation/placement';
import {validatePlacement} from '../simulation/placement';
import {getMission,resolveRunUnlockedActions} from '../simulation/missions';
import type {SimEvent} from '../simulation/events';
import type {ModalView} from '../phaser/modalPresenter';
export type FirstMoves={ratId?:string;encounter:boolean;inspected:boolean;dismissed:boolean};
export const createFirstMoves=():FirstMoves=>({encounter:false,inspected:false,dismissed:false});
export function recordFirstMoveCommand(f:FirstMoves,c:PlacementCommand,ok:boolean,id?:string){if(ok&&c.type==='place-creature'&&c.creature==='rat'&&!f.ratId)f.ratId=id;}
export function recordFirstMoveEvents(f:FirstMoves,events:readonly SimEvent[]){if(f.ratId&&events.some(e=>e.type==='creature-damaged'&&e.creatureId===f.ratId||e.type==='hero-damaged'&&e.attackerId===f.ratId))f.encounter=true;}
export function recordFirstMoveInspection(f:FirstMoves,id?:string){if(f.encounter&&id===f.ratId)f.inspected=true;}
export function firstMoveView(state:GameState&{missionId?:string},f:FirstMoves){
 if(state.missionId!=='root-cellar-allegedly')return null;
 const unlocked=resolveRunUnlockedActions(getMission(state.missionId)!,state);
 const example=!f.ratId&&unlocked.includes('place-creature')?state.tiles.flatMap((line,row)=>line.map((_,col)=>({row,col}))).find(p=>validatePlacement(state,{type:'place-creature',creature:'rat',...p}).ok):undefined;
 const living=state.creatures.find(c=>c.id===f.ratId);
 const lossRetained=state.battleLedger?.report.defenses.some(d=>d.id===f.ratId&&d.lost)??false;
 const step=!f.ratId?'place':!f.encounter?'encounter':!f.inspected?'inspect':'done';
 const title=step==='place'?'1/3 · Station one Rat':step==='encounter'?'2/3 · Watch its first encounter':step==='inspect'?'3/3 · Inspect what happened':'First moves complete';
 const line=step==='place'?example?'Choose RAT, then a highlighted example or any legal floor. The example is optional; only your placement pays.':'No affordable Rat placement is available now. PLAN explains stores and capacity; the task never supplies free resources.':step==='encounter'?living?'Use WAVE twice when ready. The task advances when your Rat attacks or takes damage. You can pause with SPACE/K or INFO → TIME.':'Your first Rat left before engaging. Inspect the last battle or reset for another attempt; this guidance never replaces it for free.':step==='inspect'?living?'Select LOOK, tap your Rat, or use UNITS → FIND to read its current HP and intent. Opening inspection pauses only when requested; no healing is granted.':lossRetained?'Your Rat was lost. Open LAST BATTLE to review its recorded loss instead; no living HP is invented.':'The latest report no longer contains your first Rat. Hide this optional task or reset to try it again; its old loss is not reconstructed.':'You placed a defender, saw an actual encounter and inspected the result. Continue freely; survival is the incident goal.';
 return{step,title,line,example,lossRetained,living:living?.id,visible:!f.dismissed&&step!=='done',actions:step==='place'&&example?[{id:'first:example',label:'FIND EXAMPLE'}]:step==='inspect'&&(living||lossRetained)?[{id:living?'first:inspect':'first:report',label:living?'FIND MY RAT':'LAST BATTLE'}]:step==='encounter'&&living?[{id:'first:wave',label:state.phase==='wave-active'?'PAUSE / TIME':'WAVE REVIEW'}]:[]};
}
export function firstMovesModal(state:GameState&{missionId?:string},f:FirstMoves):ModalView|null{const v=firstMoveView(state,f);return v?{kind:'planning',closeLabel:'Return to the map',eyebrow:'Optional first moves',title:v.title,subtitle:'Learn on this cellar · no automatic placement',body:[v.line,'These tasks are optional. R / MON → RAT stations a defender. INFO → LOOK inspects; SPACE/K pauses active combat. WAVE retains its ordinary confirmation. Other legal layouts are valid.',f.dismissed?'Guidance is hidden. SHOW TASK restores its map reminder.':'HIDE TASK removes its reminder; reopen from PLAN → FIRST MOVES.'],buttonLabel:'RETURN TO MAP',actions:[...v.actions,{id:f.dismissed?'first:show':'first:hide',label:f.dismissed?'SHOW TASK ON MAP':'HIDE TASK'}]}:null;}
