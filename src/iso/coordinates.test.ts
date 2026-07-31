import { describe, expect, it } from 'vitest';
import { screenToTile, tileDepth, tileToScreen, type IsoConfig } from './coordinates';

const config: IsoConfig = { tileWidth: 58, tileHeight: 30, originX: 200, originY: 88 };

describe('isometric coordinates', () => {
  it('projects grid tiles to the current 2:1 isometric screen coordinates', () => {
    expect(tileToScreen({ row: 0, col: 0 }, config)).toEqual({ x: 200, y: 88 });
    expect(tileToScreen({ row: 1, col: 0 }, config)).toEqual({ x: 171, y: 103 });
    expect(tileToScreen({ row: 0, col: 1 }, config)).toEqual({ x: 229, y: 103 });
    expect(tileToScreen({ row: 10, col: 10 }, config)).toEqual({ x: 200, y: 388 });
  });

  it('round-trips entry, heart, and edge-ish tiles through screen picking', () => {
    for (const tile of [{ row: 0, col: 0 }, { row: 10, col: 10 }, { row: 19, col: 2 }, { row: 4, col: 17 }]) {
      const screen = tileToScreen(tile, config);
      expect(screenToTile(screen, config)).toEqual(tile);
    }
  });

  it('keeps render depth based on grid diagonals', () => {
    expect(tileDepth({ row: 0, col: 0 })).toBe(0);
    expect(tileDepth({ row: 3, col: 7 })).toBe(10);
  });
});
