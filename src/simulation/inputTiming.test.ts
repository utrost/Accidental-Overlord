import { describe, expect, it } from 'vitest';
import { applyUnlockedGameCommand } from './commands';
import { createGameStateForMission, suspiciousFloorTechnologyMission, resolveRunUnlockedActions } from './missions';
import { advanceRuntimeToTime, createRuntimeClock, runtimeOptionsForMission, startRuntimeWave } from './runtime';
import type { SimEvent } from './events';

function replay(fps: number) {
  const mission = suspiciousFloorTechnologyMission;
  const state = createGameStateForMission(mission.id)!;
  const clock = createRuntimeClock(1, 0);
  const events: SimEvent[] = [];
  startRuntimeWave(state, clock, mission);
  let commandApplied = false;
  for (let frame = 1; frame <= fps * 5; frame += 1) {
    const time = frame * 1000 / fps;
    if (!commandApplied && time >= 620) {
      // The Fighter reaches (0,1) at tick 37 (~616.7 ms), before this input.
      // At 30 FPS the last rendered frame is still at 600 ms.
      events.push(...advanceRuntimeToTime(state, clock, 620, runtimeOptionsForMission(mission)));
      const command = { type: 'place-trap', row: 0, col: 1, trap: 'spike-trap' } as const;
      expect(applyUnlockedGameCommand(state, command, resolveRunUnlockedActions(mission, state)).ok).toBe(true);
      commandApplied = true;
    }
    events.push(...advanceRuntimeToTime(state, clock, time, runtimeOptionsForMission(mission)));
  }
  return { state, events };
}

describe('timestamped input and render updates', () => {
  it('applies the same 620 ms command after the same fixed tick at every render rate', () => {
    const expected = replay(60);
    expect(expected.state.traps[0][1]?.usesRemaining).toBe(1);
    expect(replay(30)).toEqual(expected);
    expect(replay(120)).toEqual(expected);
  });
  it('keeps rendering catch-up bounded and drains elapsed debt before an input', () => {
    const mission = suspiciousFloorTechnologyMission;
    const create = () => {
      const state = createGameStateForMission(mission.id)!;
      const clock = createRuntimeClock(1, 0);
      startRuntimeWave(state, clock, mission);
      return { state, clock };
    };
    const delayed = create();
    const normal = create();
    advanceRuntimeToTime(delayed.state, delayed.clock, 6000, runtimeOptionsForMission(mission));
    expect(delayed.clock.accumulator).toBeGreaterThan(1.9);
    advanceRuntimeToTime(delayed.state, delayed.clock, 6100, runtimeOptionsForMission(mission), true);
    for (let frame = 1; frame <= 366; frame += 1) {
      advanceRuntimeToTime(normal.state, normal.clock, frame * 1000 / 60, runtimeOptionsForMission(mission));
    }
    expect(delayed.state).toEqual(normal.state);
    expect(delayed.clock.accumulator).toBeLessThan(1 / 60);
    const snapshot = structuredClone(delayed.state);
    advanceRuntimeToTime(delayed.state, delayed.clock, 6000, runtimeOptionsForMission(mission), true);
    expect(delayed.state).toEqual(snapshot);
  });

});
