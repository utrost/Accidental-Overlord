import { describe, expect, it } from 'vitest';
import { findPath, HEART, HERO_ENTRY, getRatCapacity } from '../gameLogic';
import { createGraphicsBenchmarkState } from './graphicsBenchmark';
import { createGameStateForMission } from './missions';

describe('explicit graphics benchmark fixture', () => {
  it('uses real placement costs and leaves a playable route, usable budget and actual room capacity', () => {
    const state = createGraphicsBenchmarkState();
    expect(state.phase).toBe('preparing');
    expect(state.wave).toBe(0);
    expect(state.resources).toEqual({ loot: 18, materials: 2, rumor: 18 });
    expect(state.creatures).toHaveLength(1);
    expect(getRatCapacity(state.rooms)).toBe(5);
    expect(findPath(state.tiles, HERO_ENTRY.row, HERO_ENTRY.col, HEART.row, HEART.col).at(-1)).toEqual(HEART);
    expect(state.rooms[4].filter(Boolean)).toHaveLength(2);
  });

  it('does not alter the ordinary scenario or retain changes between benchmark runs', () => {
    const original = createGameStateForMission('hold-20');
    const first = createGraphicsBenchmarkState();
    first.tiles[0][1].kind = 'rock';
    first.resources.loot = 0;
    expect(createGraphicsBenchmarkState().tiles[0][1].kind).toBe('dug');
    expect(createGameStateForMission('hold-20')).toEqual(original);
  });
});
