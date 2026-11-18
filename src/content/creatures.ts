import type { ContentRegistry, CreatureDefinition } from './schema';

export const creatureDefinitions = {
  rat: {
    id: 'rat',
    label: 'Rat',
    hp: 8,
    cost: { loot: 2 },
    damage: 3,
    moveCooldown: 0.45,
    attackCooldown: 0.7,
    role: 'swarm-defender',
    abilities: ['swarm-bite'],
    abilityTuning: {
      swarmBite: { damageBonus: 1, label: 'SWARM' },
    },
    presentation: { color: 0xa98ac4, strokeColor: 0xd7bce9 },
  },
  goblin: {
    id: 'goblin',
    label: 'Goblin Stabber',
    hp: 4,
    cost: { loot: 4 },
    damage: 3,
    moveCooldown: 0.35,
    attackCooldown: 0.8,
    role: 'guard-skirmisher',
    abilities: ['guard-ambush'],
    abilityTuning: {
      guardAmbush: { damageBonus: 2, label: 'AMBUSH' },
    },
    presentation: { color: 0x8fae63, strokeColor: 0xc2d796 },
  },
} as const satisfies ContentRegistry<CreatureDefinition>;

export type CreatureContentId = keyof typeof creatureDefinitions;
