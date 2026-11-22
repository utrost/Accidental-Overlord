import {createViewportLayout} from './viewportLayout';
import {createObjectivesView} from './objectivesView';
import {createContextualInspection} from './contextualInspection';
import {resolveRunUnlockedActions,type MissionDefinition} from '../simulation/missions';
import type {GameState} from '../simulation/state';
import type {RunInteractionState} from './runInteraction';
export function createWorkspaceLayout(width:number,height:number,hudBottom:number,open:boolean,textScale:number){const layout=createViewportLayout(width,height,textScale);const eligible=width>=1100&&height>=720;return{eligible,visible:eligible&&open,x:10,y:hudBottom+12,width:layout.hudWidth,height:Math.max(44,height-hudBottom-(height-layout.map.height)-30)};}
export function createWorkspaceView(s:GameState,m:MissionDefinition,i:RunInteractionState){
 const plan=createObjectivesView(s,m,false),inspection=i.mode==='inspect'&&i.focusedTile?createContextualInspection(s,i.focusedTile,i.inspectionSelection,resolveRunUnlockedActions(m,s)):null;
 return{title:'Cellar workspace',status:s.phase==='wave-active'?'Combat paused · map interaction remains available. Resume explicitly from TIME.':'Live preparation · purchases still use ordinary validation.',inspection:inspection?{title:inspection.title,line:inspection.line,action:inspection.action}:null,sections:plan.sections.filter(x=>['Ledger update','Incident goal','Incident result','Next wave & coverage','Last battle','Battle in progress','Run charter'].includes(x.title)),actions:[...plan.priorities,...plan.navigation,...plan.actions]};
}
