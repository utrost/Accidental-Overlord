import {describe,it,expect} from 'vitest';
import {PreparationUndo} from './preparationUndo';
import {createInitialGameState} from './state';
import {applyGameCommand} from './commands';
describe('preparation transaction history',()=>{
 it('restores the complete state through paid command chains including allocator and lessons',()=>{
  const state={...createInitialGameState(),nextCreatureId:1,message:'start'},h=new PreparationUndo(),initial=structuredClone(state);
  state.resources.materials=10;initial.resources.materials=10;
  for(const command of [{type:'dig' as const,row:1,col:1},{type:'place-room' as const,row:1,col:1,room:'lair' as const},{type:'place-creature' as const,row:1,col:1,creature:'rat' as const}]){
   const before=structuredClone(state),r=applyGameCommand(state,command,{entityId:`rat-${state.nextCreatureId}`});expect(r.ok,r.message).toBe(true);if(r.ok&&r.placedCreature)state.nextCreatureId++;h.record(before,state,command.type);
  }
  state.message='presentation only';expect(h.undo(state).ok).toBe(true);expect(state.creatures).toEqual([]);expect(state.nextCreatureId).toBe(1);
  const u2=h.undo(state);expect(u2.ok,u2.message).toBe(true);const u3=h.undo(state);expect(u3.ok,u3.message).toBe(true);state.message=initial.message;expect(state).toEqual(initial);expect(h.undo(state).ok).toBe(false);
 });
 it('rejects stale progression, combat and replacement without rewinding rewards or health',()=>{
  const s=createInitialGameState(),h=new PreparationUndo(),before=structuredClone(s);applyGameCommand(s,{type:'dig',row:1,col:1});h.record(before,s,'dig');s.heartHp--;const changed=structuredClone(s);expect(h.undo(s).ok).toBe(false);expect(s).toEqual(changed);expect(h.count).toBe(0);
  h.record(before,{...s,phase:'wave-active'},'combat');expect(h.count).toBe(0);
 });
 it('bounds history and does not serialize it in domain state',()=>{const s=createInitialGameState(),h=new PreparationUndo();for(let i=0;i<25;i++){const b=structuredClone(s);s.resources.materials++;h.record(b,s,'fixture transaction');}expect(h.count).toBe(20);expect(JSON.stringify(s)).not.toContain('history');h.clear('New raid');expect(h.undo(s).message).toContain('New raid');});
});
