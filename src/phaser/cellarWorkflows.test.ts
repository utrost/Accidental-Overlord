import {PreparationUndo} from '../simulation/preparationUndo';
import {describe,it,expect} from 'vitest';
import {CellarWorkflows} from './cellarWorkflows';
import {createSurvivalRun,survivalMission} from '../simulation/survivalRun';
import {createRunInteractionState} from '../ui/runInteraction';
import type {ModalView} from './modalPresenter';
describe('review ownership at the UI boundary',()=>{
 function harness(){const state=Object.assign(createSurvivalRun('turnips'),{message:''}),interaction=createRunInteractionState();let view:ModalView|undefined,saves=0;const controller=new CellarWorkflows({history:new PreparationUndo(),rebuild:()=>{},state:()=>state,interaction:()=>interaction,unlockedActions:()=>survivalMission.initialUnlockedActions,show:v=>{view=v;},clearModal:()=>{view=undefined;},setMode:m=>{interaction.mode=m;},redraw:()=>{},save:()=>{saves++;},updateHud:()=>{},planning:()=>{},tactical:()=>{},report:()=>{},focus:(row,col)=>{interaction.focusedTile={row,col};},results:()=>{}});return{state,interaction,controller,view:()=>view,saves:()=>saves};}
 it('requires an exact reviewed plan and clears its token after one accepted purchase',()=>{
  const h=harness();h.controller.handle('blueprint:open');h.interaction.blueprint!.commands.push({type:'dig',row:1,col:2});h.controller.handle('blueprint:review');h.state.resources.loot--;
  const before=structuredClone(h.state);h.controller.handle('blueprint:commit');expect(h.state).toEqual(before);expect(h.view()?.body).toEqual([]);
  h.controller.handle('blueprint:commit');expect(h.state.tiles[1][2].kind).toBe('dug');expect(h.saves()).toBe(1);h.controller.handle('blueprint:commit');expect(h.saves()).toBe(1);
 });
 it('keeps inspection free and rejects a stale rearm without changing a trap',()=>{
  const h=harness();h.state.traps[0][2]={kind:'spike-trap',usesRemaining:0};h.interaction.focusedTile={row:0,col:2};const before=structuredClone(h.state);
  h.controller.handle('inspect:details');expect(h.state).toEqual(before);h.controller.handle('inspect:rearm:0:2');expect(h.state).toEqual(before);h.state.resources.materials--;h.controller.handle('inspect:confirm-rearm:0:2');expect(h.state.traps[0][2]!.usesRemaining).toBe(0);expect(h.saves()).toBe(0);
  h.controller.handle('inspect:rearm:0:2');h.controller.handle('inspect:confirm-rearm:0:2');expect(h.state.traps[0][2]!.usesRemaining).toBe(1);expect(h.saves()).toBe(1);
 });
 it('cannot carry review tokens across run replacement',()=>{
  const h=harness();h.state.traps[0][2]={kind:'spike-trap',usesRemaining:0};h.controller.handle('inspect:rearm:0:2');h.controller.clearQuotes();h.controller.handle('inspect:confirm-rearm:0:2');expect(h.state.traps[0][2]!.usesRemaining).toBe(0);expect(h.controller.handle('unknown:action')).toBe(false);
 });
});

it('makes blueprint and paid replacement each one undo transaction and rejects a stale replacement token',()=>{
 const state=Object.assign(createSurvivalRun('turnips'),{message:''}),interaction=createRunInteractionState(),history=new PreparationUndo();let view:ModalView|undefined;
 const controller=new CellarWorkflows({history,rebuild:()=>{},state:()=>state,interaction:()=>interaction,unlockedActions:()=>survivalMission.initialUnlockedActions,show:v=>{view=v;},clearModal:()=>{},setMode:()=>{},redraw:()=>{},save:()=>{},updateHud:()=>{},planning:()=>{},tactical:()=>{},report:()=>{},focus:()=>{},results:()=>{}});
 const before=structuredClone(state);controller.handle('blueprint:open');interaction.blueprint!.commands.push({type:'dig',row:1,col:2},{type:'place-room',room:'lair',row:1,col:2});controller.handle('blueprint:review');controller.handle('blueprint:commit');expect(history.count).toBe(1);expect(history.undo(state).ok).toBe(true);state.message=before.message;expect(state).toEqual(before);
 state.traps[0][3]={kind:'spike-trap',usesRemaining:0};controller.handle('module:review:0:3:alarm');expect(view?.title).toContain('alarm');state.resources.materials--;const changed=structuredClone(state);controller.handle('module:confirm');expect(state).toEqual(changed);expect(history.count).toBe(0);controller.handle('module:review:0:3:alarm');controller.handle('module:confirm');expect(history.count).toBe(1);expect(history.undo(state).ok).toBe(true);expect(state.traps[0][3]).toEqual({kind:'spike-trap',usesRemaining:0});
});
