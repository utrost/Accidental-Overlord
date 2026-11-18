import { HEART, HERO_ENTRY } from '../gameLogic';
import { findHeroPath } from './entityRules';
import { describe, expect, it } from 'vitest';
import { createSurvivalRun, normalizeSurvivalSeed, survivalMission, seededNumber } from './survivalRun';
import { createNextWavePlan } from './wavePlanning';
import { createRuntimeClock, startRuntimeWave } from './runtime';
import { updateSimulation } from './updateSimulation';
import { applyGameCommand } from './commands';
import { createWaveTargetPressure } from './waveTargetPressure';
import { prepareSurvivalChoice, chooseSurvivalUpgrade } from './survivalUpgrades';

describe('seeded survival contract', () => {
  it('normalizes a bounded shareable seed and allocates independent state', () => {
    expect(normalizeSurvivalSeed(' TURNIPS-42 ')).toBe('turnips-42');
    expect(normalizeSurvivalSeed('bad seed')).toBeNull();
    expect(normalizeSurvivalSeed('x'.repeat(33))).toBeNull();
    const a = createSurvivalRun('turnips'),
      b = createSurvivalRun('TURNIPS');
    expect(a).toEqual(b);
    a.resources.loot--;
    expect(a.resources).not.toEqual(b.resources);
    expect(a.survival!.streams.parties).not.toBe(a.survival!.streams.upgrades);
    expect(seededNumber(17, 3)).toBe(seededNumber(17, 3));
    expect(survivalMission.winCondition.wavesRequired).toBe(12);
  });
  it('selects three authored layouts across seeds with legal ordinary routes', () => {
    const layouts = new Set(Array.from({ length: 30 }, (_, i) => createSurvivalRun(`seed-${i}`).survival!.layout));
    expect(layouts.size).toBe(3);
    for (let i = 0; i < 30; i++) {
      const s = createSurvivalRun(`seed-${i}`);
      expect(findHeroPath(s, { kind: 'fighter' }, HERO_ENTRY, HEART).length).toBeGreaterThan(1);
    }
  });
  it('previews without consuming either stream and commits the exact party', () => {
    const state = createSurvivalRun('turnips'),
      before = structuredClone(state);
    const plan = createNextWavePlan(state, survivalMission);
    for (let i = 0; i < 5; i++) expect(createNextWavePlan(state, survivalMission)).toEqual(plan);
    expect(state).toEqual(before);
    expect(startRuntimeWave(state, createRuntimeClock(), survivalMission)?.heroKinds).toEqual(plan.heroKinds);
    expect(state.survival!.committedRaid?.heroKinds).toEqual(plan.heroKinds);
    expect(plan.heroKinds.length).toBeGreaterThan(0);
    expect(plan.heroKinds.length).toBeLessThanOrEqual(5);
  });
  it('varies seeded budgets without admitting inaccessible specialist objectives', () => {
    const sizes = new Set(
      Array.from({ length: 30 }, (_, i) => {
        const s = createSurvivalRun(`seed-${i}`);
        s.wave = 3;
        return createNextWavePlan(s, survivalMission).heroesToSpawn;
      }),
    );
    expect(sizes.size).toBeGreaterThan(1);
    const s = createSurvivalRun('blocked-specialist');
    for (const command of [
      { type: 'dig', row: 1, col: 5 },
      { type: 'dig', row: 2, col: 5 },
      { type: 'place-door', row: 1, col: 5 },
      { type: 'place-trap', row: 2, col: 5, trap: 'spike-trap' },
    ] as const)
      expect(applyGameCommand(s, command).ok).toBe(true);
    expect(createWaveTargetPressure(s).reachableArmedTrapCount).toBe(0);
    for (const wave of [3, 5, 7, 9]) {
      s.wave = wave;
      expect(createNextWavePlan(s, survivalMission).heroKinds.every((k) => k === 'fighter' || k === 'priest')).toBe(true);
    }
    s.doors[1][5]!.state = 'open';
    expect(createWaveTargetPressure(s).reachableArmedTrapCount).toBe(1);
  });
  it('offers stable distinct choices at 3/6/9 and refuses a wave before choosing', () => {
    const state = createSurvivalRun('choices');
    for (const wave of [3, 6, 9]) {
      state.wave = wave;
      state.phase = 'wave-complete';
      const offers = prepareSurvivalChoice(state);
      expect(new Set(offers).size).toBe(3);
      expect(prepareSurvivalChoice(state)).toEqual(offers);
      expect(startRuntimeWave(state, createRuntimeClock(), survivalMission)).toBeNull();
      const snapshot = structuredClone(state);
      expect(chooseSurvivalUpgrade(state, 'not-an-upgrade').ok).toBe(false);
      expect(state).toEqual(snapshot);
      expect(chooseSurvivalUpgrade(state, offers[0]).ok).toBe(true);
      const chosen = structuredClone(state);
      expect(chooseSurvivalUpgrade(state, offers[0]).ok).toBe(false);
      expect(state).toEqual(chosen);
    }
    state.wave = 12;
    expect(prepareSurvivalChoice(state)).toEqual([]);
  });
  it('uses a deterministic finite fallback if all core offers were exhausted', () => {
    const s = createSurvivalRun('fallback');
    s.wave = 9;
    s.phase = 'wave-complete';
    s.survival!.upgrades = [
      'sharp-scrap',
      'salvaged-springs',
      'stout-defenders',
      'dry-bedding',
      'guarded-burrow',
      'quiet-ledger',
    ];
    const offers = prepareSurvivalChoice(s);
    expect(new Set(offers).size).toBe(3);
    expect(offers.every((id) => ['village-credit', 'scrap-delivery', 'loose-change'].includes(id))).toBe(true);
    const loot = s.resources.loot,
      rumor = s.resources.rumor;
    expect(chooseSurvivalUpgrade(s, 'village-credit').ok).toBe(true);
    expect(s.resources.loot).toBe(loot + 3);
    expect(s.resources.rumor).toBe(rumor + 3);
    const after = structuredClone(s);
    expect(chooseSurvivalUpgrade(s, 'village-credit').ok).toBe(false);
    expect(s).toEqual(after);
  });
  it('ends at raid twelve once, with no final upgrade or duplicate rewards', () => {
    const state = createSurvivalRun('terminal');
    state.wave = 12;
    state.phase = 'wave-active';
    state.heroesScheduled = state.heroesSpawnedThisWave = 0;
    const events = updateSimulation(state, 0);
    expect(state.phase).toBe('run-won');
    expect(events.filter((e) => e.type === 'run-won')).toHaveLength(1);
    expect(state.survival!.pendingOffers).toEqual([]);
    const ended = structuredClone(state);
    expect(updateSimulation(state, 10)).toEqual([]);
    expect(state).toEqual(ended);
  });
});
