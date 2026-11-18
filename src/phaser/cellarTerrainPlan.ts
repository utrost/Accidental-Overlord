import type { Tile } from '../gameLogic';

export type CellarTerrainCell = { tile: Tile; northWall: boolean; westWall: boolean; variation: number };

/** Show excavated terrain and its diggable frontier, rather than a square rock carpet. */
export function createCellarTerrainPlan(tiles: Tile[][]): CellarTerrainCell[] {
  const floor = tiles.flat().filter(tile => tile.kind !== 'rock');
  return tiles.flat().filter(tile => tile.kind !== 'rock' || floor.some(point =>
    Math.abs(point.row - tile.row) + Math.abs(point.col - tile.col) <= 1))
    .sort((a, b) => a.row + a.col - b.row - b.col || a.row - b.row)
    .map(tile => ({
      tile,
      northWall: tile.kind !== 'rock' && tiles[tile.row - 1]?.[tile.col]?.kind === 'rock',
      westWall: tile.kind !== 'rock' && tiles[tile.row]?.[tile.col - 1]?.kind === 'rock',
      variation: (tile.row * 31 + tile.col * 17 + tile.row * tile.col * 3) >>> 0,
    }));
}
