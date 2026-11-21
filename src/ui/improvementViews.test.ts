import { describe, it, expect } from 'vitest';
import { createGameStateForMission, getMission } from '../simulation/missions';
import { createSurvivalRun } from '../simulation/survivalRun';
import { beginBattleReport, registerBattleIntruder, recordBattleEvents } from '../simulation/battleReport';
import { createPreparationPriorities } from './preparationPriorities';
import { createPartyView } from './partyView';
import { survivorReviews, cellarClassification } from './cellarPersonality';
import { withPausedExit } from './inspectionExit';
import { createRuntimeClock, startRuntimeWave } from '../simulation/runtime';
import type { HeroState } from '../simulation/state';

describe('actionable preparation, party and comic evidence',()=>{
 it('quotes actual fired traps, living wounded defenders and preserves the whole run',()=>{
  const s=createGameStateForMission('known-nuisance')!,m=getMission('known-nuisance')!;
  s.traps[0][1]={kind:'spike-trap',usesRemaining:0};
  s.creatures.push({id:'rat',kind:'rat',row:0,col:4,hp:3,cooldown:0});
  const before=structuredClone(s);const p=createPreparationPriorities(s,m);
  expect(p.some(x=>x.id==='maintenance:open'&&x.label.includes('1'))).toBe(true);
  expect(p.some(x=>x.id==='roster:open'&&x.label.includes('wounded'))).toBe(true);
  expect(p.at(-1)?.id).toBe('preparation:wave');expect(p.length).toBeLessThanOrEqual(4);expect(s).toEqual(before);
  s.phase='wave-active';expect(createPreparationPriorities(s,m)).toEqual([]);
 });
 it('distinguishes committed arrivals from living intruders and predicts both delivery goals',()=>{
  const s=createGameStateForMission('special-delivery')!,m=getMission('special-delivery')!;
  const planning=createPartyView(s,m);expect(planning.phase).toBe('Next party');
  expect(planning.roles[0].count).toBe(2);expect(planning.roles[0].objective).toContain('Delivery');
  const c=createRuntimeClock();startRuntimeWave(s,c,m);const live=createPartyView(s,m);
  expect(live.phase).toBe('In the cellar');expect(live.roles[0].count).toBe(1);expect(live.scheduled).toBe(1);
  s.phase='run-won';expect(createPartyView(s,m).roles).toEqual([]);
 });
 it('only publishes actual escaped survivors, and never assigns aggregate theft to an individual',()=>{
  const s=createSurvivalRun('reviews');s.phase='wave-active';beginBattleReport(s,{row:0,col:0});
  const h:HeroState={id:'actual-survivor',kind:'thief',row:0,col:0,hp:5,progress:0,objective:{row:0,col:0}};
  registerBattleIntruder(s,h);expect(survivorReviews(s)).toEqual([]);
  s.phase='wave-complete';recordBattleEvents(s,[{type:'hero-escaped',heroId:h.id,heroKind:'thief',stolenLoot:0,rumorDelta:1}]);
  const before=structuredClone(s),reviews=survivorReviews(s);expect(reviews).toHaveLength(1);expect(reviews[0].author).toContain('Thief');
  expect(survivorReviews(s)).toEqual(reviews);expect(s).toEqual(before);
  s.battleLedger!.report.intruders[0].status='defeated';expect(survivorReviews(s)).toEqual([]);
 });
 it('classification explains actual construction without altering costs, seeds or state',()=>{
  const s=createSurvivalRun('classification'),before=structuredClone(s);const first=cellarClassification(s);
  expect(first.reason).toBeTruthy();expect(s).toEqual(before);
  s.stats.wavesSurvived=12;const next=cellarClassification(s);expect(next.rank).toBeGreaterThan(first.rank);expect(next.reason).toContain('12');
 });
 it('explicit resume exists only for a paused active inspection',()=>{
  const s=createSurvivalRun('paused');const view={kind:'view' as const,title:'View',subtitle:'Survey',body:[],buttonLabel:'BACK'};
  expect(withPausedExit(view,s,true).resumeAction).toBeUndefined();s.phase='wave-active';
  expect(withPausedExit(view,s,false).resumeAction).toBeUndefined();
  const paused=withPausedExit(view,s,true);expect(paused.resumeAction?.id).toBe('inspection:resume');expect(paused.backLabel).toBe('PAUSED MAP');
 });
});

describe('truthful bounded cosmetic views',()=>{
 it('never publishes damage, escape or theft claims for the wrong observed outcome',()=>{
  const s=createSurvivalRun('truth');s.wave=4;s.phase='wave-active';beginBattleReport(s,{row:0,col:0});
  const kinds=['fighter','thief','scout','inspector','priest'] as const;
  for(const [index,kind] of kinds.entries()){
   const hero:HeroState={id:`visitor-${index}`,kind,row:0,col:0,hp:8,progress:0,objective:{row:1,col:0}};
   registerBattleIntruder(s,hero);
  }
  s.phase='wave-complete';recordBattleEvents(s,kinds.map((kind,index)=>({type:'hero-escaped',heroId:`visitor-${index}`,heroKind:kind,stolenLoot:0,rumorDelta:1})));
  const before=structuredClone(s),first=survivorReviews(s);expect(first).toHaveLength(3);expect(first.every(r=>r.author.startsWith('Escaped'))).toBe(true);
  expect(first.find(r=>r.author.includes('Thief'))!.text).toMatch(/treasure|Loot|empty-handed/);
  s.battleLedger!.report.lootStolen=2;
  expect(survivorReviews(s).find(r=>r.author.includes('Thief'))!.text).not.toMatch(/empty-handed|No Loot|lack of portable treasure/);
  expect(before.survival!.streams).toEqual(s.survival!.streams);
  s.phase='wave-active';expect(survivorReviews(s)).toEqual([]);
 });
 it('derives the finite classification ladder, including removals and fresh reset',()=>{
  const s=createSurvivalRun('ladder');s.creatures=[];s.rooms=s.rooms.map(line=>line.map(()=>null));s.traps=s.traps.map(line=>line.map(()=>null));s.doors=s.doors.map(line=>line.map(()=>null));s.guardZones=s.guardZones.map(line=>line.map(()=>null));
  expect(cellarClassification(s).rank).toBe(0);
  s.rooms[0][3]='lair';expect(cellarClassification(s).rank).toBe(1);
  for(const col of [1,2,4])s.traps[0][col]={kind:'spike-trap',usesRemaining:1};expect(cellarClassification(s).rank).toBe(2);
  s.resources.rumor=40;expect(cellarClassification(s).rank).toBe(3);
  s.stats.wavesSurvived=12;expect(cellarClassification(s).rank).toBe(4);
  s.stats.wavesSurvived=0;s.resources.rumor=0;expect(cellarClassification(s).rank).toBe(2);
  expect(cellarClassification(createSurvivalRun('ladder')).rank).toBeLessThan(2);
 });
 it('reconstructs the same cosmetic views from a real compatible checkpoint without adding save fields',async()=>{
  const {createCheckpoint,restoreCheckpoint}=await import('../simulation/survivalCheckpoint');
  const s=createSurvivalRun('restore-views');const before=structuredClone(s);
  const text=createCheckpoint(s,createRuntimeClock(),1)!;const restored=restoreCheckpoint(text);expect(restored.ok).toBe(true);
  if(!restored.ok)throw Error(restored.message);
  expect(cellarClassification(restored.state)).toEqual(cellarClassification(s));expect(survivorReviews(restored.state)).toEqual(survivorReviews(s));
  expect(s).toEqual(before);expect(text).not.toContain('classification'); // no cosmetic view field is serialized
 });
});
