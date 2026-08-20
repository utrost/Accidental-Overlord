import { describe, expect, it } from 'vitest';
import { HEART, HERO_ENTRY, digTile } from '../gameLogic';
import { getNearestReachableInspectorEvidenceTarget, resolveActiveHeroObjective, resolveSpawnObjective } from './objectives';
import { createInitialGameState, type HeroState } from './state';

function hero(overrides: Partial<HeroState> = {}): HeroState {
  return {
    id: 'hero-1',
    kind: 'fighter',
    row: HERO_ENTRY.row,
    col: HERO_ENTRY.col,
    hp: 6,
    progress: 0,
    objective: HEART,
    ...overrides,
  };
}

describe('hero objective resolution', () => {
  it('resolves fighters to the Turnip Box for spawning', () => {
    const state = createInitialGameState();

    expect(resolveSpawnObjective(state, 'fighter')).toEqual(HEART);
  });

  it('resolves thieves to the nearest reachable Treasury for spawning', () => {
    const state = createInitialGameState();
    state.resources.materials = 8;
    digTile(state.tiles, state.resources, 1, 0, true);
    state.rooms[0][10] = 'treasury';
    state.rooms[1][0] = 'treasury';

    expect(resolveSpawnObjective(state, 'thief')).toEqual({ row: 1, col: 0 });
  });

  it('ignores unreachable Treasury and falls back to Turnip Box when none are reachable', () => {
    const state = createInitialGameState();
    digTile(state.tiles, state.resources, 5, 5, true);
    state.rooms[5][5] = 'treasury';

    expect(resolveSpawnObjective(state, 'thief')).toEqual(HEART);
  });

  it('resolves scouts to the nearest reachable armed Spike Trap for spawning', () => {
    const state = createInitialGameState();
    digTile(state.tiles, state.resources, 1, 0, true);
    state.traps[0][10] = { kind: 'spike-trap', usesRemaining: 1 };
    state.traps[1][0] = { kind: 'spike-trap', usesRemaining: 1 };

    expect(resolveSpawnObjective(state, 'scout')).toEqual({ row: 1, col: 0 });
  });

  it('ignores fired or unreachable Spike Traps for scout spawning and falls back to Turnip Box', () => {
    const state = createInitialGameState();
    state.traps[0][8] = { kind: 'spike-trap', usesRemaining: 0 };
    state.traps[5][5] = { kind: 'spike-trap', usesRemaining: 1 };

    expect(resolveSpawnObjective(state, 'scout')).toEqual(HEART);
  });

  it('resolves inspectors to the nearest reachable suspicious built evidence', () => {
    const state = createInitialGameState();
    digTile(state.tiles, state.resources, 1, 0, true);
    state.rooms[0][10] = 'treasury';
    state.guardZones[1][0] = { row: 1, col: 0, radius: 3, capacity: 1 };
    state.traps[0][3] = { kind: 'spike-trap', usesRemaining: 0 };

    expect(getNearestReachableInspectorEvidenceTarget(state)).toEqual({ row: 1, col: 0 });
    expect(resolveSpawnObjective(state, 'inspector')).toEqual({ row: 1, col: 0 });
  });

  it('ignores unreachable suspicious evidence and falls back to Turnip Box for inspectors', () => {
    const state = createInitialGameState();
    state.rooms[5][5] = 'lair';
    state.guardZones[6][6] = { row: 6, col: 6, radius: 3, capacity: 1 };

    expect(resolveSpawnObjective(state, 'inspector')).toEqual(HEART);
  });

  it('resolves escaping thieves to the entry regardless of stored objective', () => {
    const state = createInitialGameState();

    expect(resolveActiveHeroObjective(state, hero({ kind: 'thief', escaping: true, objective: { row: 9, col: 9 } }))).toEqual(HERO_ENTRY);
  });

  it('resolves escaping scouts to the entry regardless of stored objective', () => {
    const state = createInitialGameState();

    expect(resolveActiveHeroObjective(state, hero({ kind: 'scout', escaping: true, objective: { row: 9, col: 9 } }))).toEqual(HERO_ENTRY);
  });

  it('resolves escaping inspectors to the entry regardless of stored objective', () => {
    const state = createInitialGameState();

    expect(resolveActiveHeroObjective(state, hero({ kind: 'inspector', escaping: true, objective: { row: 9, col: 9 } }))).toEqual(HERO_ENTRY);
  });

  it('keeps non-escaping active heroes on their assigned objective', () => {
    const state = createInitialGameState();
    const assigned = { row: 0, col: 3 };

    expect(resolveActiveHeroObjective(state, hero({ kind: 'thief', objective: assigned }))).toEqual(assigned);
  });
});
