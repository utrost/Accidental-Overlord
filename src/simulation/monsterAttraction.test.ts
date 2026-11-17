import { describe, expect, it } from 'vitest';
import { creatureDefinitions } from '../content/creatures';
import { createInitialGameState } from './state';
import { attractMonstersAfterWave, createMonsterAttractionView } from './monsterAttraction';

describe('monster attraction', () => {
  it('calculates attraction from Lair habitat, connected footprints, Treasury bait, and Guard Zone safety', () => {
    const state = createInitialGameState();
    state.rooms[0][1] = 'lair';
    state.rooms[0][2] = 'lair';
    state.rooms[0][3] = 'treasury';
    state.guardZones[0][2] = { row: 0, col: 2, radius: 3, capacity: 1 };

    const view = createMonsterAttractionView(state);

    expect(view.score).toBe(7);
    expect(view.summary).toBe('Attraction: 7 — can attract 1 rat after a wave if capacity and Lair space are open.');
    expect(view.detail).toBe('Lair habitat 4, connected Lair bonus 1, Treasury bait 1, Guard safety 1. Goblin interest 5.');
  });

  it('attracts rats to free Lair tiles after wave completion without spending Loot', () => {
    const state = createInitialGameState();
    state.rooms[0][1] = 'lair';
    state.rooms[0][2] = 'lair';
    state.rooms[0][3] = 'treasury';
    state.guardZones[0][2] = { row: 0, col: 2, radius: 3, capacity: 1 };
    state.resources.loot = 5;

    const result = attractMonstersAfterWave(state, { idPrefix: 'attracted' });

    expect(result.attracted).toBe(1);
    expect(state.resources.loot).toBe(5);
    expect(state.creatures).toEqual([
      {
        id: 'attracted-1',
        kind: 'rat',
        row: 0,
        col: 1,
        hp: creatureDefinitions.rat.hp,
        cooldown: 0,
        home: { row: 0, col: 2, radius: 3, capacity: 1 },
      },
    ]);
    expect(result.events).toContainEqual({ type: 'creature-attracted', creatureId: 'attracted-1', creature: 'rat', at: { row: 0, col: 1 } });
  });

  it('attracts a goblin first from guarded Lair and Treasury appeal after wave two', () => {
    const state = createInitialGameState();
    state.wave = 2;
    state.rooms[0][1] = 'lair';
    state.rooms[0][2] = 'lair';
    state.rooms[0][3] = 'treasury';
    state.guardZones[0][1] = { row: 0, col: 1, radius: 3, capacity: 1 };
    state.resources.loot = 5;

    const view = createMonsterAttractionView(state);
    const result = attractMonstersAfterWave(state, { idPrefix: 'attracted' });

    expect(view.summary).toBe('Attraction: 7 — can attract 1 goblin and 1 rat after a wave if capacity and Lair space are open.');
    expect(view.detail).toBe('Lair habitat 4, connected Lair bonus 1, Treasury bait 1, Guard safety 1. Goblin interest 5.');
    expect(result.attracted).toBe(2);
    expect(result.message).toBe('Attraction 7: 1 goblin and 1 rat joined the dungeon for free.');
    expect(state.resources.loot).toBe(5);
    expect(state.creatures).toEqual([
      {
        id: 'attracted-1',
        kind: 'goblin',
        row: 0,
        col: 1,
        hp: creatureDefinitions.goblin.hp,
        cooldown: 0,
        home: { row: 0, col: 1, radius: 3, capacity: 1 },
      },
      {
        id: 'attracted-2',
        kind: 'rat',
        row: 0,
        col: 2,
        hp: creatureDefinitions.rat.hp,
        cooldown: 0,
        home: undefined,
      },
    ]);
    expect(result.events).toContainEqual({ type: 'creature-attracted', creatureId: 'attracted-1', creature: 'goblin', at: { row: 0, col: 1 } });
    expect(result.events).toContainEqual({ type: 'creature-attracted', creatureId: 'attracted-2', creature: 'rat', at: { row: 0, col: 2 } });
  });

  it('reroutes passive arrivals to an open zone and leaves excess arrivals unguarded', () => {
    const state = createInitialGameState();
    state.wave = 2;
    state.rooms[0][1] = 'lair';
    state.rooms[0][2] = 'lair';
    state.rooms[0][3] = 'treasury';
    const full = { row: 0, col: 1, radius: 3, capacity: 1 };
    const open = { row: 0, col: 5, radius: 3, capacity: 1 };
    state.guardZones[0][1] = full;
    state.guardZones[0][5] = open;
    state.creatures.push({ id: 'assigned', kind: 'rat', row: 0, col: 4, hp: 8, cooldown: 0, home: full });
    const preview = createMonsterAttractionView(state);
    const result = attractMonstersAfterWave(state);
    expect(preview.potentialArrivals).toBe(result.attracted);
    expect(state.creatures[1].home).toEqual(open);
    expect(state.creatures[2].home).toBeUndefined();
    for (const zone of [full, open]) {
      expect(state.creatures.filter(creature => creature.home?.col === zone.col)).toHaveLength(1);
    }
  });

  it('does not attract goblins before wave two even when the dungeon has guarded appeal', () => {
    const state = createInitialGameState();
    state.wave = 1;
    state.rooms[0][1] = 'lair';
    state.rooms[0][2] = 'lair';
    state.rooms[0][3] = 'treasury';
    state.guardZones[0][1] = { row: 0, col: 1, radius: 3, capacity: 1 };

    const result = attractMonstersAfterWave(state, { idPrefix: 'attracted' });

    expect(result.attracted).toBe(1);
    expect(state.creatures.map(creature => creature.kind)).toEqual(['rat']);
  });

  it('does not let an unavailable goblin candidate consume the only open attraction slot before rats can arrive', () => {
    const state = createInitialGameState();
    state.wave = 2;
    state.rooms[0][1] = 'lair';
    state.rooms[0][5] = 'lair';
    state.rooms[0][6] = 'treasury';
    state.guardZones[0][1] = { row: 0, col: 1, radius: 3, capacity: 1 };
    state.creatures = [
      { id: 'rat-1', kind: 'rat', row: 0, col: 1, hp: creatureDefinitions.rat.hp, cooldown: 0 },
      { id: 'rat-2', kind: 'rat', row: 1, col: 1, hp: creatureDefinitions.rat.hp, cooldown: 0 },
      { id: 'rat-3', kind: 'rat', row: 1, col: 2, hp: creatureDefinitions.rat.hp, cooldown: 0 },
    ];

    const result = attractMonstersAfterWave(state, { idPrefix: 'attracted' });

    expect(result.attracted).toBe(1);
    expect(state.creatures.at(-1)).toMatchObject({ id: 'attracted-4', kind: 'rat', row: 0, col: 5 });
  });

  it('caps positive attraction arrivals at two rats per completed wave', () => {
    const state = createInitialGameState();
    state.rooms[0][1] = 'lair';
    state.rooms[0][2] = 'lair';
    state.rooms[0][3] = 'lair';
    state.rooms[0][4] = 'lair';
    state.rooms[0][5] = 'treasury';
    state.rooms[0][6] = 'treasury';
    state.guardZones[0][2] = { row: 0, col: 2, radius: 3, capacity: 1 };
    state.guardZones[0][5] = { row: 0, col: 5, radius: 3, capacity: 1 };

    const result = attractMonstersAfterWave(state, { idPrefix: 'attracted' });

    expect(createMonsterAttractionView(state).score).toBe(13);
    expect(result.attracted).toBe(2);
    expect(state.creatures).toHaveLength(2);
    expect(result.events.filter(event => event.type === 'creature-attracted')).toHaveLength(2);
  });

  it('does not attract rats when open capacity and free Lair beds are exhausted', () => {
    const state = createInitialGameState();
    state.rooms[0][1] = 'lair';
    state.rooms[0][2] = 'lair';
    state.rooms[0][3] = 'lair';
    state.rooms[0][4] = 'lair';
    state.rooms[0][5] = 'treasury';
    state.rooms[0][6] = 'treasury';
    state.guardZones[0][2] = { row: 0, col: 2, radius: 3, capacity: 1 };
    state.guardZones[0][5] = { row: 0, col: 5, radius: 3, capacity: 1 };
    state.creatures = [
      { id: 'rat-1', kind: 'rat', row: 0, col: 1, hp: creatureDefinitions.rat.hp, cooldown: 0 },
      { id: 'rat-2', kind: 'rat', row: 0, col: 2, hp: creatureDefinitions.rat.hp, cooldown: 0 },
      { id: 'rat-3', kind: 'rat', row: 0, col: 3, hp: creatureDefinitions.rat.hp, cooldown: 0 },
      { id: 'rat-4', kind: 'rat', row: 0, col: 4, hp: creatureDefinitions.rat.hp, cooldown: 0 },
      { id: 'rat-5', kind: 'rat', row: 0, col: 7, hp: creatureDefinitions.rat.hp, cooldown: 0 },
      { id: 'rat-6', kind: 'rat', row: 0, col: 8, hp: creatureDefinitions.rat.hp, cooldown: 0 },
      { id: 'rat-7', kind: 'rat', row: 0, col: 9, hp: creatureDefinitions.rat.hp, cooldown: 0 },
    ];

    const result = attractMonstersAfterWave(state, { idPrefix: 'attracted' });

    expect(result.attracted).toBe(0);
    expect(result.message).toBe('Attraction 13: no creature arrived; open Lair beds or capacity first.');
  });
  it('forecasts the next completed wave, including the first Goblin-eligible maintenance break', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 1;
    state.rooms[0][1] = 'lair';
    state.rooms[0][2] = 'lair';
    state.rooms[0][3] = 'treasury';
    state.guardZones[0][1] = { row: 0, col: 1, radius: 3, capacity: 1 };
    const forecast = createMonsterAttractionView(state);
    expect(forecast.summary).toContain('1 goblin and 1 rat');
    state.wave = 2;
    state.phase = 'wave-active';
    const arrivals = attractMonstersAfterWave(state);
    expect(forecast.potentialArrivals).toBe(arrivals.attracted);
  });

  it('does not forecast arrivals for a terminal run', () => {
    const state = createInitialGameState();
    state.phase = 'run-won';
    state.rooms[0][1] = 'lair';
    state.rooms[0][2] = 'lair';
    expect(createMonsterAttractionView(state).potentialArrivals).toBe(0);
    expect(attractMonstersAfterWave(state).attracted).toBe(0);
  });

});
