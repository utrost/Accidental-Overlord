import { describe, expect, it } from 'vitest';
import { creatureDefinitions } from '../content/creatures';
import { heroDefinitions } from '../content/heroes';
import { HEART, HERO_ENTRY } from '../gameLogic';
import { createInitialGameState, type CreatureState, type HeroState } from './state';
import { updateSimulation } from './updateSimulation';

function fighter(overrides: Partial<HeroState> = {}): HeroState {
  return {
    id: 'hero-1',
    kind: 'fighter',
    row: HERO_ENTRY.row,
    col: HERO_ENTRY.col,
    hp: heroDefinitions.fighter.hp,
    progress: 0,
    objective: HEART,
    ...overrides,
  };
}

function rat(overrides: Partial<CreatureState> = {}): CreatureState {
  return {
    id: 'rat-1',
    kind: 'rat',
    row: 0,
    col: 1,
    hp: creatureDefinitions.rat.hp,
    cooldown: 0,
    ...overrides,
  };
}

function goblin(overrides: Partial<CreatureState> = {}): CreatureState {
  return {
    id: 'goblin-1',
    kind: 'goblin',
    row: 0,
    col: 1,
    hp: creatureDefinitions.goblin.hp,
    cooldown: 0,
    ...overrides,
  };
}

describe('creature ability tuning scenarios', () => {
  it('uses content-defined swarm-bite tuning to make grouped rats hit harder than an isolated rat', () => {
    const isolated = createInitialGameState();
    isolated.creatures = [rat({ row: 0, col: 1 })];
    isolated.heroes = [fighter({ row: 0, col: 2, hp: 20 })];

    updateSimulation(isolated, 1);
    const isolatedDamage = 20 - isolated.heroes[0].hp;

    const grouped = createInitialGameState();
    grouped.creatures = [
      rat({ id: 'rat-1', row: 0, col: 1 }),
      rat({ id: 'rat-2', row: 0, col: 3 }),
    ];
    grouped.heroes = [fighter({ row: 0, col: 2, hp: 20 })];

    const events = updateSimulation(grouped, 1);
    const groupedDamage = 20 - grouped.heroes[0].hp;
    const tuning = creatureDefinitions.rat.abilityTuning.swarmBite;

    expect(isolatedDamage).toBe(creatureDefinitions.rat.damage);
    expect(groupedDamage).toBe(creatureDefinitions.rat.damage + tuning.damageBonus);
    expect(events).toContainEqual({
      type: 'creature-ability-triggered',
      creatureId: 'rat-1',
      heroId: 'hero-1',
      ability: 'swarm-bite',
      label: tuning.label,
      at: { row: 0, col: 2 },
      damageBonus: tuning.damageBonus,
    });
  });

  it('uses content-defined guard-ambush tuning to make guarded goblins hit harder than unguarded goblins', () => {
    const unguarded = createInitialGameState();
    unguarded.creatures = [goblin({ row: 0, col: 1 })];
    unguarded.heroes = [fighter({ row: 0, col: 2, hp: 20 })];

    updateSimulation(unguarded, 1);
    const unguardedDamage = 20 - unguarded.heroes[0].hp;

    const guarded = createInitialGameState();
    guarded.creatures = [goblin({ row: 0, col: 1, home: { row: 0, col: 1, radius: 3, capacity: 1 } })];
    guarded.heroes = [fighter({ row: 0, col: 2, hp: 20 })];

    const events = updateSimulation(guarded, 1);
    const guardedDamage = 20 - guarded.heroes[0].hp;
    const tuning = creatureDefinitions.goblin.abilityTuning.guardAmbush;

    expect(unguardedDamage).toBe(creatureDefinitions.goblin.damage);
    expect(guardedDamage).toBe(creatureDefinitions.goblin.damage + tuning.damageBonus);
    expect(events).toContainEqual({
      type: 'creature-ability-triggered',
      creatureId: 'goblin-1',
      heroId: 'hero-1',
      ability: 'guard-ambush',
      label: tuning.label,
      at: { row: 0, col: 2 },
      damageBonus: tuning.damageBonus,
    });
  });
});
