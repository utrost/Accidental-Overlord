import { describe, it, expect } from 'vitest';
import { createSurvivalRun } from './survivalRun';
import { createCheckpoint, restoreCheckpoint } from './survivalCheckpoint';
import { createRuntimeClock, startRuntimeWave, advanceRuntime } from './runtime';
import { applyGameCommand } from './commands';
import { prepareSurvivalChoice } from './survivalUpgrades';
import { expandCellar } from './cellarExpansion';
describe('validated stable survival checkpoints', () => {
  it('restores the same future transcript without renderer/wall-clock or interaction state', () => {
    const s = createSurvivalRun('turnips'), clock = createRuntimeClock(8, 123456); applyGameCommand(s, { type: 'place-creature', creature: 'rat', row: 0, col: 2 }, { entityId: 'rat-1' });
    const text = createCheckpoint(s, clock, 2)!; const restored = restoreCheckpoint(text); expect(restored.ok).toBe(true); if (!restored.ok) throw Error(restored.message);
    expect(restored.clock.lastUpdatedAtMs).toBeUndefined(); expect(restored.clock.nextHeroId).toBe(8); expect(restored.nextCreatureId).toBe(2);
    startRuntimeWave(s, clock); startRuntimeWave(restored.state, restored.clock); const a = [], b = [];
    for (let t = 0; t < 6000 && s.phase === 'wave-active'; t++) { a.push(...advanceRuntime(s, clock, 1 / 60)); b.push(...advanceRuntime(restored.state, restored.clock, 1 / 60)); }
    expect(b).toEqual(a); expect(restored.state).toEqual(s);
  });
  it('round-trips pending choices, expansion, events, upgrades and support depletion', () => {
    const s = createSurvivalRun('turnips'); s.wave = 3; s.phase = 'wave-complete'; s.stats.wavesSurvived = 3; s.stats.lastRewardedWave = 3; expandCellar(s, 'south-burrow'); prepareSurvivalChoice(s); s.creatures.push({ id: 'rat-2', kind: 'fungus', row: 21, col: 11, hp: 4, cooldown: 0, supportRemaining: 0 });
    const text = createCheckpoint(s, createRuntimeClock(12), 3)!; const r = restoreCheckpoint(text); expect(r.ok).toBe(true); if (r.ok) expect(r.state).toEqual(s);
  });
  it('does not serialize active combat and rejects corruption and content mismatches atomically', () => {
    const s = createSurvivalRun('turnips'), text = createCheckpoint(s, createRuntimeClock(), 1)!; s.phase = 'wave-active'; expect(createCheckpoint(s, createRuntimeClock(), 1)).toBeNull();
    for (const value of ['{broken', text.replace('rumor-economy-v2', 'rumor-economy-v0'), text.replace('"loot":26', '"loot":-1')]) expect(restoreCheckpoint(value).ok).toBe(false);
    const payload = JSON.parse(text); payload.state.tiles[0].pop(); expect(restoreCheckpoint(JSON.stringify(payload)).ok).toBe(false);
    const p = JSON.parse(text); p.state.resources.loot = 'a'; expect(restoreCheckpoint(JSON.stringify(p)).ok).toBe(false);
  });
});


describe('checkpoint rejection preserves the input boundary', () => {
  it.each([
    (p: any) => { p.state.board.entries[0].col = 3; },
    (p: any) => { p.state.survival.streams.parties++; },
    (p: any) => { p.state.survival.sectors = ['east-store']; },
    (p: any) => { p.state.survival.pendingOffers = ['sharp-scrap', 'sharp-scrap', 'quiet-ledger']; },
    (p: any) => { p.state.survival.upgrades = ['unknown-upgrade']; },
    (p: any) => { p.state.phase = 'wave-active'; },
    (p: any) => { p.state.stats.lastRewardedWave = 99; },
    (p: any) => { p.nextCreatureId = 0; },
    (p: any) => { p.state.tiles[0][0].kind = 'rock'; },
    (p: any) => { p.state.doors[0][5] = { state: 'sometimes' }; },
    (p: any) => { p.state.resources.rumor = null; },
  ])('rejects malformed or inconsistent domain data %#', (mutate) => {
    const state = createSurvivalRun('turnips'), clock = createRuntimeClock(), original = structuredClone(state);
    const value = JSON.parse(createCheckpoint(state, clock, 1)!); mutate(value);
    expect(restoreCheckpoint(JSON.stringify(value)).ok).toBe(false); expect(state).toEqual(original);
  });
});
