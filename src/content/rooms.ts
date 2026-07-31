import type { ContentRegistry, RoomDefinition } from './schema';

export const roomDefinitions = {
  treasury: {
    id: 'treasury',
    label: 'Treasury',
    materialCost: 4,
    effects: { waveRumor: 1 },
    presentation: { color: 0xd9a441, strokeColor: 0xffe0a3, assetKey: 'oga-treasury' },
  },
  lair: {
    id: 'lair',
    label: 'Lair',
    materialCost: 3,
    effects: { ratCapacity: 1 },
    presentation: { color: 0x6bb36b, strokeColor: 0xb5f0a4, assetKey: 'oga-lair' },
  },
} as const satisfies ContentRegistry<RoomDefinition>;

export type RoomContentId = keyof typeof roomDefinitions;
