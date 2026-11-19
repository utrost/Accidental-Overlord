import { advanceRuntime, advanceRuntimeToTime, SIMULATION_STEP_SECONDS, type RuntimeClock } from '../simulation/runtime';
import type { GameState } from '../simulation/state';
import type { SimulationRuntimeOptions } from '../simulation/updateSimulation';

export type CombatPlayback = { paused: boolean; battleSpeed: 1 | 2 };
export const createCombatPlayback = (): CombatPlayback => ({ paused: false, battleSpeed: 1 });

/** Presentation time only: fixed simulation ticks, costs and checkpoints stay unchanged. */
export function advancePlaybackToTime(state: GameState, clock: RuntimeClock, timeMs: number,
  playback: CombatPlayback, options: SimulationRuntimeOptions = {}, beforeInput = false) {
  if (!Number.isFinite(timeMs)) return [];
  if (state.phase !== 'wave-active' || (!playback.paused && playback.battleSpeed === 1)) {
    return advanceRuntimeToTime(state, clock, timeMs, options, beforeInput);
  }
  const previous = clock.lastUpdatedAtMs ?? timeMs;
  clock.lastUpdatedAtMs = Math.max(previous, timeMs);
  // A pause drains no accumulator. Input synchronizes elapsed work before setting
  // paused; a pending spawn may still need its presentation on the first frame.
  if (playback.paused) return clock.pendingEvents.splice(0);
  const events = advanceRuntime(state, clock, Math.max(0, timeMs - previous) / 1000 * playback.battleSpeed, options);
  while (beforeInput && clock.accumulator + 1e-10 >= SIMULATION_STEP_SECONDS && state.phase === 'wave-active') {
    events.push(...advanceRuntime(state, clock, 0, options));
  }
  // Accelerated combat stops at its boundary; its leftover time cannot produce
  // preparation income, arrivals or a second battle behind a result/upgrade card.
  return events;
}
