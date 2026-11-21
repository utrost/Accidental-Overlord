import { describe, it, expect } from 'vitest';
import { createGameStateForMission, getMission, createMissionWavePlan } from './missions';
import { createRuntimeClock, startRuntimeWave, advanceRuntime, runtimeOptionsForMission } from './runtime';
import { validatePlacement } from './placement';
import { applyUnlockedGameCommand } from './commands';
import { movementFactor, DELIVERY_ID } from './deliveryIncident';

function incident() { const state=createGameStateForMission(DELIVERY_ID);expect(state).not.toBeNull();return state!; }
describe('delivery incident and wet ground',()=>{
 it('allocates a distinct three-wave scenario with two required targets and a fresh wet overlay',()=>{
  const a=incident(),b=incident(),m=getMission(DELIVERY_ID)!;
  expect(m.winCondition.wavesRequired).toBe(3);expect(a.delivery?.hp).toBe(8);
  expect(a.wetGround?.length).toBe(3);a.delivery!.hp=1;expect(b.delivery?.hp).toBe(8);
  for(let wave=1;wave<=3;wave++)expect(createMissionWavePlan(m,wave)!.heroKinds.filter(x=>x==='fighter').length).toBeGreaterThanOrEqual(2);
 });
 it('announces and spawns the same alternating Fighter destinations',()=>{
  const s=incident(),m=getMission(DELIVERY_ID)!,clock=createRuntimeClock();
  startRuntimeWave(s,clock,m);expect(s.heroes[0].objective).toEqual({row:10,col:10});
  advanceRuntime(s,clock,.7,runtimeOptionsForMission(m));
  expect(s.heroes[1].objective).toEqual(s.delivery!.at);
 });
 it('protects the delivery tile and every ordinary route without spending',()=>{
  const s=incident(),m=getMission(DELIVERY_ID)!;
  const before=structuredClone(s.resources);
  expect(validatePlacement(s,{type:'seal',...s.delivery!.at}).ok).toBe(false);
  expect(validatePlacement(s,{type:'place-creature',creature:'rat',...s.delivery!.at}).ok).toBe(false);
  expect(applyUnlockedGameCommand(s,{type:'seal',row:1,col:5},m.initialUnlockedActions).ok).toBe(false);
  expect(s.resources).toEqual(before);
 });
 it('loses when delivery is destroyed even while the original Box remains intact',()=>{
  const s=incident(),clock=createRuntimeClock(),m=getMission(DELIVERY_ID)!;
  startRuntimeWave(s,clock,m);s.heroes[0].row=s.delivery!.at.row;s.heroes[0].col=s.delivery!.at.col;s.heroes[0].objective={...s.delivery!.at};
  s.heroes[0].hp=100;s.heroesScheduled=1;s.heroesSpawnedThisWave=1;clock.heroKinds=['fighter'];
  const events=[];for(let frame=0;frame<1200&&s.phase!=='game-over';frame++)events.push(...advanceRuntime(s,clock,1/60,runtimeOptionsForMission(m)));
  expect(s.phase).toBe('game-over');expect(s.delivery!.hp).toBe(0);expect(s.heartHp).toBe(20);
  expect(events.some(e=>e.type==='delivery-damaged')).toBe(true);
 });
 it('defines the same bounded movement penalty for each side without slowing attack intervals',()=>{
  const s=incident();expect(movementFactor(s,s.wetGround![0])).toBe(.5);
  expect(movementFactor(s,{row:0,col:0})).toBe(1);
  expect(movementFactor(createGameStateForMission('hold-20')!,s.wetGround![0])).toBe(1);
 });
});

// Isolated deterministic fixtures measure movement/attack timing; legal whole-run
// strategies and the failure control live in playtestRecipes/playtestReport.
describe('wet movement timing in the shared simulation',()=>{
 function walker(wet:boolean){
  const s=incident();if(!wet)delete s.wetGround;s.phase='wave-active';s.wave=1;s.heroesScheduled=1;s.heroesSpawnedThisWave=1;
  s.heroes=[{id:'walker',kind:'fighter',row:0,col:6,hp:100,progress:0,objective:{row:10,col:10}}];return s;
 }
 it('halves actual intruder progress and stacks with Goose without zero progress',async()=>{
  const {updateSimulation}=await import('./updateSimulation');
  const dry=walker(false),wet=walker(true),stacked=walker(true);stacked.heroes[0].slowRemaining=1;
  updateSimulation(dry,.1);updateSimulation(wet,.1);updateSimulation(stacked,.1);
  expect(wet.heroes[0].progress).toBeCloseTo(dry.heroes[0].progress*.5);
  expect(stacked.heroes[0].progress).toBeGreaterThan(0);expect(stacked.heroes[0].progress).toBeLessThan(wet.heroes[0].progress);
 });
 it('doubles the friendly walking recovery after leaving a wet tile, while keeping the same path',async()=>{
  const {updateSimulation}=await import('./updateSimulation');
  const dry=walker(false),wet=walker(true);
  for(const s of [dry,wet]){s.heroes[0].col=9;s.creatures=[{id:'rat',kind:'rat',row:0,col:6,hp:8,cooldown:0,home:{row:0,col:6,radius:4,capacity:1}}];}
  updateSimulation(dry,1/60);updateSimulation(wet,1/60);
  expect(wet.creatures[0].col).toBe(dry.creatures[0].col);
  expect(wet.creatures[0].cooldown).toBeCloseTo(2*dry.creatures[0].cooldown);
  for(let i=0;i<35;i++){updateSimulation(dry,1/60);updateSimulation(wet,1/60);}
  expect(wet.creatures[0].col).toBeLessThan(dry.creatures[0].col);
 });
 it('does not modify adjacent melee attack timing for either side on wet ground',async()=>{
  const {updateSimulation}=await import('./updateSimulation');
  const dry=walker(false),wet=walker(true);
  for(const s of [dry,wet]){s.creatures=[{id:'rat',kind:'rat',row:0,col:7,hp:100,cooldown:0}];}
  const dryEvents=[],wetEvents=[];
  for(let i=0;i<70;i++){dryEvents.push(...updateSimulation(dry,1/60));wetEvents.push(...updateSimulation(wet,1/60));}
  expect(wetEvents).toEqual(dryEvents);expect(wet.heroes[0].hp).toBe(dry.heroes[0].hp);expect(wet.creatures[0].hp).toBe(dry.creatures[0].hp);
 });
});

describe('delivery terminal timing',()=>{
 it('recovers long frames to the same wet-travel and one-time loss outcome as 30/60/120 FPS',()=>{
  const mission=getMission(DELIVERY_ID)!;
  function run(delta:number){
   const s=incident(),c=createRuntimeClock(),events=[];startRuntimeWave(s,c,mission);
   for(let frame=0;frame<10000&&s.phase==='wave-active';frame++)events.push(...advanceRuntime(s,c,delta,runtimeOptionsForMission(mission)));
   expect(events.filter(e=>e.type==='game-over')).toHaveLength(1);expect(advanceRuntime(s,c,60,runtimeOptionsForMission(mission))).toEqual([]);
   return {state:s,events};
  }
  const baseline=run(1/60);for(const delta of [1/30,1/120,6])expect(run(delta)).toEqual(baseline);
 });
});
