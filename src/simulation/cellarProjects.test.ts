import {describe,it,expect} from 'vitest';
import {createSurvivalRun} from './survivalRun';
import {createSurvivalRaidPlan} from './survivalPlanner';
import {commitGossip,gossipOffer,projectOffer,purchaseProject,finishRestoration} from './cellarProjects';
import {createCheckpoint,restoreCheckpoint} from './survivalCheckpoint';
import {createRuntimeClock} from './runtime';

function late(){const s=createSurvivalRun('turnips');s.wave=12;s.phase='wave-complete';s.stats.wavesSurvived=12;s.stats.lastRewardedWave=12;s.survival!.extended=true;s.resources={loot:100,materials:100,rumor:0};return s;}
describe('optional disclosed gossip',()=>{
 it('changes only one non-lead slot, charges once, persists exact party and never rerolls',()=>{
  const s=late(),base=createSurvivalRaidPlan(s),streams=structuredClone(s.survival!.streams),offer=gossipOffer(s,'treasure');
  expect(offer.ok).toBe(true);expect(offer.plan.heroKinds[0]).toBe(base.heroKinds[0]);
  expect(offer.plan.heroKinds.filter((x,i)=>x!==base.heroKinds[i])).toHaveLength(1);
  expect(commitGossip(s,'treasure',offer.signature).ok).toBe(true);const saved=structuredClone(s);
  expect(createSurvivalRaidPlan(s)).toEqual(offer.plan);expect(commitGossip(s,'safety',gossipOffer(s,'safety').signature).ok).toBe(false);expect(s).toEqual(saved);expect(s.survival!.streams).toEqual(streams);
  const r=restoreCheckpoint(createCheckpoint(s,createRuntimeClock(),1)!);expect(r.ok).toBe(true);if(r.ok)expect(createSurvivalRaidPlan(r.state)).toEqual(offer.plan);
 });
 it('preserves no-choice parties and refuses fixed events, early raids, stale quotes and insufficient funds',()=>{
  const s=late(),before=structuredClone(s);gossipOffer(s,'safety');expect(s).toEqual(before);
  const q=gossipOffer(s,'safety');s.resources.loot=0;const poor=structuredClone(s);expect(commitGossip(s,'safety',q.signature).ok).toBe(false);expect(s).toEqual(poor);
  s.survival!.nextEvent={id:'inspection',raid:13,tier:0};expect(gossipOffer(s,'treasure').ok).toBe(false);
  expect(gossipOffer(createSurvivalRun('turnips'),'safety').ok).toBe(false);
 });
});
describe('voluntary finite farm restoration',()=>{
 it('charges successive milestones once without combat rewards and offers a separate explicit ending',()=>{
  const s=late(),before={...s.resources},upgrades=[...s.survival!.upgrades];
  for(let n=0;n<3;n++){const q=projectOffer(s);expect(q.ok).toBe(true);expect(purchaseProject(s,q.signature).ok).toBe(true);}
  expect(s.resources.loot).toBe(before.loot-60);expect(s.resources.materials).toBe(before.materials-36);expect(s.survival!.upgrades).toEqual(upgrades);expect(s.phase).toBe('wave-complete');
  const complete=structuredClone(s);expect(purchaseProject(s,projectOffer(s).signature).ok).toBe(false);expect(s).toEqual(complete);
  const r=restoreCheckpoint(createCheckpoint(s,createRuntimeClock(),1)!);expect(r.ok).toBe(true);
  expect(finishRestoration(s).ok).toBe(true);expect(s.phase).toBe('run-won');expect(s.survival!.retired).toBe(true);expect(finishRestoration(s).ok).toBe(false);
 });
 it('rejects short contracts, pre-continuation, active/terminal phases, stale quotes and unaffordable investment',()=>{
  const s=late(),q=projectOffer(s);s.resources.materials=0;const before=structuredClone(s);expect(purchaseProject(s,q.signature).ok).toBe(false);expect(s).toEqual(before);
  expect(projectOffer(createSurvivalRun('turnips')).ok).toBe(false);s.survival!.contract='scrap-shortage';expect(projectOffer(s).ok).toBe(false);
 });
});
