import { describe, expect, it } from 'vitest';
import { resolvePublicAssetPath } from './assetPaths';

describe('public asset paths', () => {
  it('resolves prototype assets under the Vite base path for subpath deploys', () => {
    expect(resolvePublicAssetPath('assets/oga/iso-parts/rocks01.png', '/overlord/'))
      .toBe('/overlord/assets/oga/iso-parts/rocks01.png');
  });

  it('keeps root deployments root-relative without duplicating slashes', () => {
    expect(resolvePublicAssetPath('/assets/oga/cave-extras/hole01.png', '/'))
      .toBe('/assets/oga/cave-extras/hole01.png');
  });
});
