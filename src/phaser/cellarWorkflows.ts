import {PreparationUndo} from '../simulation/preparationUndo';
import {replaceTrapModule,trapModules,type TrapModule} from '../simulation/trapModules';
import type {ModalView} from './modalPresenter';
import type {GameState} from '../simulation/state';
import type {MissionUnlockedAction} from '../simulation/missions';
import type {RunInteractionState} from '../ui/runInteraction';
import type {Mode} from '../ui/modeView';
import type {BattleReportFilter} from '../ui/battleReportView';
import {constructionView} from '../ui/constructionView';
import {quoteBlueprint,commitBlueprint} from '../simulation/constructionBlueprint';
import {inspectionDetails} from '../ui/contextualInspection';
import {gossipView,farmProjectView} from '../ui/cellarProjectsView';
import {gossipOffer,commitGossip,projectOffer,purchaseProject,finishRestoration,type GossipDirection} from '../simulation/cellarProjects';
import {domainSignature} from '../simulation/transactionSignature';
import {tacticalLayerIds,type TacticalLayer} from '../ui/tacticalLayers';
import {applyPlayerPlacementCommand} from '../ui/playerPlacementCommand';
type WorkflowHost={
 history:PreparationUndo;rebuild:()=>void;state:()=>GameState&{message:string};interaction:()=>RunInteractionState;unlockedActions:()=>readonly MissionUnlockedAction[]|undefined;
 show:(view:ModalView)=>void;clearModal:()=>void;setMode:(mode:Mode)=>void;redraw:()=>void;save:()=>void;updateHud:()=>void;
 planning:(feedback?:string)=>void;tactical:()=>void;report:(filter?:BattleReportFilter)=>void;focus:(row:number,col:number)=>void;results:()=>void;
};
/** Owns review tokens and bounded action routing; all domain changes use pure transactions. */
export class CellarWorkflows {
 private blueprintQuote?:string;
 private gossipQuote?:{direction:GossipDirection;signature:string};
 private farmQuote?:string;
 private moduleQuote?:{signature:string;row:number;col:number;module:TrapModule};
 private trapQuote?:{signature:string;row:number;col:number};
 constructor(private host:WorkflowHost){}
 private get state(){return this.host.state();}
 private get interaction(){return this.host.interaction();}
  clearQuotes() {
    this.moduleQuote=undefined;this.blueprintQuote=undefined;this.gossipQuote=undefined;this.farmQuote=undefined;this.trapQuote=undefined;
  }
  showConstruction(feedback?:string) {
    if(!['preparing','wave-complete'].includes(this.state.phase)){this.host.planning('Blueprints are available only during preparation.');return;}
    this.interaction.blueprint??={commands:[],mode:'dig'};
    const commands=this.interaction.blueprint.commands,unlocks=this.host.unlockedActions()??[];
    this.blueprintQuote=quoteBlueprint(this.state,commands,unlocks).signature;
    this.host.show(constructionView(this.state,commands,unlocks,feedback));
  }
  private showInspection() {
    const point=this.interaction.focusedTile;if(!point)return;
    const view=inspectionDetails(this.state,point,this.interaction.inspectionSelection,this.host.unlockedActions());
    if(this.interaction.historicalFocusNote)view.sections?.unshift({title:'Historical event location',lines:[this.interaction.historicalFocusNote,'The remaining card describes current occupants and structures, not a replay.']});
    this.host.show(view);
  }
  private showGossip(direction?:GossipDirection,feedback?:string) {
    this.gossipQuote=direction?{direction,signature:gossipOffer(this.state,direction).signature}:undefined;
    this.host.show(gossipView(this.state,direction,feedback));
  }
  private showFarm(confirm=false,feedback?:string) {
    this.farmQuote=confirm?projectOffer(this.state).signature:undefined;
    this.host.show(farmProjectView(this.state,confirm,feedback));
  }
  handle(id:string):boolean {
    if(id==='undo:open'){this.host.show({kind:'planning',title:'Undo preparation construction',subtitle:`${this.host.history.count}/20 recent transactions`,body:['Reverts the complete last successful build, paid rearm, module replacement or blueprint. Resources, occupants, allocator and lessons return together.','History stops at raids, progression, reset and save/reload; it is not saved. Other domain changes invalidate earlier builds.'],buttonLabel:'KEEP CURRENT CONSTRUCTION',actions:[{id:'undo:apply',label:'UNDO LAST PREPARATION TRANSACTION',disabled:this.host.history.count===0}]});return true;}
    if(id==='undo:apply'){const r=this.host.history.undo(this.state);this.host.clearModal();this.state.message=r.message;if(r.ok){this.clearQuotes();this.interaction.blueprint=undefined;this.interaction.focusedTile=undefined;this.interaction.inspectionSelection=undefined;this.host.rebuild();this.host.save();}this.host.planning(r.message);return true;}
    if(id.startsWith('module:review:')){const [, ,r,c,m]=id.split(':'),row=Number(r),col=Number(c);if(!(trapModules as readonly string[]).includes(m))return true;const module=m as TrapModule,q=replaceTrapModule(structuredClone(this.state),{row,col},module);if(!q.ok){this.host.planning(q.message);return true;}this.moduleQuote={signature:domainSignature(this.state),row,col,module};this.host.show({kind:'planning',title:`Fit ${module} module?`,subtitle:`Tile ${row},${col} · 2 Materials`,body:[`On confirmation: ${q.message}`,'The current module stays unchanged until you confirm payment.','Spring: one legal tile backward, no damage. Alarm: nearby Rat/Goblin response, 3 open steps, 3 seconds, no damage. Spike: existing direct damage. Scouts disarm all modules.','Replacement preserves armed/fired charge; paid rearm is separate. No removal or refund.'],buttonLabel:'CANCEL WITHOUT PAYING',actions:[{id:'module:confirm',label:'CONFIRM · PAY 2 MATERIALS'}]});return true;}
    if(id==='module:confirm'){const q=this.moduleQuote;this.moduleQuote=undefined;if(!q||q.signature!==domainSignature(this.state)){this.host.planning('The trap quote changed. Nothing spent.');return true;}const before=structuredClone(this.state),r=replaceTrapModule(this.state,q,q.module);if(r.ok){this.host.history.record(before,this.state,'trap module replacement');this.host.redraw();this.host.save();}this.host.planning(r.message);return true;}

    if(id==='blueprint:open'||id==='blueprint:tools'||id==='blueprint:review'){this.showConstruction();return true;}
    if(id==='blueprint:cancel'){this.interaction.blueprint=undefined;this.blueprintQuote=undefined;this.host.clearModal();this.state.message='Blueprint cancelled. Nothing spent.';this.host.redraw();this.host.updateHud();return true;}
    if(id==='blueprint:undo'){this.interaction.blueprint?.commands.pop();this.showConstruction();return true;}
    if(id.startsWith('blueprint:sketch:')) {
      const mode=id.slice(17);if(!['dig','lair','treasury'].includes(mode)||!this.interaction.blueprint)return true;
      this.interaction.blueprint.mode=mode as 'dig'|'lair'|'treasury';this.host.clearModal();this.host.setMode(mode as 'dig'|'lair'|'treasury');this.host.updateHud();return true;
    }
    if(id==='blueprint:commit') {
      const sketch=this.interaction.blueprint;if(!sketch||!this.blueprintQuote)return true;
      const before=structuredClone(this.state);
      const r=commitBlueprint(this.state,sketch.commands,this.blueprintQuote,this.host.unlockedActions());
      if(!r.ok){this.showConstruction(r.message);return true;}
      this.host.history.record(before,this.state,'blueprint');this.interaction.blueprint=undefined;this.blueprintQuote=undefined;this.host.clearModal();this.state.message=r.message;this.host.redraw();this.host.save();this.host.updateHud();return true;
    }
    if(id==='inspect:details'){this.showInspection();return true;}
    if(id==='inspect:clear'){this.interaction.focusedTile=undefined;this.interaction.inspectionSelection=undefined;this.interaction.historicalFocusNote=undefined;this.host.clearModal();this.host.redraw();this.host.updateHud();return true;}
    if(id.startsWith('inspect:rearm:')) {
      const [, ,row,col]=id.split(':'),point={row:Number(row),col:Number(col)},command={type:'rearm-trap' as const,...point};
      const q=applyPlayerPlacementCommand(structuredClone(this.state),command,this.host.unlockedActions());
      if(!q.ok){this.host.planning(q.message);return true;}
      this.trapQuote={signature:domainSignature(this.state),...point};
      this.host.show({kind:'planning',closeLabel:'Cancel without paying',title:'Rearm this fired trap?',subtitle:`Tile ${row},${col} · explicit paid action`,body:[q.message,'Nothing is charged until confirmation. The live trap, resources and mission tools are checked again.'],buttonLabel:'CANCEL · KEEP MATERIALS',actions:[{id:`inspect:confirm-rearm:${row}:${col}`,label:'CONFIRM PAID REARM'}]});return true;
    }
    if(id.startsWith('inspect:confirm-rearm:')) {
      const [, ,row,col]=id.split(':');
      if(!this.trapQuote||this.trapQuote.signature!==domainSignature(this.state)||this.trapQuote.row!==Number(row)||this.trapQuote.col!==Number(col)){this.host.planning('The trap quote changed. Nothing spent; inspect again.');return true;}
      const before=structuredClone(this.state);
      const result=applyPlayerPlacementCommand(this.state,{type:'rearm-trap',row:Number(row),col:Number(col)},this.host.unlockedActions());this.trapQuote=undefined;this.host.clearModal();this.state.message=result.message;if(result.ok){this.host.history.record(before,this.state,'paid trap rearm');this.host.redraw();this.host.save();}this.host.updateHud();return true;
    }
    if(id.startsWith('layer:')){const layer=id.slice(6);if((tacticalLayerIds as readonly string[]).includes(layer)){this.interaction.tacticalLayer=layer as TacticalLayer;if(this.interaction.tacticalLens==='off')this.interaction.tacticalLens='all';this.host.tactical();}return true;}
    if(id.startsWith('battle:event:')) {
      const event=this.state.battleLedger?.report.timeline.find(t=>t.sequence===Number(id.slice(13)));if(!event){this.host.report('timeline');return true;}
      this.host.focus(event.at.row,event.at.col);this.interaction.inspectionSelection=undefined;
      this.interaction.historicalFocusNote=`HISTORICAL #${event.sequence} · ${(event.tick/60).toFixed(1)}s: ${event.kind.replaceAll('-',' ')}. Recorded location; current occupants may differ.`;
      this.state.message=this.interaction.historicalFocusNote;this.host.updateHud();return true;
    }
    if(id==='gossip:open'){this.showGossip();return true;}
    if(id.startsWith('gossip:review:')){const direction=id.slice(14);if(direction==='treasure'||direction==='safety')this.showGossip(direction);return true;}
    if(id.startsWith('gossip:confirm:')){const direction=id.slice(15);if((direction!=='treasure'&&direction!=='safety')||this.gossipQuote?.direction!==direction)return true;const r=commitGossip(this.state,direction,this.gossipQuote.signature);this.gossipQuote=undefined;if(r.ok)this.host.save();this.showGossip(undefined,r.message);this.host.redraw();return true;}
    if(id==='farm:open'||id==='farm:review'){this.showFarm(id==='farm:review');return true;}
    if(id==='farm:confirm'){if(!this.farmQuote)return true;const r=purchaseProject(this.state,this.farmQuote);this.farmQuote=undefined;if(r.ok)this.host.save();this.showFarm(false,r.message);return true;}
    if(id==='farm:ending-review'){this.host.show({kind:'planning',closeLabel:'Keep defending',title:'Return upstairs to the restored farm?',subtitle:'Explicit ending · no extra rewards',body:['All three projects must be complete. This ends the run with the Box and remaining reserves intact; pending upgrade choices are cleared. You can instead continue defending or choose ordinary retirement.'],buttonLabel:'KEEP DEFENDING',actions:[{id:'farm:ending-confirm',label:'FINISH · RETURN TO THE FARM'}]});return true;}
    if(id==='farm:ending-confirm'){const r=finishRestoration(this.state);if(r.ok){this.host.save();this.host.results();}else this.showFarm(false,r.message);return true;}
    return false;
  }
}
