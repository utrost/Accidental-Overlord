import type {GridPoint} from '../gameLogic';
import type {ModalView} from '../phaser/modalPresenter';
import type {MissionUnlockedAction} from '../simulation/missions';
import {blueprintCommand,quoteBlueprint,type BlueprintBrush,type BlueprintCommand} from '../simulation/constructionBlueprint';
import type {GameState} from '../simulation/state';
export function constructionView(state:GameState,commands:readonly BlueprintCommand[],unlocks:readonly MissionUnlockedAction[],feedback?:string):ModalView {
 const q=quoteBlueprint(state,commands,unlocks);
 return {kind:'planning',eyebrow:'Construction blueprint',closeLabel:'Keep the sketch on the map',title:'Review construction blueprint',subtitle:'Preparation only · at most 64 commands · nothing spent until COMMIT',
  sections:[{title:'Quote',lines:[...(feedback?[feedback]:[]),...q.summary]},{title:'Sketch / edit',lines:['D / L / T mark planned Dig / Lair / Treasury. A cross marks an invalid step. Choose a brush, then tap cells. Tap the same command again to remove it. Dig first, then switch brush to furnish the new floor.','COMMIT builds the whole valid sketch. CANCEL spends nothing. Pinching, rotating or opening another menu discards the sketch; BACK keeps it.']},{title:'Planned commands',lines:q.cells.length?q.cells.map((c,i)=>`${i+1}. ${c.ok?'VALID':'INVALID'} · ${c.command.type==='dig'?'Dig':c.command.room} ${c.command.row},${c.command.col} · ${c.message}`):['No cells sketched yet.']}],body:[],buttonLabel:'BACK TO SKETCH',
  navigation:[{id:'blueprint:sketch:dig',label:'SKETCH DIG'},...(unlocks.includes('place-lair')?[{id:'blueprint:sketch:lair',label:'SKETCH LAIR'}]:[]),...(unlocks.includes('place-treasury')?[{id:'blueprint:sketch:treasury',label:'SKETCH TREASURY'}]:[])],
  actions:[{id:'blueprint:commit',label:'COMMIT ENTIRE BLUEPRINT',disabled:!q.ok},{id:'blueprint:undo',label:'REMOVE LAST COMMAND',disabled:!commands.length},{id:'blueprint:cancel',label:'CANCEL · SPEND NOTHING'}],
 };
}


/** The hovered command sees preceding planned construction, never a separate placement rule. */
export function blueprintFocusView(state:GameState,sketch:{commands:readonly BlueprintCommand[];mode:BlueprintBrush},point:GridPoint,unlocks?:readonly MissionUnlockedAction[]) {
 const command=blueprintCommand(sketch.mode,point),index=sketch.commands.findIndex(c=>JSON.stringify(c)===JSON.stringify(command));
 const quote=quoteBlueprint(state,index<0?[...sketch.commands,command]:sketch.commands,unlocks),cell=quote.cells[index<0?sketch.commands.length:index];
 const ok=quote.ok&&Boolean(cell?.ok);
 return {ok,highlightColor:ok?0xc7e4ad:0xf0a38e,message:`BLUEPRINT · ${index<0?'Next step':'Planned step'}: ${cell?.message??'Sketch is full; remove a command first.'} ${quote.ok?'':'Fix invalid steps before building. '}${index<0?'Tap to add; no charge.':'Tap again to remove; no charge.'}`};
}
