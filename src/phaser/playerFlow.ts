import {createFirstMoves,firstMoveView,firstMovesModal,recordFirstMoveCommand,recordFirstMoveEvents,recordFirstMoveInspection} from '../ui/firstMoves';
import {createPlacementRepair,placementRepairModal,type PlacementRepair} from '../ui/placementRepair';
import {createWorkspaceLayout,createWorkspaceView} from '../ui/workspaceView';
import {WorkspacePresenter} from './workspacePresenter';
import type {ModalView} from './modalPresenter';
import type {SceneRunState} from './sceneState';
import type {RunInteractionState} from '../ui/runInteraction';
import type {MissionDefinition,MissionUnlockedAction} from '../simulation/missions';
import type {PlacementCommand} from '../simulation/placement';
import type {SimEvent} from '../simulation/events';
import type {Mode} from '../ui/modeView';
import {cancelRunConfirmations} from '../ui/runInteraction';
type Host={state:()=>SceneRunState;interaction:()=>RunInteractionState;mission:()=>MissionDefinition;unlocks:()=>readonly MissionUnlockedAction[];show:(v:ModalView)=>void;clear:()=>void;mode:(m:Mode)=>void;focus:(row:number,col:number,mode:Mode)=>void;find:(id:string)=>void;planning:()=>void;wave:()=>void;time:()=>void;report:()=>void;redraw:()=>void;clearGuidance:()=>void;update:()=>void;action:(id:string)=>void};
export class PlayerFlow {
 first=createFirstMoves();repair?:PlacementRepair;private rejected?:PlacementCommand;workspaceOpen=false;
 readonly workspace:WorkspacePresenter;
 constructor(parent:HTMLElement,private host:Host){this.workspace=new WorkspacePresenter(parent,id=>{if(this.host.interaction().titleOverlayVisible)return;this.host.action(id);});}
 reset(){this.workspaceOpen=false;this.first=createFirstMoves();this.clearRepair();this.workspace.hide();}
 clearRepair(){this.repair=undefined;this.rejected=undefined;this.host.interaction().guidanceTiles=undefined;this.host.interaction().guidanceRejected=undefined;this.host.clearGuidance();}
 command(c:PlacementCommand,ok:boolean,id?:string){if(ok){this.clearRepair();recordFirstMoveCommand(this.first,c,ok,id);}else{this.rejected=c;this.repair=createPlacementRepair(this.host.state(),c,this.host.unlocks())??undefined;}}
 events(e:readonly SimEvent[]){recordFirstMoveEvents(this.first,e);if(e.some(x=>['wave-complete','run-won','game-over'].includes(x.type)))this.clearRepair();}
 inspected(id?:string){recordFirstMoveInspection(this.first,id);}
 firstBar(){const v=firstMoveView(this.host.state(),this.first);return v?.visible?{title:v.title,detail:v.line,primary:{id:'first:open',label:'Open optional first moves'},actions:[...v.actions.slice(0,1),{id:'first:hide',label:'HIDE'}]}:null;}
 repairBar(){return this.repair?{title:'PLACEMENT NOT APPLIED',detail:this.repair.lines[0],primary:{id:'repair:open',label:'Explain placement and repair'},actions:[{id:'repair:open',label:'HELP'},{id:'repair:clear',label:'CLEAR'}]}:null;}
 render(width:number,height:number,hudBottom:number,scale:number){
  const i=this.host.interaction(),s=this.host.state(),layout=createWorkspaceLayout(width,height,hudBottom,this.workspaceOpen,scale);
  const visible=layout.visible&&!i.titleOverlayVisible&&!i.blueprint&&(s.phase!=='wave-active'||i.playback.paused);
  if(visible)this.workspace.render(createWorkspaceView(s,this.host.mission(),i),layout,true);else this.workspace.hide();
  return visible;
 }
 decorate(view:ModalView,width:number,height:number){
  const actions=[...(view.navigation??[])];
  if(view.title==='Cellar objectives'){
   if(firstMoveView(this.host.state(),this.first))actions.unshift({id:'first:open',label:'OPTIONAL FIRST MOVES'});
   if(createWorkspaceLayout(width,height,0,true,1).eligible)actions.unshift({id:'workspace:open',label:'DOCK PLAN BESIDE MAP'});
  }
  return{...view,navigation:actions};
 }
 handle(id:string):boolean {
  const s=this.host.state(),i=this.host.interaction();
  if(id==='workspace:open'){cancelRunConfirmations(i);this.host.clear();this.workspaceOpen=true;this.host.update();return true;}
  if(id==='workspace:close'){this.workspaceOpen=false;this.workspace.hide();this.host.update();return true;}
  if(id.startsWith('repair:')){
   cancelRunConfirmations(i);
   if(id==='repair:clear'){this.clearRepair();this.host.redraw();this.host.update();return true;}
   if(!this.rejected)return true;
   const current=createPlacementRepair(s,this.rejected,this.host.unlocks());if(!current){this.clearRepair();this.host.update();return true;}this.repair=current;
   if(id==='repair:open'){this.host.show(placementRepairModal(current));return true;}
   if(id==='repair:planning'){this.clearRepair();this.host.planning();return true;}
   if(id==='repair:focus'){this.host.clear();this.host.focus(this.rejected.row,this.rejected.col,'inspect');i.guidanceTiles=current.highlight;i.guidanceRejected=true;this.host.redraw();this.host.update();return true;}
   if(id.startsWith('repair:tool:')){const mode=id.slice(12) as Mode;this.host.clear();this.host.mode(mode);this.clearRepair();this.host.redraw();this.host.update();return true;}
   return true;
  }
  if(!id.startsWith('first:'))return false;
  cancelRunConfirmations(i);const v=firstMoveView(s,this.first);if(!v)return true;
  if(id==='first:open'){const modal=firstMovesModal(s,this.first);if(modal)this.host.show(modal);return true;}
  if(id==='first:hide'||id==='first:show'){this.first.dismissed=id==='first:hide';this.host.clear();i.guidanceTiles=undefined;this.host.redraw();this.host.update();return true;}
  if(id==='first:example'&&v.example){this.host.clear();this.host.focus(v.example.row,v.example.col,'rat');i.guidanceTiles=[v.example];i.guidanceRejected=false;this.host.redraw();this.host.update();return true;}
  if(id==='first:inspect'&&v.living){this.host.clear();this.host.find(v.living);recordFirstMoveInspection(this.first,v.living);this.host.update();return true;}
  if(id==='first:report'){if(this.first.encounter&&!v.living&&v.lossRetained)this.first.inspected=true;this.host.report();return true;}
  if(id==='first:wave'){this.host.clear();if(s.phase==='wave-active')this.host.time();else this.host.wave();return true;}
  return true;
 }
 destroy(){this.workspace.destroy();}
}
