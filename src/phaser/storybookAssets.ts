import type { EntitySilhouette } from './entityPresentation';
import manifest from './storybookAssets.json';

/** Game exports only. Unmodified generated originals live in docs/art-sources/originals. */
export const storybookAssets = manifest;

const characterAssets: Record<EntitySilhouette, keyof typeof storybookAssets> = {
  'shield-kite': 'fighter',
  'shield-wall':'shieldbearer',
  'hooded-diamond': 'thief',
  'scout-triangle': 'scout',
  'inspector-square': 'inspector',
  'low-slung-rat': 'rat',
  'pointed-goblin': 'goblin',
  'round-fungus': 'fungus',
  'long-neck-goose':'goose',
  'robed-priest':'priest',
};

export function storybookAssetFor(silhouette: EntitySilhouette) {
  const id=characterAssets[silhouette]; return id ? storybookAssets[id] : undefined;
}
