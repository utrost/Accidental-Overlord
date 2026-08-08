import type { GridPoint } from '../gameLogic';
import type { GameState } from './state';

export function getRatEngagementLimitAt(state: GameState, point: GridPoint): number {
  const tile = state.tiles[point.row]?.[point.col];
  if (!tile || tile.kind === 'rock') return 0;
  return countPassableOrthogonalNeighbors(state, point) <= 2 ? 1 : 2;
}

export function countPassableOrthogonalNeighbors(state: GameState, point: GridPoint): number {
  return [
    { row: point.row - 1, col: point.col },
    { row: point.row + 1, col: point.col },
    { row: point.row, col: point.col - 1 },
    { row: point.row, col: point.col + 1 },
  ].filter(neighbor => state.tiles[neighbor.row]?.[neighbor.col]?.kind !== undefined
    && state.tiles[neighbor.row][neighbor.col].kind !== 'rock').length;
}
