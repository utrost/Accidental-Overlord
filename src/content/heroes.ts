import type { ContentRegistry, HeroDefinition } from './schema';

export const heroDefinitions = {
  fighter: {
    id: 'fighter',
    label: 'Fighter',
    hp: 6,
    hpPerWave: 1,
    moveRate: 1.65,
    attackDamage: 1,
    attackInterval: 0.8,
    objective: 'turnip-box',
    abilities: ['melee-attack'],
    escapeRumor: 1,
    moraleFleeHp: 2,
    presentation: { color: 0x6db7ff, strokeColor: 0xd7f0ff },
  },
  thief: {
    id: 'thief',
    label: 'Thief',
    hp: 4,
    hpPerWave: 1,
    moveRate: 1.65,
    attackDamage: 1,
    attackInterval: 0.8,
    objective: 'treasury',
    abilities: ['melee-attack', 'steal-loot', 'escape'],
    stealLoot: 3,
    escapeRumor: 1,
    presentation: { color: 0xffd166, strokeColor: 0xfff0b3 },
  },
  scout: {
    id: 'scout',
    label: 'Scout',
    hp: 4,
    hpPerWave: 1,
    moveRate: 1.8,
    attackDamage: 1,
    attackInterval: 0.8,
    objective: 'trap',
    abilities: ['melee-attack', 'disarm-trap', 'escape'],
    escapeRumor: 1,
    presentation: { color: 0xc77dff, strokeColor: 0xf0d5ff },
  },
} as const satisfies ContentRegistry<HeroDefinition>;

export type HeroContentId = keyof typeof heroDefinitions;
