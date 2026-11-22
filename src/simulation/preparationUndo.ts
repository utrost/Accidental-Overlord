import type {GameState} from './state';
const preparing=(s:GameState)=>s.phase==='preparing'||s.phase==='wave-complete';
const signature=(s:GameState)=>JSON.stringify(Object.fromEntries(Object.entries(s).filter(([k])=>k!=='message')));
/** Transient transaction snapshots: never part of a checkpoint or combat rewind. */
export class PreparationUndo {
 private history:{before:GameState;after:string;label:string}[]=[];
 private boundary='No preparation construction to undo.';
 reconcile(state:GameState){if(this.history.length&&this.history.at(-1)!.after!==signature(state))this.clear('The cellar changed outside construction; earlier work is committed.');}
 get count(){return this.history.length;}
 clear(reason='History cleared at a run or progression boundary.'){this.history=[];this.boundary=reason;}
 record(before:GameState,after:GameState,label:string){
  if(!preparing(before)||!preparing(after)){this.clear('Combat is outside preparation undo.');return;}
  if(signature(before)===signature(after))return;
  if(this.history.length&&this.history.at(-1)!.after!==signature(before))this.clear('Progression changed; earlier construction is committed.');
  this.history.push({before:structuredClone(before),after:signature(after),label});if(this.history.length>20)this.history.shift();
 }
 undo(state:GameState):{ok:boolean;message:string}{
  if(!preparing(state)){this.clear('Undo is only available during quiet preparation.');return{ok:false,message:this.boundary};}
  const entry=this.history.at(-1);if(!entry)return{ok:false,message:this.boundary};
  if(entry.after!==signature(state)){this.clear('Progression changed; earlier construction is committed.');return{ok:false,message:this.boundary};}
  this.history.pop();const message=(state as GameState&{message?:string}).message;
  for(const key of Object.keys(state))if(!(key in entry.before))delete (state as unknown as Record<string,unknown>)[key];
  Object.assign(state,structuredClone(entry.before));if(message!==undefined)Object.assign(state,{message});
  return{ok:true,message:`Undid ${entry.label}. Exact stores, occupants and lesson effects restored. ${this.count} earlier transactions available.`};
 }
}
