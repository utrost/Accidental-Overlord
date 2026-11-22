import type {MissionUnlockedAction} from '../simulation/missions';
import type {GridPoint} from '../gameLogic';
import {heroDefinitions} from '../content/heroes';
import {creatureDefinitions} from '../content/creatures';
import {storybookAssets} from '../phaser/storybookAssets';
import type {ModalView} from '../phaser/modalPresenter';
import type {GameState} from '../simulation/state';
import {validatePlacement} from '../simulation/placement';
import {trapModuleRules,trapModules} from '../simulation/trapModules';
import {createCreatureInspectionLine,createHeroInspectionLine,createEntityInspectionLines} from './entityInspectionView';
import {createTileFocusView} from './tileFocusView';
import {defenderName,defenderRecord} from './cellarCharacters';
import {resolveRosterTarget} from './unitRosterView';
import type {RunInteractionState} from './runInteraction';
export type InspectionSelection={group:'intruders'|'defenders';id:string};
/** Current identity follows its tile without moving the camera; historical locations have no live identity. */
export function synchronizeInspectionFocus(state:GameState,interaction:RunInteractionState):'moved'|'departed'|'unchanged' {
 if(interaction.mode!=='inspect'||!interaction.inspectionSelection)return 'unchanged';
 const selection=interaction.inspectionSelection,point=resolveRosterTarget(state,selection.group,selection.id);
 if(!point){interaction.inspectionSelection=undefined;interaction.focusedTile=undefined;return 'departed';}
 if(interaction.focusedTile?.row===point.row&&interaction.focusedTile.col===point.col)return 'unchanged';
 interaction.focusedTile=point;return 'moved';
}
export function createContextualInspection(state:GameState,tile:GridPoint,selection?:InspectionSelection,unlocks?:readonly MissionUnlockedAction[]) {
 const entity=selection?(selection.group==='intruders'?state.heroes:state.creatures).find(e=>e.id===selection.id):state.heroes.find(e=>e.row===tile.row&&e.col===tile.col)??state.creatures.find(e=>e.row===tile.row&&e.col===tile.col);
 if(selection&&!entity)return null;
 const point=entity?{row:entity.row,col:entity.col}:tile;
 if(!state.tiles[point.row]?.[point.col])return null;
 const hero=entity&&state.heroes.find(h=>h.id===entity.id),creature=entity&&state.creatures.find(c=>c.id===entity.id);
 const trap=state.traps[point.row]?.[point.col];
 const line=hero?createHeroInspectionLine(state,hero):creature?`${createCreatureInspectionLine(state,creature)} ${defenderName(state,creature)}. ${defenderRecord(state,creature.id)}`:createTileFocusView(state,point).message;
 const rearm=(!unlocks||unlocks.includes('rearm-trap'))&&!entity&&trap?.usesRemaining===0&&validatePlacement(state,{type:'rearm-trap',...point}).ok;
 return {point,selection:hero?{group:'intruders' as const,id:hero.id}:creature?{group:'defenders' as const,id:creature.id}:undefined,
   title:hero?heroDefinitions[hero.kind].label:creature?creatureDefinitions[creature.kind].label:trap?trapModuleRules(state,trap).label:`Tile ${point.row},${point.col}`,
   portrait:entity?storybookAssets[entity.kind].path:undefined,line,
   occupants:[...state.heroes,...state.creatures].filter(e=>e.row===point.row&&e.col===point.col).length,
   action:rearm?{id:`inspect:rearm:${point.row}:${point.col}`,label:`REARM · ${trapModuleRules(state,trap!).resetCost} M`}:{id:'inspect:details',label:'DETAILS'},
 };
}
export function inspectionDetails(state:GameState,tile:GridPoint,selection?:InspectionSelection,unlocks?:readonly MissionUnlockedAction[]):ModalView {
 const view=createContextualInspection(state,tile,selection,unlocks);
 if(!view)return {kind:'view',title:'Selection has left',subtitle:'No stale action is available.',body:['Select a current occupant or tile.'],buttonLabel:'RETURN TO THE CELLAR'};
 return {kind:'view',closeLabel:'Return to the selected map location',title:`${view.title} · ${view.point.row},${view.point.col}`,subtitle:`${view.occupants} current occupants · inspection spends nothing`,
  sections:[{title:'Selected state and intent',lines:[view.line],...(view.portrait?{portrait:{path:view.portrait,alt:view.title}}:{})},{title:'Tile and all current occupants',lines:[createTileFocusView(state,view.point).message,...createEntityInspectionLines(state,view.point)]}],
  body:[],buttonLabel:'RETURN TO THE CELLAR',actions:[...(state.survival&&['preparing','wave-complete'].includes(state.phase)&&state.traps[view.point.row][view.point.col]?trapModules.filter(m=>m!==(state.traps[view.point.row][view.point.col]?.module??'spike')).map(m=>({id:`module:review:${view.point.row}:${view.point.col}:${m}`,label:`FIT ${m.toUpperCase()} · 2 M · KEEP CHARGE`})):[]),...(view.action.id.startsWith('inspect:rearm:')?[view.action]:[]),...state.heroes.filter(h=>h.row===view.point.row&&h.col===view.point.col).map(h=>({id:`roster:focus:intruders:${h.id}`,label:`SELECT ${heroDefinitions[h.kind].label.toUpperCase()} · ${h.id}`})),...state.creatures.filter(c=>c.row===view.point.row&&c.col===view.point.col).map(c=>({id:`roster:focus:defenders:${c.id}`,label:`SELECT ${defenderName(state,c).toUpperCase()}`})),{id:'roster:open',label:'ALL UNITS'},{id:'inspect:clear',label:'CLEAR SELECTION'}],
 };
}
