import { describe, expect, it } from 'vitest';
import { balance } from '../content/balance';
import { creatureDefinitions } from '../content/creatures';
import { heroDefinitions } from '../content/heroes';
import { trapDefinitions } from '../content/traps';
import { HEART, HERO_ENTRY, digTile } from '../gameLogic';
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

describe('updateSimulation', () => {
  it('moves a guarded rat toward a hero inside its territory and emits a creature-moved event', () => {
    const state = createInitialGameState();
    state.creatures = [rat({ row: 0, col: 1, home: { row: 0, col: 1, radius: 3, capacity: 1 } })];
    state.heroes = [fighter({ row: 0, col: 4 })];

    const events = updateSimulation(state, 1);

    expect(state.creatures[0]).toMatchObject({ row: 0, col: 2, cooldown: creatureDefinitions.rat.moveCooldown });
    expect(events).toContainEqual({ type: 'creature-moved', creatureId: 'rat-1', to: { row: 0, col: 2 } });
  });

  it('has adjacent rats damage and defeat heroes through pure state/events', () => {
    const state = createInitialGameState();
    state.creatures = [rat({ row: 0, col: 1 })];
    state.heroes = [fighter({ row: 0, col: 2, hp: creatureDefinitions.rat.damage })];

    const events = updateSimulation(state, 1);

    expect(state.heroes).toEqual([]);
    expect(state.resources.loot).toBe(balance.initialResources.loot + 3);
    expect(state.resources.rumor).toBe(balance.initialResources.rumor + 2);
    expect(state.stats.heroesDefeated).toBe(1);
    expect(events).toContainEqual({ type: 'hero-defeated', heroId: 'hero-1', cause: 'rat swarm', heroKind: 'fighter', wasEscaping: false });
  });

  it('uses goblin content stats when a goblin attacks a hero', () => {
    const state = createInitialGameState();
    state.creatures = [goblin({ row: 0, col: 1 })];
    state.heroes = [fighter({ row: 0, col: 2, hp: heroDefinitions.fighter.hp })];

    updateSimulation(state, 1);

    expect(state.heroes[0].hp).toBe(heroDefinitions.fighter.hp - creatureDefinitions.goblin.damage);
    expect(state.creatures[0].cooldown).toBe(creatureDefinitions.goblin.attackCooldown);
  });

  it('makes badly hurt fighters flee toward the entry instead of continuing the brawl', () => {
    const state = createInitialGameState();
    state.creatures = [rat({ row: 0, col: 1 })];
    state.heroes = [fighter({ row: 0, col: 2, hp: creatureDefinitions.rat.damage + 1 })];

    const events = updateSimulation(state, 1);

    expect(state.heroes[0]).toMatchObject({ escaping: true, objective: HERO_ENTRY, hp: 1 });
    expect(events).toContainEqual({
      type: 'hero-fleeing',
      heroId: 'hero-1',
      heroKind: 'fighter',
      at: { row: 0, col: 2 },
      hp: 1,
    });
  });

  it('lets fleeing fighters escape and raise rumor instead of damaging the Turnip Box', () => {
    const state = createInitialGameState();
    state.heroes = [fighter({ row: HERO_ENTRY.row, col: HERO_ENTRY.col, hp: 1, escaping: true, objective: HERO_ENTRY })];

    const events = updateSimulation(state, 1);

    expect(state.heroes).toEqual([]);
    expect(state.resources.rumor).toBe(balance.initialResources.rumor + 1);
    expect(events).toContainEqual({ type: 'hero-escaped', heroId: 'hero-1', heroKind: 'fighter', stolenLoot: 0, rumorDelta: 1 });
  });

  it('removes defeated goblins without counting them as lost rats', () => {
    const state = createInitialGameState();
    state.creatures = [goblin({ row: 0, col: 1, hp: heroDefinitions.fighter.attackDamage })];
    state.heroes = [fighter({ row: 0, col: 2, progress: heroDefinitions.fighter.attackInterval })];

    const events = updateSimulation(state, 0);

    expect(state.creatures).toEqual([]);
    expect(state.stats.ratsLost).toBe(1);
    expect(events).toContainEqual({ type: 'creature-lost', creatureId: 'goblin-1' });
  });

  it('lets only one rat attack a hero in a narrow single-tile corridor', () => {
    const state = createInitialGameState();
    state.creatures = [
      rat({ id: 'rat-1', row: 0, col: 1 }),
      rat({ id: 'rat-2', row: 0, col: 3 }),
    ];
    state.heroes = [fighter({ row: 0, col: 2, hp: heroDefinitions.fighter.hp })];

    updateSimulation(state, 1);

    expect(state.heroes[0].hp).toBe(heroDefinitions.fighter.hp - creatureDefinitions.rat.damage - 1);
  });

  it('emits a swarm-bite feedback event at the hero tile when the rat bonus applies', () => {
    const state = createInitialGameState();
    state.creatures = [
      rat({ id: 'rat-1', row: 0, col: 1 }),
      rat({ id: 'rat-2', row: 0, col: 3 }),
    ];
    state.heroes = [fighter({ row: 0, col: 2, hp: heroDefinitions.fighter.hp })];

    const events = updateSimulation(state, 1);

    expect(events).toContainEqual({
      type: 'creature-ability-triggered',
      creatureId: 'rat-1',
      heroId: 'hero-1',
      ability: 'swarm-bite',
      label: 'SWARM',
      at: { row: 0, col: 2 },
      damageBonus: 1,
    });
  });

  it('does not apply swarm bite when a rat attacks alone', () => {
    const state = createInitialGameState();
    state.creatures = [rat({ row: 0, col: 1 })];
    state.heroes = [fighter({ row: 0, col: 2, hp: heroDefinitions.fighter.hp })];

    updateSimulation(state, 1);

    expect(state.heroes[0].hp).toBe(heroDefinitions.fighter.hp - creatureDefinitions.rat.damage);
  });

  it('lets guarded goblins ambush heroes inside their home territory', () => {
    const state = createInitialGameState();
    state.creatures = [goblin({ row: 0, col: 1, home: { row: 0, col: 1, radius: 3, capacity: 1 } })];
    state.heroes = [fighter({ row: 0, col: 2, hp: heroDefinitions.fighter.hp })];

    updateSimulation(state, 1);

    expect(state.heroes[0].hp).toBe(heroDefinitions.fighter.hp - creatureDefinitions.goblin.damage - 2);
  });

  it('reports goblin ambush as the defeat cause when guarded bonus damage kills a hero', () => {
    const state = createInitialGameState();
    state.creatures = [goblin({ row: 0, col: 1, home: { row: 0, col: 1, radius: 3, capacity: 1 } })];
    state.heroes = [fighter({ row: 0, col: 2, hp: creatureDefinitions.goblin.damage + 2 })];

    const events = updateSimulation(state, 1);

    expect(state.heroes).toEqual([]);
    expect(events).toContainEqual({ type: 'hero-defeated', heroId: 'hero-1', cause: 'Goblin Stabber ambush', heroKind: 'fighter', wasEscaping: false });
  });

  it('emits a guard-ambush feedback event at the hero tile when the goblin bonus applies', () => {
    const state = createInitialGameState();
    state.creatures = [goblin({ row: 0, col: 1, home: { row: 0, col: 1, radius: 3, capacity: 1 } })];
    state.heroes = [fighter({ row: 0, col: 2, hp: heroDefinitions.fighter.hp })];

    const events = updateSimulation(state, 1);

    expect(events).toContainEqual({
      type: 'creature-ability-triggered',
      creatureId: 'goblin-1',
      heroId: 'hero-1',
      ability: 'guard-ambush',
      label: 'AMBUSH',
      at: { row: 0, col: 2 },
      damageBonus: 2,
    });
  });

  it('does not apply goblin ambush outside the goblin home territory', () => {
    const state = createInitialGameState();
    state.creatures = [goblin({ row: 0, col: 1, home: { row: 5, col: 5, radius: 1, capacity: 1 } })];
    state.heroes = [fighter({ row: 0, col: 2, hp: heroDefinitions.fighter.hp })];

    updateSimulation(state, 1);

    expect(state.heroes[0].hp).toBe(heroDefinitions.fighter.hp - creatureDefinitions.goblin.damage);
  });

  it('does not apply goblin ambush without a guard-zone home', () => {
    const state = createInitialGameState();
    state.creatures = [goblin({ row: 0, col: 1 })];
    state.heroes = [fighter({ row: 0, col: 2, hp: heroDefinitions.fighter.hp })];

    updateSimulation(state, 1);

    expect(state.heroes[0].hp).toBe(heroDefinitions.fighter.hp - creatureDefinitions.goblin.damage);
  });

  it('keeps the narrow-corridor engagement limit across multiple simulation frames', () => {
    const state = createInitialGameState();
    state.creatures = [
      rat({ id: 'rat-1', row: 0, col: 1 }),
      rat({ id: 'rat-2', row: 0, col: 3 }),
    ];
    state.heroes = [fighter({ row: 0, col: 2, hp: heroDefinitions.fighter.hp })];

    updateSimulation(state, 1);
    updateSimulation(state, 0.1);

    expect(state.heroes[0].hp).toBe(heroDefinitions.fighter.hp - creatureDefinitions.rat.damage - 1);
  });

  it('lets two rats attack a hero on a wider junction tile', () => {
    const state = createInitialGameState();
    digTile(state.tiles, state.resources, 1, 2, true);
    state.creatures = [
      rat({ id: 'rat-1', row: 0, col: 1 }),
      rat({ id: 'rat-2', row: 0, col: 3 }),
      rat({ id: 'rat-3', row: 1, col: 2 }),
    ];
    state.heroes = [fighter({ row: 0, col: 2, hp: 10 })];

    updateSimulation(state, 1);

    expect(state.heroes[0].hp).toBe(10 - (creatureDefinitions.rat.damage + 1) * 2);
  });

  it('moves heroes toward their objective on the dug path and emits a hero-moved event', () => {
    const state = createInitialGameState();
    state.heroes = [fighter({ row: HERO_ENTRY.row, col: HERO_ENTRY.col, progress: 0 })];

    const events = updateSimulation(state, 1 / heroDefinitions.fighter.moveRate);

    expect(state.heroes[0]).toMatchObject({ row: 0, col: 1, progress: 0 });
    expect(events).toContainEqual({ type: 'hero-moved', heroId: 'hero-1', to: { row: 0, col: 1 } });
  });

  it('triggers a spike trap when a hero enters its tile and spends one trap use', () => {
    const state = createInitialGameState();
    state.traps[0][1] = { kind: 'spike-trap', usesRemaining: 1 };
    state.heroes = [fighter({ row: HERO_ENTRY.row, col: HERO_ENTRY.col, hp: heroDefinitions.fighter.hp, progress: 0 })];

    const events = updateSimulation(state, 1 / heroDefinitions.fighter.moveRate);

    expect(state.heroes[0]).toMatchObject({ row: 0, col: 1, hp: heroDefinitions.fighter.hp - trapDefinitions['spike-trap'].damage });
    expect(state.traps[0][1]).toEqual({ kind: 'spike-trap', usesRemaining: 0 });
    expect(events).toContainEqual({ type: 'trap-triggered', heroId: 'hero-1', trap: 'spike-trap', at: { row: 0, col: 1 }, damage: 2 });
  });

  it('lets a spike trap defeat a weakened hero without granting loot', () => {
    const state = createInitialGameState();
    state.traps[0][1] = { kind: 'spike-trap', usesRemaining: 1 };
    state.heroes = [fighter({ hp: trapDefinitions['spike-trap'].damage, progress: 0 })];

    const events = updateSimulation(state, 1 / heroDefinitions.fighter.moveRate);

    expect(state.heroes).toEqual([]);
    expect(state.stats.heroesDefeated).toBe(1);
    expect(state.resources.loot).toBe(balance.initialResources.loot);
    expect(events).toContainEqual({ type: 'hero-defeated', heroId: 'hero-1', cause: 'Spike Trap', heroKind: 'fighter', wasEscaping: false });
  });

  it('lets a thief steal loot from a Treasury tile and switch to escape objective', () => {
    const state = createInitialGameState();
    state.rooms[0][2] = 'treasury';
    state.resources.loot = 10;
    state.heroes = [fighter({ id: 'thief-1', kind: 'thief', row: 0, col: 2, objective: { row: 0, col: 2 } })];

    const events = updateSimulation(state, 0);

    expect(state.resources.loot).toBe(7);
    expect(state.heroes[0]).toMatchObject({ kind: 'thief', stolenLoot: 3, objective: HERO_ENTRY });
    expect(events).toContainEqual({ type: 'loot-stolen', heroId: 'thief-1', amount: 3, from: { row: 0, col: 2 } });
  });

  it('opens a closed Door when a thief steps through it', () => {
    const state = createInitialGameState();
    state.doors[0][1] = { state: 'closed' };
    state.heroes = [fighter({ id: 'thief-1', kind: 'thief', row: 0, col: 0, objective: { row: 0, col: 2 }, progress: 0 })];

    const events = updateSimulation(state, 1 / heroDefinitions.thief.moveRate);

    expect(state.heroes[0]).toMatchObject({ row: 0, col: 1 });
    expect(state.doors[0][1]).toEqual({ state: 'open' });
    expect(events).toContainEqual({ type: 'door-opened', heroId: 'thief-1', heroKind: 'thief', at: { row: 0, col: 1 } });
  });

  it('opens a closed Door when a wave-4 veteran fighter bashes through it', () => {
    const state = createInitialGameState();
    state.wave = 4;
    state.doors[0][1] = { state: 'closed' };
    state.heroes = [fighter({ id: 'fighter-1', kind: 'fighter', row: 0, col: 0, objective: { row: 0, col: 2 }, progress: 0 })];

    const events = updateSimulation(state, 1 / heroDefinitions.fighter.moveRate);

    expect(state.heroes[0]).toMatchObject({ row: 0, col: 1 });
    expect(state.doors[0][1]).toEqual({ state: 'open' });
    expect(events).toContainEqual({ type: 'door-opened', heroId: 'fighter-1', heroKind: 'fighter', at: { row: 0, col: 1 } });
  });

  it('keeps early fighters from opening closed Doors before wave 4', () => {
    const state = createInitialGameState();
    state.wave = 3;
    state.tiles[1][0].kind = 'dug';
    state.tiles[1][1].kind = 'dug';
    state.tiles[1][2].kind = 'dug';
    state.doors[0][1] = { state: 'closed' };
    state.heroes = [fighter({ id: 'fighter-1', kind: 'fighter', row: 0, col: 0, objective: { row: 0, col: 2 }, progress: 0 })];

    const events = updateSimulation(state, 1 / heroDefinitions.fighter.moveRate);

    expect(state.heroes[0]).toMatchObject({ row: 1, col: 0 });
    expect(state.doors[0][1]).toEqual({ state: 'closed' });
    expect(events).not.toContainEqual({ type: 'door-opened', heroId: 'fighter-1', heroKind: 'fighter', at: { row: 0, col: 1 } });
  });

  it('closes opened Doors after a survived wave', () => {
    const state = createInitialGameState();
    state.phase = 'wave-active';
    state.wave = 1;
    state.heroesScheduled = 1;
    state.heroesSpawnedThisWave = 1;
    state.heroes = [];
    state.doors[0][1] = { state: 'open' };

    updateSimulation(state, 0);

    expect(state.phase).toBe('wave-complete');
    expect(state.doors[0][1]).toEqual({ state: 'closed' });
  });

  it('lets a scout disarm an armed Spike Trap and switch to escape objective', () => {
    const state = createInitialGameState();
    state.traps[0][2] = { kind: 'spike-trap', usesRemaining: 1 };
    state.heroes = [fighter({ id: 'scout-1', kind: 'scout', row: 0, col: 2, objective: { row: 0, col: 2 } })];

    const events = updateSimulation(state, 0);

    expect(state.traps[0][2]).toEqual({ kind: 'spike-trap', usesRemaining: 0 });
    expect(state.heroes[0]).toMatchObject({ kind: 'scout', objective: HERO_ENTRY, escaping: true });
    expect(events).toContainEqual({ type: 'trap-disarmed', heroId: 'scout-1', trap: 'spike-trap', at: { row: 0, col: 2 } });
  });

  it('turns a scout around when their target trap has already fired', () => {
    const state = createInitialGameState();
    state.traps[0][2] = { kind: 'spike-trap', usesRemaining: 0 };
    state.heroes = [fighter({ id: 'scout-1', kind: 'scout', row: 0, col: 2, objective: { row: 0, col: 2 } })];

    const events = updateSimulation(state, 0);

    expect(state.traps[0][2]).toEqual({ kind: 'spike-trap', usesRemaining: 0 });
    expect(state.heroes[0]).toMatchObject({ kind: 'scout', objective: HERO_ENTRY, escaping: true });
    expect(events).toContainEqual({ type: 'message', text: 'Scout found the Spike Trap already fired and is running back to report the cellar engineering.' });
  });

  it('lets an inspector inspect built evidence and switch to escape objective', () => {
    const state = createInitialGameState();
    state.guardZones[0][2] = { row: 0, col: 2, radius: 3, capacity: 1 };
    state.heroes = [fighter({ id: 'inspector-1', kind: 'inspector', row: 0, col: 2, objective: { row: 0, col: 2 } })];

    const events = updateSimulation(state, 0);

    expect(state.heroes[0]).toMatchObject({ kind: 'inspector', objective: HERO_ENTRY, escaping: true });
    expect(events).toContainEqual({ type: 'evidence-inspected', heroId: 'inspector-1', at: { row: 0, col: 2 }, rumorDelta: 1, evidence:'guard' });
  });

  it('adds immediate citation rumor when an inspector reaches evidence before escaping', () => {
    const state = createInitialGameState();
    state.rooms[0][2] = 'treasury';
    state.heroes = [fighter({ id: 'inspector-1', kind: 'inspector', row: 0, col: 2, objective: { row: 0, col: 2 } })];

    const events = updateSimulation(state, 0);

    expect(state.resources.rumor).toBe(balance.initialResources.rumor + 1);
    expect(events).toContainEqual({ type: 'evidence-inspected', heroId: 'inspector-1', at: { row: 0, col: 2 }, rumorDelta: 1, evidence:'treasury' });
    expect(events).toContainEqual({ type: 'message', text: 'Inspector filed a citation. Rumor +1 now; stop the escape before it becomes official.' });
  });

  it('removes an escaping inspector at the entry and raises extra rumor', () => {
    const state = createInitialGameState();
    state.phase = 'wave-active';
    state.heroesScheduled = 1;
    state.heroesSpawnedThisWave = 1;
    state.heroes = [fighter({ id: 'inspector-1', kind: 'inspector', row: HERO_ENTRY.row, col: HERO_ENTRY.col, objective: HERO_ENTRY, escaping: true })];

    const events = updateSimulation(state, 0);

    expect(state.heroes).toEqual([]);
    expect(state.resources.rumor).toBe(balance.initialResources.rumor + 2);
    expect(events).toContainEqual({ type: 'hero-escaped', heroId: 'inspector-1', heroKind: 'inspector', stolenLoot: 0, rumorDelta: 2 });
  });

  it('routes scouts around non-target armed Spike Traps when a safer path exists', () => {
    const state = createInitialGameState();
    for (let col = 0; col <= 4; col += 1) digTile(state.tiles, state.resources, 1, col, true);
    state.traps[0][1] = { kind: 'spike-trap', usesRemaining: 1 };
    state.traps[0][4] = { kind: 'spike-trap', usesRemaining: 1 };
    state.heroes = [fighter({ id: 'scout-1', kind: 'scout', row: 0, col: 0, objective: { row: 0, col: 4 }, progress: 0 })];

    const events = updateSimulation(state, 1 / heroDefinitions.scout.moveRate);

    expect(state.heroes[0]).toMatchObject({ row: 1, col: 0 });
    expect(events).toContainEqual({ type: 'hero-moved', heroId: 'scout-1', to: { row: 1, col: 0 } });
    expect(state.traps[0][1]).toEqual({ kind: 'spike-trap', usesRemaining: 1 });
  });

  it('lets scouts cross fired traps because they are no longer danger terrain', () => {
    const state = createInitialGameState();
    state.traps[0][1] = { kind: 'spike-trap', usesRemaining: 0 };
    state.traps[0][4] = { kind: 'spike-trap', usesRemaining: 1 };
    state.heroes = [fighter({ id: 'scout-1', kind: 'scout', row: 0, col: 0, objective: { row: 0, col: 4 }, progress: 0 })];

    const events = updateSimulation(state, 1 / heroDefinitions.scout.moveRate);

    expect(state.heroes[0]).toMatchObject({ row: 0, col: 1 });
    expect(events).toContainEqual({ type: 'hero-moved', heroId: 'scout-1', to: { row: 0, col: 1 } });
  });

  it('keeps fighter pathing as normal shortest-path movement through armed traps', () => {
    const state = createInitialGameState();
    state.traps[0][1] = { kind: 'spike-trap', usesRemaining: 1 };
    state.heroes = [fighter({ row: 0, col: 0, objective: { row: 0, col: 4 }, hp: 20, progress: 0 })];

    const events = updateSimulation(state, 1 / heroDefinitions.fighter.moveRate);

    expect(state.heroes[0]).toMatchObject({ row: 0, col: 1 });
    expect(events).toContainEqual({ type: 'trap-triggered', heroId: 'hero-1', trap: 'spike-trap', at: { row: 0, col: 1 }, damage: 2 });
  });

  it('keeps thief pathing as normal shortest-path movement through armed traps', () => {
    const state = createInitialGameState();
    state.traps[0][1] = { kind: 'spike-trap', usesRemaining: 1 };
    state.heroes = [fighter({ id: 'thief-1', kind: 'thief', row: 0, col: 0, objective: { row: 0, col: 4 }, hp: 20, progress: 0 })];

    const events = updateSimulation(state, 1 / heroDefinitions.thief.moveRate);

    expect(state.heroes[0]).toMatchObject({ row: 0, col: 1 });
    expect(events).toContainEqual({ type: 'trap-triggered', heroId: 'thief-1', trap: 'spike-trap', at: { row: 0, col: 1 }, damage: 2 });
  });

  it('removes an escaping scout at the entry and raises rumor', () => {
    const state = createInitialGameState();
    state.phase = 'wave-active';
    state.heroesScheduled = 1;
    state.heroesSpawnedThisWave = 1;
    state.heroes = [fighter({ id: 'scout-1', kind: 'scout', row: HERO_ENTRY.row, col: HERO_ENTRY.col, objective: HERO_ENTRY, escaping: true })];

    const events = updateSimulation(state, 0);

    expect(state.heroes).toEqual([]);
    expect(state.resources.rumor).toBe(balance.initialResources.rumor + 1);
    expect(events).toContainEqual({ type: 'hero-escaped', heroId: 'scout-1', heroKind: 'scout', stolenLoot: 0, rumorDelta: 1 });
  });

  it('turns a thief around even when the Treasury has no loot left to steal', () => {
    const state = createInitialGameState();
    state.rooms[0][2] = 'treasury';
    state.resources.loot = 0;
    state.heroes = [fighter({ id: 'thief-1', kind: 'thief', row: 0, col: 2, objective: { row: 0, col: 2 } })];

    updateSimulation(state, 0);
    const events = updateSimulation(state, 1 / heroDefinitions.thief.moveRate);

    expect(state.heroes[0]).toMatchObject({ kind: 'thief', row: 0, col: 1, stolenLoot: 0, objective: HERO_ENTRY, escaping: true });
    expect(events).toContainEqual({ type: 'hero-moved', heroId: 'thief-1', to: { row: 0, col: 1 } });
  });

  it('removes an escaping thief at the entry and raises rumor', () => {
    const state = createInitialGameState();
    state.phase = 'wave-active';
    state.heroesScheduled = 1;
    state.heroesSpawnedThisWave = 1;
    state.heroes = [fighter({ id: 'thief-1', kind: 'thief', row: HERO_ENTRY.row, col: HERO_ENTRY.col, objective: HERO_ENTRY, stolenLoot: 3, escaping: true })];

    const events = updateSimulation(state, 0);

    expect(state.heroes).toEqual([]);
    expect(state.resources.rumor).toBe(balance.initialResources.rumor + 1);
    expect(events).toContainEqual({ type: 'hero-escaped', heroId: 'thief-1', heroKind: 'thief', stolenLoot: 3, rumorDelta: 1 });
  });

  it('removes an empty-handed escaping thief at the entry and still raises rumor', () => {
    const state = createInitialGameState();
    state.phase = 'wave-active';
    state.heroesScheduled = 1;
    state.heroesSpawnedThisWave = 1;
    state.heroes = [fighter({ id: 'thief-1', kind: 'thief', row: HERO_ENTRY.row, col: HERO_ENTRY.col, objective: HERO_ENTRY, stolenLoot: 0, escaping: true })];

    const events = updateSimulation(state, 0);

    expect(state.heroes).toEqual([]);
    expect(state.resources.rumor).toBe(balance.initialResources.rumor + 1);
    expect(events).toContainEqual({ type: 'hero-escaped', heroId: 'thief-1', heroKind: 'thief', stolenLoot: 0, rumorDelta: 1 });
  });

  it('damages the Turnip Box and switches to game-over when heart HP reaches zero', () => {
    const state = createInitialGameState();
    state.heartHp = heroDefinitions.fighter.attackDamage;
    state.phase = 'wave-active';
    state.heroes = [fighter({ row: HEART.row, col: HEART.col, progress: heroDefinitions.fighter.attackInterval })];

    const events = updateSimulation(state, 0);

    expect(state.heartHp).toBe(0);
    expect(state.phase).toBe('game-over');
    expect(events).toContainEqual({ type: 'heart-damaged', amount: heroDefinitions.fighter.attackDamage });
    expect(events).toContainEqual({ type: 'game-over' });
  });

  it('emits and rewards wave completion exactly once when scheduled heroes are gone', () => {
    const state = createInitialGameState();
    state.phase = 'wave-active';
    state.wave = 1;
    state.heroesScheduled = 1;
    state.heroesSpawnedThisWave = 1;
    state.heroes = [];

    const firstEvents = updateSimulation(state, 0);
    const secondEvents = updateSimulation(state, 0);

    expect(state.phase).toBe('wave-complete');
    expect(state.resources.loot).toBe(balance.initialResources.loot + 1);
    expect(state.stats.wavesSurvived).toBe(1);
    expect(firstEvents).toContainEqual({ type: 'wave-complete', wave: 1 });
    expect(secondEvents).not.toContainEqual({ type: 'wave-complete', wave: 1 });
  });

  it('keeps wave 5 as a survived prologue step instead of ending the run', () => {
    const state = createInitialGameState();
    state.phase = 'wave-active';
    state.wave = 5;
    state.heroesScheduled = 0;
    state.heroesSpawnedThisWave = 0;

    const events = updateSimulation(state, 0);

    expect(state.phase).toBe('wave-complete');
    expect(state.stats.wavesSurvived).toBe(5);
    expect(events).toContainEqual({ type: 'wave-complete', wave: 5 });
    expect(events).not.toContainEqual({ type: 'run-won', wave: 5 });
  });

  it('switches to run-won after the seventh tutorial wave resolves', () => {
    const state = createInitialGameState();
    state.phase = 'wave-active';
    state.wave = 7;
    state.heroesScheduled = 0;
    state.heroesSpawnedThisWave = 0;

    const firstEvents = updateSimulation(state, 0);
    const secondEvents = updateSimulation(state, 0);

    expect(state.phase).toBe('run-won');
    expect(state.stats.wavesSurvived).toBe(7);
    expect(firstEvents).toContainEqual({ type: 'wave-complete', wave: 7 });
    expect(firstEvents).toContainEqual({ type: 'run-won', wave: 7 });
    expect(firstEvents).toContainEqual({ type: 'message', text: 'Seven lessons survived. The turnip box is safe, which is apparently how overlords are made. Press C or RESET.' });
    expect(secondEvents).toEqual([]);
  });

  it('uses an explicit mission win wave for longer challenge runtimes instead of hardcoding seven waves', () => {
    const state = createInitialGameState();
    state.phase = 'wave-active';
    state.wave = 7;
    state.heroesScheduled = 0;
    state.heroesSpawnedThisWave = 0;

    const waveSevenEvents = updateSimulation(state, 0, {
      winWave: 20,
      winMessage: 'Twenty held. Jan remains legally confused. Press C or RESET.',
    });

    expect(state.phase).toBe('wave-complete');
    expect(waveSevenEvents).toContainEqual({ type: 'wave-complete', wave: 7 });
    expect(waveSevenEvents).not.toContainEqual({ type: 'run-won', wave: 7 });

    state.phase = 'wave-active';
    state.wave = 20;
    const waveTwentyEvents = updateSimulation(state, 0, {
      winWave: 20,
      winMessage: 'Twenty held. Jan remains legally confused. Press C or RESET.',
    });

    expect(state.phase).toBe('run-won');
    expect(waveTwentyEvents).toContainEqual({ type: 'run-won', wave: 20 });
    expect(waveTwentyEvents).toContainEqual({ type: 'message', text: 'Twenty held. Jan remains legally confused. Press C or RESET.' });
  });

  it('attracts rats once when a wave completes and the dungeon has enough attraction', () => {
    const state = createInitialGameState();
    state.phase = 'wave-active';
    state.wave = 2;
    state.heroesScheduled = 1;
    state.heroesSpawnedThisWave = 1;
    state.heroes = [];
    state.rooms[0][1] = 'lair';
    state.rooms[0][2] = 'lair';
    state.rooms[0][3] = 'treasury';
    state.guardZones[0][2] = { row: 0, col: 2, radius: 3, capacity: 1 };

    const events = updateSimulation(state, 0);

    expect(state.phase).toBe('wave-complete');
    expect(state.creatures).toHaveLength(2);
    expect(events).toContainEqual({ type: 'creature-attracted', creatureId: 'attracted-goblin-2-1', creature: 'goblin', at: { row: 0, col: 1 } });
    expect(events).toContainEqual({ type: 'creature-attracted', creatureId: 'attracted-rat-2-2', creature: 'rat', at: { row: 0, col: 2 } });
    expect(state.creatures[0]).toMatchObject({ id: 'attracted-goblin-2-1', kind: 'goblin', row: 0, col: 1 });
    expect(state.creatures[1]).toMatchObject({ id: 'attracted-rat-2-2', kind: 'rat', row: 0, col: 2 });

    const secondEvents = updateSimulation(state, 0);
    expect(secondEvents.some(event => event.type === 'creature-attracted')).toBe(false);
  });
});
