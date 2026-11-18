import { activeEntries } from './board';
import { seededNumber } from './seededRandom';
import { createWaveTargetPressure } from './waveTargetPressure';
import type { GameState } from './state';
export type WorldEventId = 'quiet' | 'complaint' | 'inspection' | 'organized-raid';
export type WorldEvent = { raid: number; id: WorldEventId; tier: number; entryId?: string; resolved?: boolean; applied?: boolean };
export function rumorTier(rumor: number): number { return rumor >= 60 ? 3 : rumor >= 30 ? 2 : rumor >= 12 ? 1 : 0; }
/** Commit once at aftermath, before later building or upgrades; previews never consume a stream. */
export function prepareWorldEvent(state: GameState): WorldEvent | undefined {
  const run = state.survival; if (!run) return;
  const raid = state.wave + 1; if (run.nextEvent?.raid === raid) return run.nextEvent;
  const tier = rumorTier(state.resources.rumor), last = run.eventHistory.at(-1);
  const quiet = (): WorldEvent => ({ raid, id: 'quiet', tier });
  if (raid < 5 || !tier || (last && raid - last.raid < 3)) return run.nextEvent = quiet();
  const pool: WorldEventId[] = ['complaint'];
  if (tier >= 2 && createWaveTargetPressure(state).reachableEvidenceCount > 0) pool.push('inspection');
  const entries = activeEntries(state, raid);
  if (tier >= 2 && entries.length > 1) pool.push('organized-raid');
  const alternatives = pool.filter(id => id !== last?.id), eligible = alternatives.length ? alternatives : pool;
  const id = eligible[Math.floor(seededNumber(run.streams.events, raid * 8) * eligible.length)];
  const entry = id === 'organized-raid' ? entries[1 + Math.floor(seededNumber(run.streams.events, raid * 8 + 1) * (entries.length - 1))] : undefined;
  return run.nextEvent = { raid, id, tier, ...(entry ? { entryId: entry.id } : {}) };
}
export function respondToWorldEvent(state: GameState): { ok: boolean; message: string } {
  const event = state.survival?.nextEvent;
  if (!event || event.id !== 'complaint' || event.resolved || event.applied || !['preparing', 'wave-complete'].includes(state.phase)) return { ok: false, message: 'No unanswered complaint is waiting during preparation.' };
  if (state.resources.materials < 2) return { ok: false, message: 'Mending the village fence needs 2 Materials. Nothing was spent.' };
  state.resources.materials -= 2; state.resources.rumor = Math.max(0, state.resources.rumor - 4); event.resolved = true;
  return { ok: true, message: 'Jan mended the fence. -2 Materials, -4 Rumor; the next raid has no complaint levy.' };
}
export function applyWorldEvent(state: GameState): void {
  const run = state.survival, event = run?.nextEvent; if (!run || !event || event.applied || event.raid !== state.wave + 1) return;
  if (event.id === 'complaint' && !event.resolved) state.resources.loot = Math.max(0, state.resources.loot - 1);
  event.applied = true;
  if (event.id !== 'quiet') { run.eventHistory.push({ ...event }); run.eventHistory = run.eventHistory.slice(-16); }
}
export function eventDescription(state: GameState): string {
  const event = state.survival?.nextEvent;
  if (!event || event.id === 'quiet') return 'World: no special response announced for the next raid.';
  if (event.id === 'complaint') return event.resolved ? 'World: complaint settled; no levy next raid.' : 'World: Fence complaint. Jan: “They call this community service.” Lose at most 1 Loot when the next raid starts, or spend 2 Materials now to mend the fence and reduce Rumor by 4.';
  if (event.id === 'inspection') return 'World: Announced inspection. A party slot becomes an Inspector if evidence is reachable; total party remains capped at 5. Guard evidence and the return route; no evidence means a Fighter fallback.';
  return `World: Organized raid from the ${event.entryId} entrance. Jan: “They found the other door.” Preview the approach and move your construction budget there before WAVE. No extra party slots.`;
}
