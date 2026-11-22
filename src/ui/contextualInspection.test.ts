import {describe,it,expect} from 'vitest';
import {createSurvivalRun} from '../simulation/survivalRun';
import {createContextualInspection,synchronizeInspectionFocus} from './contextualInspection';
import {createRunInteractionState} from './runInteraction';
import {createTacticalLayers} from './tacticalLayers';
import {survivalMission} from '../simulation/survivalRun';
describe('compact live inspection',()=>{
 it('keeps the world selection with the moving identity and clears it on departure while historical tiles stay fixed',()=>{
  const s=createSurvivalRun('turnips'),i=createRunInteractionState();i.mode='inspect';i.focusedTile={row:0,col:2};i.inspectionSelection={group:'defenders',id:'rat-1'};s.creatures=[{id:'rat-1',kind:'rat',row:0,col:3,hp:4,cooldown:0}];
  expect(synchronizeInspectionFocus(s,i)).toBe('moved');expect(i.focusedTile).toEqual({row:0,col:3});expect(synchronizeInspectionFocus(s,i)).toBe('unchanged');
  s.creatures=[];expect(synchronizeInspectionFocus(s,i)).toBe('departed');expect(i.focusedTile).toBeUndefined();expect(i.inspectionSelection).toBeUndefined();
  i.focusedTile={row:0,col:3};i.historicalFocusNote='Recorded breach';expect(synchronizeInspectionFocus(s,i)).toBe('unchanged');expect(i.focusedTile).toEqual({row:0,col:3});
 });
 it('follows stable identity, exposes all overlapping occupants and clears departed units',()=>{
  const s=createSurvivalRun('turnips');s.creatures=[{id:'rat-1',kind:'rat',row:0,col:2,hp:4,cooldown:0},{id:'rat-2',kind:'rat',row:0,col:2,hp:8,cooldown:0}];
  const first=createContextualInspection(s,{row:0,col:2});expect(first?.occupants).toBe(2);expect(first?.selection).toEqual({group:'defenders',id:'rat-1'});
  s.creatures[0].col=3;expect(createContextualInspection(s,{row:0,col:2},first!.selection)?.point.col).toBe(3);
  s.creatures.shift();expect(createContextualInspection(s,{row:0,col:2},first!.selection)).toBeNull();
 });
 it('only offers validated explicit maintenance, with no spending for inspection',()=>{
  const s=createSurvivalRun('turnips');s.traps[0][2]={kind:'spike-trap',usesRemaining:0};const before=structuredClone(s);
  expect(createContextualInspection(s,{row:0,col:2})?.action.id).toBe('inspect:rearm:0:2');expect(s).toEqual(before);
  expect(createContextualInspection(s,{row:0,col:2},undefined,['dig'])?.action.id).toBe('inspect:details');
  s.resources.materials=0;expect(createContextualInspection(s,{row:0,col:2})?.action.id).toBe('inspect:details');
 });
});
describe('shared-rule tactical symbols',()=>{
 it('separates guard territory from actual open-path support and filters cleanly',()=>{
  const s=createSurvivalRun('turnips');s.creatures=[{id:'rat-1',kind:'fungus',row:0,col:2,hp:4,cooldown:0,supportRemaining:0}];s.rooms[0][2]='lair';s.guardZones[0][2]={row:0,col:2,radius:2,capacity:1};
  const before=structuredClone(s),layers=createTacticalLayers(s,survivalMission,'all','all');expect(layers.support.some(p=>p.row===0&&p.col===3)).toBe(true);
  s.doors[0][3]={state:'closed'};expect(createTacticalLayers(s,survivalMission,'all','support').support.some(p=>p.row===0&&p.col===3)).toBe(false);
  expect(createTacticalLayers(before,survivalMission,'off','all')).toMatchObject({routes:[],support:[],territory:[]});
  expect(layers.support.length).toBeLessThanOrEqual(576);expect(before.creatures[0].supportRemaining).toBe(0);
 });
});
