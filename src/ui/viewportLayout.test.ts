import { describe, expect, it } from 'vitest';
import { createViewportLayout } from './viewportLayout';

describe('viewport layout', () => {
  it.each([[320, 568], [390, 844], [844, 390], [1440, 900]])('keeps a usable world and reachable controls at %sx%s', (width, height) => {
    const layout = createViewportLayout(width, height);
    expect(layout.map.width).toBeGreaterThan(250);
    expect(layout.map.height).toBeGreaterThan(200);
    expect(layout.map.x + layout.map.width).toBeLessThanOrEqual(width);
    expect(layout.map.y + layout.map.height).toBeLessThanOrEqual(height - 60);
    expect(layout.hudWidth).toBeLessThanOrEqual(width - 20);
  });
  it('reserves the wrapped desktop legend below the map', () => {
    const layout = createViewportLayout(700, 720);
    expect(layout.compact).toBe(false);
    expect(layout.map.y + layout.map.height).toBe(630);
  });
});
