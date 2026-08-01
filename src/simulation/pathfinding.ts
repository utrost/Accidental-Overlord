import type { GridPoint } from '../gameLogic';

export type FindGridPathOptions = {
  start: GridPoint;
  goal: GridPoint;
  rows: number;
  cols: number;
  isPassable: (point: GridPoint) => boolean;
  movementCost?: (point: GridPoint) => number;
};

export function findGridPath(options: FindGridPathOptions): GridPoint[] {
  const { start, goal, rows, cols, isPassable, movementCost = () => 1 } = options;
  if (!inBounds(start, rows, cols) || !inBounds(goal, rows, cols)) return [];
  if (!isPassable(start) || !isPassable(goal)) return [];

  const startKey = key(start);
  const goalKey = key(goal);
  const frontier: Array<{ point: GridPoint; cost: number }> = [{ point: start, cost: 0 }];
  const cameFrom = new Map<string, string | null>([[startKey, null]]);
  const costSoFar = new Map<string, number>([[startKey, 0]]);

  while (frontier.length > 0) {
    frontier.sort((a, b) => a.cost - b.cost || a.point.row - b.point.row || a.point.col - b.point.col);
    const current = frontier.shift()!.point;
    const currentKey = key(current);
    if (currentKey === goalKey) break;

    for (const next of neighbors(current)) {
      if (!inBounds(next, rows, cols) || !isPassable(next)) continue;
      const nextCost = (costSoFar.get(currentKey) ?? 0) + Math.max(0, movementCost(next));
      const nextKey = key(next);
      if (!costSoFar.has(nextKey) || nextCost < costSoFar.get(nextKey)!) {
        costSoFar.set(nextKey, nextCost);
        cameFrom.set(nextKey, currentKey);
        frontier.push({ point: next, cost: nextCost });
      }
    }
  }

  if (!cameFrom.has(goalKey)) return [];
  return reconstructPath(cameFrom, goalKey);
}

function neighbors(point: GridPoint): GridPoint[] {
  return [
    { row: point.row - 1, col: point.col },
    { row: point.row + 1, col: point.col },
    { row: point.row, col: point.col - 1 },
    { row: point.row, col: point.col + 1 },
  ];
}

function reconstructPath(cameFrom: Map<string, string | null>, goalKey: string): GridPoint[] {
  const path: GridPoint[] = [];
  let current: string | null = goalKey;
  while (current) {
    path.push(fromKey(current));
    current = cameFrom.get(current) ?? null;
  }
  return path.reverse();
}

function inBounds(point: GridPoint, rows: number, cols: number): boolean {
  return point.row >= 0 && point.row < rows && point.col >= 0 && point.col < cols;
}

function key(point: GridPoint): string {
  return `${point.row},${point.col}`;
}

function fromKey(value: string): GridPoint {
  const [row, col] = value.split(',').map(Number);
  return { row, col };
}
