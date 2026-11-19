import { describe, expect, it } from 'vitest';
import { createGameStateForMission, getMission } from '../simulation/missions';
import { applyKnownNuisanceSuccessSetup } from '../simulation/playtestRecipes';
import { createRuntimeClock, runtimeOptionsForMission, startRuntimeWave } from '../simulation/runtime';
import { advancePlaybackToTime, createCombatPlayback } from './playbackClock';

function fixture() {
  const mission=getMission('known-nuisance')!,state=createGameStateForMission(mission.id)!;
  applyKnownNuisanceSuccessSetup(state);
  const clock=createRuntimeClock(1,0),playback=createCombatPlayback();
  startRuntimeWave(state,clock,mission);
  return {state,clock,playback,options:runtimeOptionsForMission(mission)};
}
function replay(fps:number,speed:1|2,pause=false) {
  const f=fixture();f.playback.battleSpeed=speed;
  let time=0,frames=0;
  const events=[];
  while(f.state.phase==='wave-active'&&frames++<fps*120) {
    time+=1000/fps;
    events.push(...advancePlaybackToTime(f.state,f.clock,time,f.playback,f.options));
    if(pause&&frames===20){
      // The pause input catches up the previous interval before freezing.
      events.push(...advancePlaybackToTime(f.state,f.clock,time,f.playback,f.options,true));
      f.playback.paused=true;
      const before=structuredClone(f.state),ticks=f.clock.elapsedTicks;
      time+=120_000;
      expect(advancePlaybackToTime(f.state,f.clock,time,f.playback,f.options,true)).toEqual([]);
      expect(f.state).toEqual(before);expect(f.clock.elapsedTicks).toBe(ticks);
      f.playback.paused=false;
    }
  }
  expect(f.state.phase).toBe('wave-complete');
  // 1x preserves ordinary post-boundary fractional preparation time. Compare
  // the actual battle ledger and its complete combat event stream at all rates.
  return {report:f.state.battleLedger,events,resources:f.state.resources,hp:f.state.heartHp,ticks:f.clock.elapsedTicks};
}
describe('combat presentation clock',()=>{
  it('has the same combat at both speeds and all supported rendering rates, including pauses',()=>{
    const expected=replay(60,1);
    for(const fps of [30,60,120])for(const speed of [1,2] as const) {
      expect(replay(fps,speed)).toEqual(expected);
      expect(replay(fps,speed,true)).toEqual(expected);
    }
  });
  it('does not drain a paused long-frame backlog or generate passive income',()=>{
    const f=fixture();f.clock.accumulator=2;f.playback.paused=true;
    f.clock.pendingEvents=[];
    const before=structuredClone(f.state);
    advancePlaybackToTime(f.state,f.clock,100_000,f.playback,f.options,true);
    expect(f.state).toEqual(before);expect(f.clock.accumulator).toBe(2);
    f.playback.paused=false;f.playback.battleSpeed=2;
    advancePlaybackToTime(f.state,f.clock,100_000,f.playback,f.options,true);
    expect(f.clock.accumulator).toBeLessThan(1/60);
    expect(f.clock.elapsedTicks).toBe(120);
  });
  it('uses normal time during preparation even if the next battle is set to 2x',()=>{
    const a=fixture(),b=fixture();a.state.phase=b.state.phase='wave-complete';
    a.playback.battleSpeed=2;
    advancePlaybackToTime(a.state,a.clock,1000,a.playback,a.options);
    advancePlaybackToTime(b.state,b.clock,1000,b.playback,b.options);
    expect(a.state).toEqual(b.state);
  });
  it('does not replay paused wall time after resuming or accept backwards time',()=>{
    const f=fixture();f.playback.paused=true;f.clock.pendingEvents=[];
    advancePlaybackToTime(f.state,f.clock,10_000,f.playback,f.options);
    f.playback.paused=false;f.playback.battleSpeed=2;
    advancePlaybackToTime(f.state,f.clock,9999,f.playback,f.options);
    expect(f.clock.elapsedTicks).toBe(0);
    advancePlaybackToTime(f.state,f.clock,10_500,f.playback,f.options);
    expect(f.clock.elapsedTicks).toBe(60);
  });
});
