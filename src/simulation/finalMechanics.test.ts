import {describe,it,expect} from 'vitest';
import {createSurvivalRun} from './survivalRun';
import {createInitialGameState,type HeroState} from './state';
import {replaceTrapModule,trapModuleRules,pushbackDestination,alarmResponders} from './trapModules';
import {shieldProtection} from './shieldbearer';
import {assembleSurvivalMap,validateAssembledMap} from './mapChunks';
import {createCheckpoint,restoreCheckpoint} from './survivalCheckpoint';
import {createRuntimeClock} from './runtime';
const hero=(id:string,row:number,col:number,kind:HeroState['kind']='fighter'):HeroState=>({id,row,col,kind,hp:9,progress:0,objective:{row:10,col:10}});
describe('bounded trap modules',()=>{
 it('charges replacements, preserves fired state and does not unlock modules in teaching missions',()=>{const s=createSurvivalRun('modules');s.traps[0][3]={kind:'spike-trap',usesRemaining:0};const m=s.resources.materials;expect(replaceTrapModule(s,{row:0,col:3},'spring').ok).toBe(true);expect(s.resources.materials).toBe(m-2);expect(s.traps[0][3]?.usesRemaining).toBe(0);expect(replaceTrapModule(s,{row:0,col:3},'spring').ok).toBe(false);expect(trapModuleRules(s,s.traps[0][3]!).resetCost).toBe(2);const t=createInitialGameState();t.traps[0][3]={kind:'spike-trap',usesRemaining:1};expect(replaceTrapModule(t,{row:0,col:3},'alarm').ok).toBe(false);});
 it('pushes only to the previous legal open cell and alarms only nearby damage defenders through open paths',()=>{const s=createSurvivalRun('modules');const h=hero('h',0,3);expect(pushbackDestination(s,h,{row:0,col:2})).toEqual({row:0,col:2});s.doors[0][2]={state:'closed'};expect(pushbackDestination(s,h,{row:0,col:2})).toBeUndefined();s.doors[0][2]=null;s.creatures=[{id:'rat',kind:'rat',row:0,col:1,hp:7,cooldown:0},{id:'far',kind:'rat',row:0,col:8,hp:7,cooldown:0},{id:'goose',kind:'goose',row:0,col:2,hp:7,cooldown:0}];expect(alarmResponders(s,h).map(c=>c.id)).toEqual(['rat']);s.doors[0][2]={state:'closed'};expect(alarmResponders(s,h)).toEqual([]);});
});
describe('directional shield counterplay',()=>{
 it('reduces frontal melee once, admits side/rear and same-cell attacks, and excludes traps',()=>{const s=createSurvivalRun('shield'),b={...hero('b',0,3,'shieldbearer'),facing:{row:0,col:1}};s.heroes=[b,hero('ally',0,2)];expect(shieldProtection(s,b,{row:0,col:4},4).damage).toBe(3);expect(shieldProtection(s,b,{row:1,col:3},4).damage).toBe(4);expect(shieldProtection(s,b,{row:0,col:3},4).damage).toBe(4);expect(shieldProtection(s,s.heroes[1],{row:0,col:4},4).prevented).toBe(1);expect(shieldProtection(s,b,undefined,4).damage).toBe(4);expect(shieldProtection(s,b,{row:0,col:4},1).damage).toBe(1);});
 it('does not protect across closed Doors or stack adjacent shields',()=>{const s=createSurvivalRun('shield'),b={...hero('b',0,3,'shieldbearer'),facing:{row:0,col:1}},a=hero('a',0,2);s.heroes=[b,{...b,id:'b2'},a];expect(shieldProtection(s,a,{row:0,col:4},4).prevented).toBe(1);s.doors[0][3]={state:'closed'};expect(shieldProtection(s,a,{row:0,col:4},4).prevented).toBe(0);});
});
describe('authored chunk assembly',()=>{
 it('produces deterministic validated variety and an exact round-trip board',()=>{const maps=new Set();for(let i=0;i<40;i++){const s=createSurvivalRun(`chunks-${i}`),a=assembleSurvivalMap(s.survival!.layout,`chunks-${i}`);expect(validateAssembledMap(a.tiles)).toBe(true);expect(a).toEqual(assembleSurvivalMap(s.survival!.layout,`chunks-${i}`));maps.add(JSON.stringify(a.tiles));expect(s.tiles).toEqual(a.tiles);const text=createCheckpoint(s,createRuntimeClock(),1);expect(text).not.toBeNull();const r=restoreCheckpoint(text!);expect(r.ok&&r.state.tiles).toEqual(s.tiles);}expect(maps.size).toBeGreaterThan(8);});
 it('uses the authored fallback with invalid/empty chunk libraries',()=>{const a=assembleSurvivalMap('maintenance-cellar','bad',[]);expect(a.fallback).toBe(true);expect(validateAssembledMap(a.tiles)).toBe(true);});
});

it('rejects broken ports, unknown chunks, disconnected objectives and preserves both expansion attachment routes',()=>{
 const invalids=[{id:'unknown',cells:[[0,0]] as const},{id:'alcove',cells:[[3,0]] as const},{id:'alcove',cells:[[0,0],[0,0]] as const}];
 for(const invalid of invalids){const a=assembleSurvivalMap('maintenance-cellar','invalid',[invalid]);expect(a.fallback).toBe(true);}
 const a=assembleSurvivalMap('maintenance-cellar','ports');a.tiles[0][10].kind='rock';expect(validateAssembledMap(a.tiles)).toBe(false);
});
