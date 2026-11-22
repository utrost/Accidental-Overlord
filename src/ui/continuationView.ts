import {restoreCheckpoint} from '../simulation/survivalCheckpoint';
import {survivalContracts} from '../content/survivalContracts';
import {survivalGoal} from '../simulation/extendedSurvival';
export type ContinuationCard=NonNullable<ReturnType<typeof createContinuationCard>>;
export function createContinuationCard(saved:{checkpoint:string|null;message:string}) {
 if(!saved.checkpoint)return null;const restored=restoreCheckpoint(saved.checkpoint);if(!restored.ok||!restored.state.survival)return null;
 const s=restored.state,run=s.survival!,terminal=s.phase==='run-won'||s.phase==='game-over';
 return{mapCaption:'Abstract saved map · dark rock / earth floor / green Lair / gold Treasury or Box / pale defenders',title:terminal?'Review your saved result':'Continue your cellar',lines:[`${survivalContracts[run.contract].label} · Seed ${run.seed}`,`Raid ${s.wave}/${survivalGoal(s)} · ${terminal?s.phase==='game-over'?'Defeat':run.restorationEnding?'Returned to the farm':run.retired?'Retired':'Goal held':run.extended?'Extended preparation':'Preparation'} · Box ${s.heartHp} HP`,`${s.resources.loot} Loot · ${s.resources.materials} Materials · ${s.creatures.length} defenders`,...(run.extended?[`Farm restoration ${run.farmRestoration??0}/3 · ${run.restless?'Restless village':'Ordinary continuation'}`]:[]),saved.message,'Saved preparation map. Interrupted combat restarts here. This preview does not start or replace your run.'],action:{id:'survival:resume',label:terminal?'REVIEW SAVED RESULT':'CONTINUE SAVED RUN'},rows:s.tiles.length,cols:s.tiles[0].length,cells:s.tiles.flatMap((row,r)=>row.map((t,c)=>({row:r,col:c,kind:t.kind,room:s.rooms[r][c],defender:s.creatures.some(x=>x.row===r&&x.col===c),door:!!s.doors[r][c]}))).slice(0,1296)};
}
