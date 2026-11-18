import { describe, expect, it } from 'vitest';
import { createSurvivalRun } from './survivalRun';
import {
  effectiveCapacity,
  effectiveCreature,
  effectiveRoomCost,
  effectiveTrap,
  effectiveWaveRumor,
  shelteredDamageBonus,
} from './effectiveRules';
import { chooseSurvivalUpgrade, prepareSurvivalChoice } from './survivalUpgrades';
import { applyGameCommand } from './commands';
import { createPlacementAffordanceView } from '../ui/placementAffordanceView';
import { updateSimulation } from './updateSimulation';
import { attractMonstersAfterWave } from './monsterAttraction';
import { HEART } from '../gameLogic';
import { creatureDefinitions } from '../content/creatures';

describe('run-local effective rules', () => {
  it('uses the same trap costs for preview, validation, execution and rearm', () => {
    const state = createSurvivalRun('costs');
    state.survival!.upgrades = ['salvaged-springs'];
    state.resources.materials = 1;
    const command = { type: 'place-trap' as const, row: 0, col: 2, trap: 'spike-trap' as const };
    expect(createPlacementAffordanceView(state, command).message).toContain('1 Material');
    expect(applyGameCommand(state, command).ok).toBe(true);
    expect(state.resources.materials).toBe(0);
    state.traps[0][2]!.usesRemaining = 0;
    state.resources.materials = 1;
    const snapshot = structuredClone(state);
    expect(applyGameCommand(state, { type: 'rearm-trap', row: 0, col: 2 }).ok).toBe(false);
    expect(state).toEqual(snapshot);
    state.resources.materials = 2;
    expect(applyGameCommand(state, { type: 'rearm-trap', row: 0, col: 2 }).ok).toBe(true);
    expect(state.resources.materials).toBe(0);
  });
  it('applies durability once to existing and new creatures without changing global definitions', () => {
    const state = createSurvivalRun('durable');
    applyGameCommand(state, { type: 'place-creature', creature: 'rat', row: 0, col: 3 });
    state.creatures[0].hp = 4;
    state.wave = 3;
    state.phase = 'wave-complete';
    prepareSurvivalChoice(state);
    state.survival!.pendingOffers = ['stout-defenders', 'sharp-scrap', 'dry-bedding'];
    expect(chooseSurvivalUpgrade(state, 'stout-defenders').ok).toBe(true);
    expect(state.creatures[0].hp).toBe(7);
    expect(effectiveCreature(state, 'rat').hp).toBe(11);
    expect(effectiveCapacity(state)).toBe(1);
    expect(creatureDefinitions.rat.hp).toBe(8);
    expect(createSurvivalRun('durable').survival!.upgrades).toEqual([]);
  });
  it('uses effective trap damage in actual events and current maximum HP for passive recruits', () => {
    const s = createSurvivalRun('effects');
    s.survival!.upgrades = ['sharp-scrap', 'stout-defenders'];
    expect(applyGameCommand(s, { type: 'place-trap', trap: 'spike-trap', row: 0, col: 1 }).ok).toBe(true);
    s.wave = 1;
    s.phase = 'wave-active';
    s.heroesScheduled = s.heroesSpawnedThisWave = 1;
    s.heroes = [{ id: 'hero', kind: 'fighter', row: 0, col: 0, hp: 20, progress: 0, objective: HEART }];
    const events = updateSimulation(s, 1);
    expect(events).toContainEqual({
      type: 'trap-triggered',
      heroId: 'hero',
      trap: 'spike-trap',
      at: { row: 0, col: 1 },
      damage: 4,
    });
    expect(s.heroes[0].hp).toBe(16);
    s.heroes = [];
    s.phase = 'wave-complete';
    s.rooms[0][3] = s.rooms[0][4] = 'lair';
    const arrivals = attractMonstersAfterWave(s);
    expect(arrivals.attracted).toBeGreaterThan(0);
    expect(s.creatures.every((c) => c.hp === effectiveCreature(s, c.kind).hp)).toBe(true);
  });
  it('keeps six tradeoffs bounded and derives spatial support from connected rooms', () => {
    const state = createSurvivalRun('rooms');
    state.survival!.upgrades = ['guarded-burrow', 'quiet-ledger', 'sharp-scrap', 'dry-bedding'];
    state.rooms[0][4] = 'lair';
    expect(shelteredDamageBonus(state, { row: 0, col: 4 })).toBe(0);
    state.rooms[0][5] = 'lair';
    expect(shelteredDamageBonus(state, { row: 0, col: 4 })).toBe(1);
    expect(shelteredDamageBonus(state, { row: 0, col: 3 })).toBe(0);
    expect(effectiveRoomCost(state, 'treasury')).toBe(6);
    expect(effectiveRoomCost(state, 'lair')).toBe(2);
    expect(effectiveCreature(state, 'rat').cost.loot).toBe(3);
    expect(effectiveTrap(state).damage).toBe(3);
    expect(effectiveWaveRumor(state)).toBe(0);
  });
});
