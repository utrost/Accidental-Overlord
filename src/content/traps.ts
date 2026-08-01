import type { ContentRegistry, TrapDefinition } from './schema';

export const trapDefinitions = {
  'spike-trap': {
    id: 'spike-trap',
    label: 'Spike Trap',
    materialCost: 2,
    trigger: 'hero-enters-tile',
    damage: 2,
    usesPerWave: 1,
    resetCost: { materials: 1 },
    affects: ['hero'],
    presentation: { color: 0x3f3539, strokeColor: 0xe7d3a0 },
  },
} as const satisfies ContentRegistry<TrapDefinition>;

export type TrapContentId = keyof typeof trapDefinitions;
