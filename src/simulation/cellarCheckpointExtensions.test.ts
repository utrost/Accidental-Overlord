import {describe,it,expect} from 'vitest';
import {createSurvivalRun} from './survivalRun';
import {createCheckpoint,restoreCheckpoint} from './survivalCheckpoint';
import {createRuntimeClock} from './runtime';
import {gossipOffer,commitGossip,projectOffer,purchaseProject} from './cellarProjects';
import {applyGameCommand} from './commands';
import {retireSurvival} from './extendedSurvival';
import {finishRestoration} from './cellarProjects';
describe('v4 explicit checkpoint additions',()=>{
 function saved(){const s=createSurvivalRun('turnips');s.wave=12;s.phase='wave-complete';s.stats.lastRewardedWave=s.stats.wavesSurvived=12;s.survival!.extended=true;s.resources={loot:100,materials:100,rumor:0};applyGameCommand(s,{type:'place-room',room:'lair',row:0,col:2});const g=gossipOffer(s,'safety');expect(commitGossip(s,'safety',g.signature).ok).toBe(true);expect(purchaseProject(s,projectOffer(s).signature).ok).toBe(true);return JSON.parse(createCheckpoint(s,createRuntimeClock(),1)!);}
 it('restores partial projects, exact paid future party and ordered cosmetic setup together',()=>{
  const p=saved(),r=restoreCheckpoint(JSON.stringify(p));expect(r.ok).toBe(true);if(r.ok){expect(r.state.survival!.farmRestoration).toBe(1);expect(r.state.survival!.gossip!.direction).toBe('safety');expect(r.state.cellarStories).toEqual([{id:'tenants',setupWave:12}]);}
 });
 it('can retire or finish the farm after paying for an unused future party, with no refund',()=>{
  for(const farm of [false,true]){
   const p=saved(),r=restoreCheckpoint(JSON.stringify(p));expect(r.ok).toBe(true);if(!r.ok)continue;
   const s=r.state;if(farm)for(let n=0;n<2;n++)expect(purchaseProject(s,projectOffer(s).signature).ok).toBe(true);
   const stores={...s.resources};expect((farm?finishRestoration(s):retireSurvival(s)).ok).toBe(true);expect(s.resources).toEqual(stores);
   const text=createCheckpoint(s,createRuntimeClock(),1);expect(text).not.toBeNull();expect(restoreCheckpoint(text!).ok).toBe(true);
  }
 });
 it.each([
  (p:any)=>{p.content='rumor-economy-v3';},
  (p:any)=>{p.state.survival.farmRestoration=4;},
  (p:any)=>{p.state.survival.restorationEnding=true;},
  (p:any)=>{p.state.survival.gossip.direction='free';},
  (p:any)=>{p.state.survival.gossip.raid=240;},
  (p:any)=>{p.state.survival.gossip.plan.heroesToSpawn=6;},
  (p:any)=>{p.state.survival.gossip.plan.heroKinds[0]='priest';},
  (p:any)=>{p.state.survival.gossip.plan.entry.col=4;},
  (p:any)=>{p.state.cellarStories[0].payoffWave=1;},
  (p:any)=>{p.state.cellarStories.push({...p.state.cellarStories[0]});},
 ])('rejects incompatible or corrupt additions without exposing partial state %#',mutate=>{
  const p=saved();mutate(p);expect(restoreCheckpoint(JSON.stringify(p)).ok).toBe(false);
 });
});
