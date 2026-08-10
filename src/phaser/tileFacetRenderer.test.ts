import { describe, expect, it } from 'vitest';
import { createTileFacetPlan } from './tileFacetRenderer';

describe('low-poly tile facet render plan', () => {
  it('adds readable faceted planes for the first tile-art family', () => {
    expect(createTileFacetPlan('rock', false)).toEqual({
      base: 'rock',
      facets: [
        { side: 'left', color: 0x1c1925, alpha: 0.5 },
        { side: 'right', color: 0x332d3b, alpha: 0.42 },
        { side: 'top', color: 0x41394a, alpha: 0.18 },
      ],
      pathOverlaySafe: true,
    });
    expect(createTileFacetPlan('dug', false).facets.map(facet => facet.side)).toEqual(['left', 'right', 'top']);
    expect(createTileFacetPlan('heart', false).facets.some(facet => facet.color === 0xb53d4a)).toBe(true);
  });

  it('backs off when path preview dots need priority', () => {
    const plan = createTileFacetPlan('dug', true);

    expect(plan.facets).toHaveLength(2);
    expect(plan.facets.every(facet => facet.alpha <= 0.22)).toBe(true);
  });
});
