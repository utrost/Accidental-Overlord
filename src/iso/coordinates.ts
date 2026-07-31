import type { GridPoint } from '../gameLogic';

export type ScreenPoint = { x: number; y: number };
export type IsoConfig = {
  tileWidth: number;
  tileHeight: number;
  originX: number;
  originY: number;
};

export function tileToScreen(point: GridPoint, config: IsoConfig): ScreenPoint {
  return {
    x: config.originX + (point.col - point.row) * (config.tileWidth / 2),
    y: config.originY + (point.col + point.row) * (config.tileHeight / 2),
  };
}

export function screenToTile(point: ScreenPoint, config: IsoConfig): GridPoint {
  const dx = point.x - config.originX;
  const dy = point.y - config.originY;
  const col = Math.round((dy / (config.tileHeight / 2) + dx / (config.tileWidth / 2)) / 2);
  const row = Math.round((dy / (config.tileHeight / 2) - dx / (config.tileWidth / 2)) / 2);
  return { row, col };
}

export function tileDepth(point: GridPoint, offset = 0): number {
  return point.row + point.col + offset;
}
