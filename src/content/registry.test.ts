import { describe, expect, it } from 'vitest';
import { heroDefinitions } from './heroes';
import { creatureDefinitions } from './creatures';
import { roomDefinitions } from './rooms';
import { tileDefinitions } from './tiles';
import { trapDefinitions } from './traps';
import { assertJsonCompatibleContent, contentIds } from './schema';

describe('content registries', () => {
  it('keeps all content definitions JSON-compatible', () => {
    expect(() => assertJsonCompatibleContent({
      heroes: heroDefinitions,
      creatures: creatureDefinitions,
      rooms: roomDefinitions,
      tiles: tileDefinitions,
      traps: trapDefinitions,
    })).not.toThrow();
  });

  it('defines the current hero, creature, room, tile, and trap ids in standard registries', () => {
    expect(contentIds(heroDefinitions)).toEqual(['fighter', 'inspector', 'priest', 'scout', 'shieldbearer', 'thief']);
    expect(contentIds(creatureDefinitions)).toEqual(['fungus', 'goblin', 'goose', 'rat']);
    expect(contentIds(roomDefinitions)).toEqual(['lair', 'treasury']);
    expect(contentIds(tileDefinitions)).toEqual(['dug', 'heart', 'rock']);
    expect(contentIds(trapDefinitions)).toEqual(['spike-trap']);
  });

  it('captures current fighter, thief, and scout tuning as content data', () => {
    expect(heroDefinitions.fighter).toMatchObject({
      id: 'fighter', label: 'Fighter', hp: 6, hpPerWave: 1, moveRate: 1.65,
      attackDamage: 1, attackInterval: 0.8, objective: 'turnip-box', abilities: ['melee-attack'],
    });
    expect(heroDefinitions.thief).toMatchObject({
      id: 'thief', label: 'Thief', hp: 4, hpPerWave: 1, moveRate: 1.65,
      attackDamage: 1, attackInterval: 0.8, objective: 'treasury', abilities: ['melee-attack', 'steal-loot', 'escape'],
      stealLoot: 3, escapeRumor: 1,
    });
    expect(heroDefinitions.scout).toMatchObject({
      id: 'scout', label: 'Scout', hp: 4, hpPerWave: 1, moveRate: 1.8,
      attackDamage: 1, attackInterval: 0.8, objective: 'trap', abilities: ['melee-attack', 'disarm-trap', 'escape'],
      escapeRumor: 1,
    });
    expect(heroDefinitions.inspector).toMatchObject({
      id: 'inspector', label: 'Inspector', hp: 5, hpPerWave: 1, moveRate: 1.45,
      attackDamage: 1, attackInterval: 0.9, objective: 'evidence', abilities: ['melee-attack', 'inspect-evidence', 'escape'],
      escapeRumor: 2,
    });
  });

  it('captures current creature and room tuning as content data', () => {
    expect(creatureDefinitions.rat).toMatchObject({
      id: 'rat', label: 'Rat', hp: 8, damage: 3, moveCooldown: 0.45, attackCooldown: 0.7,
      cost: { loot: 2 }, role: 'swarm-defender', abilities: ['swarm-bite'],
      abilityTuning: { swarmBite: { damageBonus: 1, label: 'SWARM' } },
    });
    expect(creatureDefinitions.goblin).toMatchObject({
      id: 'goblin', label: 'Goblin Stabber', hp: 4, damage: 3, moveCooldown: 0.35, attackCooldown: 0.8,
      cost: { loot: 4 }, role: 'guard-skirmisher', abilities: ['guard-ambush'],
      abilityTuning: { guardAmbush: { damageBonus: 2, label: 'AMBUSH' } },
    });
    expect(roomDefinitions.treasury).toMatchObject({ id: 'treasury', label: 'Treasury', materialCost: 4, effects: { waveRumor: 1 } });
    expect(roomDefinitions.lair).toMatchObject({ id: 'lair', label: 'Lair', materialCost: 3, effects: { ratCapacity: 1 } });
    expect(trapDefinitions['spike-trap']).toMatchObject({
      id: 'spike-trap', label: 'Spike Trap', materialCost: 2,
      trigger: 'hero-enters-tile', damage: 2, usesPerWave: 1,
      resetCost: { materials: 1 },
    });
  });
});
