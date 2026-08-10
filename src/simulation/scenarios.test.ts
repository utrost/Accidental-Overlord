import { describe, expect, it } from 'vitest';
import { balance } from '../content/balance';
import { heroDefinitions, type HeroContentId } from '../content/heroes';
import { HEART, HERO_ENTRY, createWavePlan, findPath, finishWave } from '../gameLogic';
import { applyGameCommand } from './commands';
import type { SimEvent } from './events';
import { applyDocumentedFirstWaveRecipe } from './firstWaveRecipe';
import { createInitialGameState, type HeroState } from './state';
import { updateSimulation } from './updateSimulation';

function runHeroSteps(state: ReturnType<typeof createInitialGameState>, maxSteps = 50): void {
  for (let i = 0; i < maxSteps && state.heroes.length > 0 && state.phase !== 'game-over'; i += 1) {
    updateSimulation(state, 1 / heroDefinitions.fighter.moveRate);
  }
}

function thief(overrides: Partial<HeroState> = {}): HeroState {
  return {
    id: 'thief-1',
    kind: 'thief',
    row: HERO_ENTRY.row,
    col: HERO_ENTRY.col,
    hp: heroDefinitions.thief.hp,
    progress: 0,
    objective: { row: 0, col: 2 },
    ...overrides,
  };
}

function waveHero(kind: HeroContentId, id: string): HeroState {
  return {
    id,
    kind,
    row: HERO_ENTRY.row,
    col: HERO_ENTRY.col,
    hp: heroDefinitions[kind].hp,
    progress: 0,
    objective: HEART,
  };
}

function spawnPlannedWaveHero(state: ReturnType<typeof createInitialGameState>, kind: HeroContentId): void {
  state.heroesSpawnedThisWave += 1;
  state.heroes.push(waveHero(kind, `hero-${state.heroesSpawnedThisWave}`));
}

function runScheduledWave(state: ReturnType<typeof createInitialGameState>, heroKinds: HeroContentId[], maxTicks = 120): SimEvent[] {
  const events: SimEvent[] = [];
  let nextSpawnIndex = 0;
  for (let tick = 0; tick < maxTicks && state.phase !== 'wave-complete' && state.phase !== 'game-over'; tick += 1) {
    if (nextSpawnIndex < heroKinds.length && tick % 2 === 0) {
      spawnPlannedWaveHero(state, heroKinds[nextSpawnIndex]);
      nextSpawnIndex += 1;
    }
    events.push(...updateSimulation(state, 0.35));
  }
  return events;
}

