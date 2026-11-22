import {describe,it,expect} from 'vitest';
import {runSurvivalRecipe} from './survivalRecipes';
import {createSurvivalRun} from './survivalRun';
import {advanceRuntime,createRuntimeClock} from './runtime';
import {applyGameCommand} from './commands';
import {replaceTrapModule} from './trapModules';
import {updateSimulation} from './updateSimulation';
import {quoteTrapMaintenance,rearmAllTraps} from './maintenance';
import {createCheckpoint,restoreCheckpoint} from './survivalCheckpoint';

describe('module runtime and paid recovery',()=>{
 it('fires a spring once, preserves progress, supports Scout disarm, and cannot rearm for an upgraded spike price',()=>{
  const s=createSurvivalRun('modules');expect(applyGameCommand(s,{type:'place-trap',trap:'spike-trap',row:0,col:2}).ok).toBe(true);expect(replaceTrapModule(s,{row:0,col:2},'spring').ok).toBe(true);
  s.phase='wave-active';s.wave=1;s.heroesScheduled=s.heroesSpawnedThisWave=1;s.heroes=[{id:'h',kind:'fighter',row:0,col:1,hp:7,progress:1,objective:{row:10,col:10}}];
  let e=updateSimulation(s,1/60);expect(s.heroes[0].col).toBe(1);expect(s.heroes[0].hp).toBe(7);expect(e).toContainEqual(expect.objectContaining({type:'trap-triggered',module:'spring',damage:0}));expect(s.traps[0][2]?.usesRemaining).toBe(0);
  s.heroes[0].progress=1;e=updateSimulation(s,1/60);expect(s.heroes[0].col).toBe(2);expect(e.some(x=>x.type==='trap-triggered')).toBe(false);
  s.phase='wave-complete';s.heroes=[];s.survival!.upgrades.push('salvaged-springs');s.resources.materials=1;expect(applyGameCommand(s,{type:'rearm-trap',row:0,col:2}).ok).toBe(false);s.resources.materials=2;expect(quoteTrapMaintenance(s).materials).toBe(2);expect(rearmAllTraps(s,quoteTrapMaintenance(s).key,['rearm-trap']).ok).toBe(true);expect(s.resources.materials).toBe(0);
  s.phase='wave-active';s.heroes=[{id:'scout',kind:'scout',row:0,col:2,hp:5,progress:0,objective:{row:0,col:2}}];expect(updateSimulation(s,1/60).some(x=>x.type==='trap-disarmed')).toBe(true);expect(s.heroes[0].escaping).toBe(true);
 });
 it('gives an alarm a finite response without healing, extra attacks or support recruitment',()=>{
  const s=createSurvivalRun('alarm');s.phase='wave-active';s.wave=1;s.heroesScheduled=s.heroesSpawnedThisWave=1;s.traps[0][3]={kind:'spike-trap',usesRemaining:1,module:'alarm'};s.heroes=[{id:'h',kind:'fighter',row:0,col:2,hp:7,progress:1,objective:{row:10,col:10}}];s.creatures=[{id:'r',kind:'rat',row:0,col:6,hp:5,cooldown:0}];
  expect(updateSimulation(s,1/60)).toContainEqual(expect.objectContaining({type:'trap-triggered',module:'alarm',damage:0}));expect(s.heroes[0].alarmRemaining).toBe(3);expect(s.creatures[0].col).toBe(6);updateSimulation(s,1/60);expect(s.creatures[0].col).toBe(5);expect(s.creatures[0].hp).toBe(5);
  const clock=createRuntimeClock();advanceRuntime(s,clock,4);expect(s.heroes[0]?.alarmRemaining??0).toBe(0);
 });
 it('round trips module state and rejects old content/invalid modules/facings',()=>{const s=createSurvivalRun('modules');s.traps[0][3]={kind:'spike-trap',usesRemaining:0,module:'alarm'};const text=createCheckpoint(s,createRuntimeClock(),1)!;expect(restoreCheckpoint(text).ok).toBe(true);expect(restoreCheckpoint(text.replaceAll('rumor-economy-v5','rumor-economy-v4')).ok).toBe(false);const p=JSON.parse(text);p.state.traps[0][3].module='free-heal';expect(restoreCheckpoint(JSON.stringify(p)).ok).toBe(false);});
 it('reproduces legal paid module policies at 30/60/120 FPS, long frames and checkpoint recovery',()=>{
  for(const module of ['spring','alarm'] as const){const options={maxRaids:12,trapModule:module,captureMilestones:true};const baseline=runSurvivalRecipe('quiet-cellar','trap-investment',1/60,true,'normal',options);expect(baseline.trapsTriggered.some(e=>e.module===module)).toBe(true);expect(baseline.actions.some(a=>'module' in a)).toBe(true);expect(baseline.finalCheckpoint).not.toBeNull();for(const frame of [1/30,1/120,5])expect(runSurvivalRecipe('quiet-cellar','trap-investment',frame,true,'normal',options)).toEqual(baseline);const restored=runSurvivalRecipe('quiet-cellar','trap-investment',1/60,true,'normal',{...options,restoreEvery:3});expect({...restored,recoveries:[]}).toEqual(baseline);}
 },30000);
});

it('demonstrates a legally staged Shieldbearer flank against a frontal control with identical resources and preserved health',()=>{
 const options={maxRaids:8,reposition:false,captureMilestones:true},front=runSurvivalRecipe('seed-4','supported-defenders',1/60,true,'normal',{...options,shieldPosts:'front'}),flank=runSurvivalRecipe('seed-4','supported-defenders',1/60,true,'normal',{...options,shieldPosts:'flank'});
 expect(front.raids.at(-1)!.party).toContain('shieldbearer');expect(flank.raids.at(-1)!.party).toEqual(front.raids.at(-1)!.party);expect(flank.heartHp).toBe(20);expect(front.shieldBlocks.length).toBeGreaterThan(flank.shieldBlocks.length);expect(flank.stats.heroesDefeated).toBeGreaterThan(front.stats.heroesDefeated);
 const beforeFront=JSON.parse(front.checkpoints.find(c=>c.wave===7)!.text).state,beforeFlank=JSON.parse(flank.checkpoints.find(c=>c.wave===7)!.text).state;expect(beforeFlank.resources).toEqual(beforeFront.resources);expect(beforeFlank.creatures.map((c:{id:string;hp:number})=>[c.id,c.hp])).toEqual(beforeFront.creatures.map((c:{id:string;hp:number})=>[c.id,c.hp]));
 for(const frame of [1/30,1/120,5])expect(runSurvivalRecipe('seed-4','supported-defenders',frame,true,'normal',{...options,shieldPosts:'flank'})).toEqual(flank);
 const recovered=runSurvivalRecipe('seed-4','supported-defenders',1/60,true,'normal',{...options,shieldPosts:'flank',restoreEvery:3});expect({...recovered,recoveries:[]}).toEqual(flank);
},30000);
