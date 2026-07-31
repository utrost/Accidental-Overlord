import type { ContentRegistry, TileDefinition } from './schema';

export const tileDefinitions = {
  dug: {
    id: 'dug',
    label: 'Dug earth',
    passable: true,
    diggable: false,
    presentation: { color: 0x51402f, strokeColor: 0x7c6447, assetKey: 'oga-dug-hole' },
  },
  heart: {
    id: 'heart',
    label: 'Turnip Box',
    passable: true,
    diggable: false,
    objective: 'turnip-box',
    presentation: { color: 0x7b4a35, strokeColor: 0xffd08a, assetKey: 'oga-turnip-box' },
  },
  rock: {
    id: 'rock',
    label: 'Rock',
    passable: false,
    diggable: true,
    presentation: { color: 0x24212f, strokeColor: 0x393443, assetKey: 'oga-rocks' },
  },
} as const satisfies ContentRegistry<TileDefinition>;

export type TileContentId = keyof typeof tileDefinitions;