describe('current greybox scenario regressions', () => {
  it('keeps the starter route playable from entry to Turnip Box', () => {
    const state = createInitialGameState();

    const path = findPath(state.tiles, HERO_ENTRY.row, HERO_ENTRY.col, HEART.row, HEART.col);

    expect(path[0]).toEqual(HERO_ENTRY);
    expect(path[path.length - 1]).toEqual(HEART);
    expect(path.every(point => state.tiles[point.row][point.col].kind !== 'rock')).toBe(true);
  });

  it('preserves the build economy and placement rules across the preparation loop', () => {
    const state = createInitialGameState();

    expect(applyGameCommand(state, { type: 'dig', row: 1, col: 0 })).toMatchObject({ ok: true });
    expect(applyGameCommand(state, { type: 'place-room', row: 1, col: 0, room: 'treasury' })).toMatchObject({ ok: false, reason: 'insufficient-materials' });
    expect(applyGameCommand(state, { type: 'dig', row: 1, col: 1 })).toMatchObject({ ok: true });
    expect(applyGameCommand(state, { type: 'dig', row: 1, col: 2 })).toMatchObject({ ok: true });
    expect(applyGameCommand(state, { type: 'place-room', row: 1, col: 0, room: 'treasury' })).toMatchObject({ ok: true });
    expect(applyGameCommand(state, { type: 'place-trap', row: 1, col: 1, trap: 'spike-trap' })).toMatchObject({ ok: true });

    expect(state.resources.loot).toBe(balance.initialResources.loot - 3);
    expect(state.resources.materials).toBe(0);
    expect(state.resources.rumor).toBe(balance.initialResources.rumor + 3);
    expect(state.rooms[1][0]).toBe('treasury');
    expect(state.traps[1][1]).toEqual({ kind: 'spike-trap', usesRemaining: 1 });
  });

  it('lets the documented first-wave recipe survive wave 1 without Phaser timing', () => {
    const state = createInitialGameState();

    const recipe = applyDocumentedFirstWaveRecipe(state);
    expect(recipe.ok).toBe(true);
    expect(recipe.steps.map(step => step.ok)).toEqual([true, true, true, true, true]);

    state.wave = 1;
    state.phase = 'wave-active';
    const plan = createWavePlan(state.wave, state.resources.rumor);
    state.heroesScheduled = plan.heroesToSpawn;

    const events = runScheduledWave(state, plan.heroKinds);
    const escapedCount = events.filter(event => event.type === 'hero-escaped').length;

    expect(plan.heroKinds).toEqual(['fighter', 'fighter', 'fighter']);
    expect(state.phase).toBe('wave-complete');
    expect(state.heartHp).toBe(balance.heartHp);
    expect(state.heroes).toEqual([]);
    expect(state.stats.heroesDefeated + escapedCount).toBe(plan.heroesToSpawn);
    expect(state.resources.loot).toBeGreaterThanOrEqual(1);
  });

  it('runs trap firing, manual rearming, and wave reward semantics without Phaser', () => {
    const state = createInitialGameState();
    state.phase = 'wave-active';
    state.wave = 1;
    state.heroesScheduled = 1;
    state.heroesSpawnedThisWave = 1;
    state.traps[0][1] = { kind: 'spike-trap', usesRemaining: 1 };
    state.heroes = [{
      id: 'hero-1',
      kind: 'fighter',
      row: HERO_ENTRY.row,
      col: HERO_ENTRY.col,
      hp: 2,
      progress: 0,
      objective: HEART,
    }];

    const events = updateSimulation(state, 1 / heroDefinitions.fighter.moveRate);
    updateSimulation(state, 0);

    expect(events).toContainEqual({ type: 'trap-triggered', heroId: 'hero-1', trap: 'spike-trap', at: { row: 0, col: 1 }, damage: 2 });
    expect(state.heroes).toEqual([]);
    expect(state.traps[0][1]).toEqual({ kind: 'spike-trap', usesRemaining: 0 });
    expect(state.stats.heroesDefeated).toBe(1);
    expect(state.phase).toBe('wave-complete');
    expect(state.resources.loot).toBe(balance.initialResources.loot + 1);

    state.resources.materials = 1;
    expect(applyGameCommand(state, { type: 'rearm-trap', row: 0, col: 1 })).toMatchObject({ ok: true });
    expect(state.traps[0][1]).toEqual({ kind: 'spike-trap', usesRemaining: 1 });
  });

  it('keeps zero-loot thief escape as a stable integrated behavior', () => {
    const state = createInitialGameState();
    state.phase = 'wave-active';
    state.wave = 2;
    state.heroesScheduled = 1;
    state.heroesSpawnedThisWave = 1;
    state.resources.loot = 0;
    state.rooms[0][2] = 'treasury';
    state.heroes = [thief({ row: 0, col: 2 })];

    updateSimulation(state, 0);
    runHeroSteps(state, 5);

    expect(state.heroes).toEqual([]);
    expect(state.resources.rumor).toBe(1);
    expect(state.phase).toBe('wave-complete');
  });

  it('keeps fired traps empty until the player explicitly rearms them', () => {
    const state = createInitialGameState();
    state.traps[0][1] = { kind: 'spike-trap', usesRemaining: 0 };
    state.resources.materials = 1;

    expect(state.traps[0][1]).toEqual({ kind: 'spike-trap', usesRemaining: 0 });

    applyGameCommand(state, { type: 'rearm-trap', row: 0, col: 1 });

    expect(state.traps[0][1]).toEqual({ kind: 'spike-trap', usesRemaining: 1 });
    expect(state.resources.materials).toBe(0);
  });

  it('pays manual wave rewards only once for already-rewarded defeated heroes', () => {
    const state = createInitialGameState();
    state.stats.heroesDefeated = 2;

    expect(finishWave(state.resources, state.stats, 1).completed).toBe(true);
    const afterFirstReward = { ...state.resources };

    expect(finishWave(state.resources, state.stats, 1).completed).toBe(false);
    expect(state.resources).toEqual(afterFirstReward);
  });
});
