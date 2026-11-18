import type Phaser from 'phaser';
import type { EntitySilhouette } from './entityPresentation';

/** Original generated cutouts. Full alpha/source images are preserved on disk. */
export const storybookAssets = {
  fighter: { key: 'storybook-fighter-v1', path: 'assets/storybook/fighter-v1.png', width: 72, height: 48, originX: .5, originY: .96 },
  rat: { key: 'storybook-rat-v1', path: 'assets/storybook/rat-v1.png', width: 43, height: 22.6, originX: .52, originY: .91 },
  thief: { key: 'storybook-thief-v1', path: 'assets/storybook/thief-v1.png', width: 96.0, height: 48, originX: .5, originY: .96 },
  crate: { key: 'storybook-turnip-crate-v1', path: 'assets/storybook/turnip-crate-v1.png', width: 84, height: 42, originX: .5, originY: .9 },
} as const;

export function storybookAssetFor(silhouette: EntitySilhouette) {
  if (silhouette === 'shield-kite') return storybookAssets.fighter;
  if (silhouette === 'hooded-diamond') return storybookAssets.thief;
  if (silhouette === 'low-slung-rat') return storybookAssets.rat;
  return null;
}

/** Build small, filtered presentation textures once; keep the original alpha sources intact. */
export function prepareStorybookTextures(textures: Phaser.Textures.TextureManager) {
  for (const asset of Object.values(storybookAssets)) {
    if (textures.exists(asset.key)) continue;
    const sourceKey = `${asset.key}-source`;
    if (!textures.exists(sourceKey)) continue;
    let source = textures.get(sourceKey).getSourceImage() as HTMLImageElement | HTMLCanvasElement;
    const targetWidth = Math.round(asset.width * 3), targetHeight = Math.round(asset.height * 3);
    // Large single-step reductions alias fur, grain, and alpha edges in Canvas.
    // Successive half-size render surfaces act as a small mip chain on both renderers.
    while (source.width > targetWidth || source.height > targetHeight) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(targetWidth, Math.floor(source.width / 2));
      canvas.height = Math.max(targetHeight, Math.floor(source.height / 2));
      const context = canvas.getContext('2d')!;
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      context.drawImage(source, 0, 0, canvas.width, canvas.height);
      source = canvas;
    }
    textures.addCanvas(asset.key, source as HTMLCanvasElement);
    textures.remove(sourceKey);
  }
}
