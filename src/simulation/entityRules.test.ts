import { describe, expect, it } from 'vitest';
import { HEART, createInitialGuardZones, createInitialResources, createInitialRooms, createInitialTiles, digTile } from '../gameLogic';
import { createInitialGameState, type CreatureState, type HeroState } from './state';
import { getNextHeroStepToward, getNextStepToward, shouldCreatureReturnHome, shouldRatEngageHero } from './entityRules';

function hero(overrides: Partial<HeroState> = {}): HeroState {
  return {
    id: 'hero-1',
    kind: 'fighter',
    row: 0,
    col: 0,
    hp: 6,
    progress: 0,
    objective: HEART,
    ...overrides,
  };
}

describe('simulation state', () => {
  it('creates renderer-free game state without Phaser sprite references', () => {
    const state = createInitialGameState();

    expect(state.tiles).toEqual(createInitialTiles());
    expect(state.rooms).toEqual(createInitialRooms());
    expect(state.guardZones).toEqual(createInitialGuardZones());
    expect(state.resources).toEqual(createInitialResources());
    expect(state.heartHp).toBe(20);
    expect(state.phase).toBe('preparing');
    expect(state.heroes).toEqual([]);
    expect(state.creatures).toEqual([]);
  });
});

describe('renderer-free entity rules', () => {
  it('lets an unassigned rat engage only adjacent heroes', () => {
    const rat: CreatureState = { id: 'rat-1', kind: 'rat', row: 0, col: 1, hp: 5, cooldown: 0 };
    const adjacentHero: HeroState = { id: 'hero-1', kind: 'fighter', row: 0, col: 2, hp: 6, progress: 0, objective: HEART };
    const farHero: HeroState = { ...adjacentHero, row: 0, col: 5 };

    expect(shouldRatEngageHero(rat, adjacentHero)).toBe(true);
    expect(shouldRatEngageHero(rat, farHero)).toBe(false);
  });

  it('lets a guarded rat engage heroes inside its home territory', () => {
    const rat: CreatureState = { id: 'rat-1', kind: 'rat', row: 0, col: 1, hp: 5, cooldown: 0, home: { row: 0, col: 2, radius: 3, capacity: 1 } };
    const coveredHero: HeroState = { id: 'hero-1', kind: 'fighter', row: 0, col: 5, hp: 6, progress: 0, objective: HEART };
    const outsideHero: HeroState = { ...coveredHero, row: 5, col: 5 };

    expect(shouldRatEngageHero(rat, coveredHero)).toBe(true);
    expect(shouldRatEngageHero(rat, outsideHero)).toBe(false);
  });

  it('finds the next path step for a creature moving toward a target', () => {
    const tiles = createInitialTiles();

    expect(getNextStepToward(tiles, { row: 0, col: 1 }, { row: 0, col: 3 })).toEqual({ row: 0, col: 2 });
    expect(getNextStepToward(tiles, { row: 2, col: 2 }, { row: 0, col: 0 })).toBeNull();
  });

  it('lets thieves prefer a longer safe path around armed traps while fighters stay direct', () => {
    const state = createInitialGameState();
    digTile(state.tiles, state.resources, 1, 0, true);
    digTile(state.tiles, state.resources, 1, 1, true);
    digTile(state.tiles, state.resources, 1, 2, true);
    digTile(state.tiles, state.resources, 1, 3, true);
    state.traps[0][1] = { kind: 'spike-trap', usesRemaining: 1 };
    const target = { row: 0, col: 3 };

    expect(getNextHeroStepToward(state, hero({ kind: 'thief' }), target)).toEqual({ row: 1, col: 0 });
    expect(getNextHeroStepToward(state, hero({ kind: 'fighter' }), target)).toEqual({ row: 0, col: 1 });
  });

  it('lets thieves path through closed Doors while fighters route around them', () => {
    const state = createInitialGameState();
    state.tiles[1][0].kind = 'dug';
    state.tiles[1][1].kind = 'dug';
    state.tiles[1][2].kind = 'dug';
    state.doors[0][1] = { state: 'closed' };

    const fighter = hero({ kind: 'fighter', row: 0, col: 0, objective: { row: 0, col: 2 } });
    const thief = hero({ kind: 'thief', row: 0, col: 0, objective: { row: 0, col: 2 } });

    expect(getNextHeroStepToward(state, fighter, fighter.objective)).toEqual({ row: 1, col: 0 });
    expect(getNextHeroStepToward(state, thief, thief.objective)).toEqual({ row: 0, col: 1 });
  });

  it('lets wave-4 veteran fighters path through closed Doors while early fighters still route around them', () => {
    const state = createInitialGameState();
    state.tiles[1][0].kind = 'dug';
    state.tiles[1][1].kind = 'dug';
    state.tiles[1][2].kind = 'dug';
    state.doors[0][1] = { state: 'closed' };
    const earlyFighter = hero({ kind: 'fighter', row: 0, col: 0, objective: { row: 0, col: 2 } });
    const veteranFighter = hero({ kind: 'fighter', row: 0, col: 0, objective: { row: 0, col: 2 } });

    state.wave = 3;
    expect(getNextHeroStepToward(state, earlyFighter, earlyFighter.objective)).toEqual({ row: 1, col: 0 });

    state.wave = 4;
    expect(getNextHeroStepToward(state, veteranFighter, veteranFighter.objective)).toEqual({ row: 0, col: 1 });
  });

  it('detects when a guarded creature should return home', () => {
    const guardedRat: CreatureState = { id: 'rat-1', kind: 'rat', row: 0, col: 5, hp: 5, cooldown: 0, home: { row: 0, col: 2, radius: 3, capacity: 1 } };
    const homeRat: CreatureState = { ...guardedRat, row: 0, col: 2 };
    const unassignedRat: CreatureState = { ...guardedRat, home: undefined };

    expect(shouldCreatureReturnHome(guardedRat)).toBe(true);
    expect(shouldCreatureReturnHome(homeRat)).toBe(false);
    expect(shouldCreatureReturnHome(unassignedRat)).toBe(false);
  });
});
