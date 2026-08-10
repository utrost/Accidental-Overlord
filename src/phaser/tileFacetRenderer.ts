import type { TileContentId } from '../content/tiles';

export type TileFacetSide = 'left' | 'right' | 'top';

export type TileFacet = {
  side: TileFacetSide;
  color: number;
  alpha: number;
};

export type TileFacetPlan = {
  base: TileContentId;
  facets: TileFacet[];
  pathOverlaySafe: boolean;
};

const normalFacets: Record<TileContentId, TileFacet[]> = {
  rock: [
    { side: 'left', color: 0x1c1925, alpha: 0.5 },
    { side: 'right', color: 0x332d3b, alpha: 0.42 },
    { side: 'top', color: 0x41394a, alpha: 0.18 },
  ],
  dug: [
    { side: 'left', color: 0x3f2e25, alpha: 0.34 },
    { side: 'right', color: 0x6a4d37, alpha: 0.3 },
    { side: 'top', color: 0x8a694d, alpha: 0.16 },
  ],
  heart: [
    { side: 'left', color: 0x5c3427, alpha: 0.28 },
    { side: 'right', color: 0xb53d4a, alpha: 0.2 },
    { side: 'top', color: 0xffd08a, alpha: 0.18 },
  ],
};

export function createTileFacetPlan(base: TileContentId, isPreviewPath: boolean): TileFacetPlan {
  if (isPreviewPath) {
    return {
      base,
      facets: normalFacets[base]
        .filter(facet => facet.side !== 'top')
        .map(facet => ({ ...facet, alpha: Math.min(facet.alpha, 0.22) })),
      pathOverlaySafe: true,
    };
  }

  return { base, facets: normalFacets[base], pathOverlaySafe: true };
}
