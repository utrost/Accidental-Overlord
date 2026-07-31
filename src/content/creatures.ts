import type { ContentRegistry, CreatureDefinition } from './schema';

export const creatureDefinitions = {
  rat: {
    id: 'rat',
    label: 'Rat',
    hp: 5,
    cost: { loot: 2 },
    damage: 2,
    moveCooldown: 0.45,
    attackCooldown: 0.7,
    role: 'swarm-defender',
    presentation: { color: 0xc76dff, strokeColor: 0xf3d4ff },
  },
} as const satisfies ContentRegistry<CreatureDefinition>;

export type CreatureContentId = keyof typeof creatureDefinitions;
