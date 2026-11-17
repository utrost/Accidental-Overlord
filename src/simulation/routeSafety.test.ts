import { describe, expect, it } from 'vitest';
import { HEART, HERO_ENTRY } from '../gameLogic';
import { applyGameCommand } from './commands';
import { getNextHeroStepToward } from './entityRules';
import { resolveActiveHeroObjective, resolveSpawnObjective } from './objectives';
import { createGameStateForMission, knownNuisanceMission } from './missions';
import { advanceRuntime, createRuntimeClock, runtimeOptionsForMission, startRuntimeWave } from './runtime';
import type { SimEvent } from './events';
import { createInitialGameState, type HeroState } from './state';

function loopState() {
  const state = createInitialGameState();
  state.resources = { loot: 100, materials: 100, rumor: 0 };
  for (const col of [0, 1, 2]) expect(applyGameCommand(state, { type: 'dig', row: 1, col }).ok).toBe(true);
  return state;
}

describe('Door and Seal route safety', () => {
  it('rejects a second Door that closes the remaining ordinary-hero route', () => {
    const state = loopState();
    expect(applyGameCommand(state, { type: 'place-door', row: 0, col: 1 }).ok).toBe(true);
    const resources = { ...state.resources };
    expect(applyGameCommand(state, { type: 'place-door', row: 1, col: 1 })).toMatchObject({ ok: false, reason: 'turnip-route-blocked' });
    expect(state.resources).toEqual(resources);
    expect(state.doors[1][1]).toBeNull();
  });

  it.each(['closed', 'open'] as const)('keeps a permanent bypass when an existing Door is %s', status => {
    const state = loopState();
    applyGameCommand(state, { type: 'place-door', row: 0, col: 1 });
    state.doors[0][1]!.state = status;
    expect(applyGameCommand(state, { type: 'seal', row: 1, col: 1 })).toMatchObject({ ok: false, reason: 'turnip-route-blocked' });
  });

  it.each(['scout', 'inspector'] as const)('does not send a %s to evidence behind a closed Door', kind => {
    const state = createInitialGameState();
    state.tiles[1][5].kind = 'dug';
    state.tiles[2][5].kind = 'dug';
    state.traps[2][5] = { kind: 'spike-trap', usesRemaining: 1 };
    state.doors[1][5] = { state: 'closed' };
    expect(resolveSpawnObjective(state, kind)).toEqual(HEART);

    state.traps[0][8] = { kind: 'spike-trap', usesRemaining: 1 };
    expect(resolveSpawnObjective(state, kind)).toEqual({ row: 0, col: 8 });
  });

  it('retargets an assigned objective that becomes unreachable to the Turnip Box', () => {
    const state = createInitialGameState();
    state.tiles[1][5].kind = 'dug';
    state.tiles[2][5].kind = 'dug';
    state.traps[2][5] = { kind: 'spike-trap', usesRemaining: 1 };
    const scout: HeroState = { id: 'scout', kind: 'scout', ...HERO_ENTRY, hp: 10, progress: 0, objective: { row: 2, col: 5 } };
    state.doors[1][5] = { state: 'closed' };
    const objective = resolveActiveHeroObjective(state, scout);
    expect(objective).toEqual(HEART);
    expect(getNextHeroStepToward(state, scout, objective)).not.toBeNull();
  });

  it('will not trap an escaping specialist on a side branch', () => {
    const state = createInitialGameState();
    state.resources.materials = 20;
    state.tiles[1][5].kind = 'dug';
    state.tiles[2][5].kind = 'dug';
    state.heroes.push({ id: 'scout', kind: 'scout', row: 2, col: 5, hp: 10, progress: 0, objective: HERO_ENTRY, escaping: true });
    expect(applyGameCommand(state, { type: 'place-door', row: 1, col: 5 })).toMatchObject({ ok: false, reason: 'turnip-route-blocked' });
  });
  it.each([['scout', 2], ['inspector', 3]] as const)('finishes a live wave after a Door cuts off the %s objective', (kind, nextWave) => {
    // Seed the lesson boundary, then use ordinary placement and the real scheduler.
    const state = createGameStateForMission(knownNuisanceMission.id)!;
    state.wave = nextWave - 1;
    state.stats.wavesSurvived = nextWave - 1;
    state.stats.lastRewardedWave = nextWave - 1;
    for (const command of [
      { type: 'dig', row: 1, col: 8 },
      { type: 'dig', row: 2, col: 8 },
      { type: 'place-trap', row: 2, col: 8, trap: 'spike-trap' },
    ] as const) expect(applyGameCommand(state, command).ok).toBe(true);
    const clock = createRuntimeClock();
    startRuntimeWave(state, clock, knownNuisanceMission);
    const events: SimEvent[] = [];
    for (let tick = 0; !state.heroes.some(hero => hero.kind === kind) && tick < 100; tick += 1) {
      events.push(...advanceRuntime(state, clock, 1 / 60, runtimeOptionsForMission(knownNuisanceMission)));
    }
    const specialist = state.heroes.find(hero => hero.kind === kind)!;
    expect(specialist.objective).toEqual({ row: 2, col: 8 });
    expect(applyGameCommand(state, { type: 'place-door', row: 1, col: 8 }).ok).toBe(true);
    for (let frame = 0; state.phase === 'wave-active' && frame < 240; frame += 1) {
      events.push(...advanceRuntime(state, clock, 0.35, runtimeOptionsForMission(knownNuisanceMission)));
    }
    expect(specialist.objective).toEqual(HEART);
    expect(state.phase).not.toBe('wave-active');
    expect(events.some(event => event.type === 'message' && event.text.includes('lost'))).toBe(false);
  });

  it('does not reject unrelated safe edits while a specialist crosses an already open Door', () => {
    const state = loopState();
    applyGameCommand(state, { type: 'place-door', row: 0, col: 1 });
    state.doors[0][1]!.state = 'open';
    for (const col of [3, 4, 5]) expect(applyGameCommand(state, { type: 'dig', row: 1, col }).ok).toBe(true);
    state.heroes.push({ id: 'crossing', kind: 'scout', row: 0, col: 1, hp: 10, progress: 0, objective: HERO_ENTRY, escaping: true });
    expect(applyGameCommand(state, { type: 'place-door', row: 1, col: 4 })).toMatchObject({ ok: true });
  });

  it('allows an escaping capable opener to leave through the proposed Door', () => {
    const state = createInitialGameState();
    state.resources.materials = 20;
    state.tiles[1][5].kind = 'dug';
    state.tiles[2][5].kind = 'dug';
    state.heroes.push({ id: 'thief', kind: 'thief', row: 2, col: 5, hp: 10, progress: 0, objective: HERO_ENTRY, escaping: true });
    expect(applyGameCommand(state, { type: 'place-door', row: 1, col: 5 })).toMatchObject({ ok: true });
  });

});
