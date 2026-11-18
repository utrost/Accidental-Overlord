import type { Tile } from '../gameLogic';
import { clampCameraZoom } from '../gameLogic';
import { tileToScreen } from '../iso/coordinates';

/** Frame playable terrain and tall props, not the surrounding unexcavated grid. */
export function createDungeonFraming(tiles: Tile[][], viewport: { width: number; height: number }, preferredZoom: number) {
  const points = tiles.flat().filter(tile => tile.kind !== 'rock')
    .map(tile => tileToScreen(tile, { tileWidth: 58, tileHeight: 30, originX: 0, originY: 88 }));
  const bounds = {
    left: Math.min(...points.map(p => p.x)) - 30,
    right: Math.max(...points.map(p => p.x)) + 44,
    top: Math.min(...points.map(p => p.y)) - 54,
    bottom: Math.max(...points.map(p => p.y)) + 16,
  };
  return {
    bounds,
    center: { x: (bounds.left + bounds.right) / 2, y: (bounds.top + bounds.bottom) / 2 },
    zoom: clampCameraZoom(Math.min(preferredZoom,
      (viewport.width - 24) / (bounds.right - bounds.left),
      (viewport.height - 24) / (bounds.bottom - bounds.top))),
  };
}
