export type TileKind = 'rock' | 'dug' | 'heart';
export type Tile = { row: number; col: number; kind: TileKind };
export type GridPoint = { row: number; col: number };
export type Resources = { loot: number; materials: number; rumor: number };

export const ROWS = 20;
export const COLS = 20;
export const HEART: GridPoint = { row: 10, col: 10 };
export const HERO_ENTRY: GridPoint = { row: 0, col: 0 };

export const resourceLabels = {
  loot: 'Loot',
  materials: 'Materials',
  rumor: 'Rumor',
  turnipBox: 'Turnip Box',
} as const;

const starterRoute: GridPoint[] = [
  ...Array.from({ length: HEART.col + 1 }, (_, col) => ({ row: 0, col })),
  ...Array.from({ length: HEART.row }, (_, index) => ({ row: index + 1, col: HEART.col })),
  { row: HEART.row, col: HEART.col - 1 },
  { row: HEART.row, col: HEART.col - 2 },
  { row: HEART.row - 1, col: HEART.col },
  { row: HEART.row + 1, col: HEART.col },
];

export function createInitialResources(): Resources {
  return { loot: 18, materials: 0, rumor: 0 };
}

export function createInitialTiles(): Tile[][] {
  const tiles: Tile[][] = [];
  for (let row = 0; row < ROWS; row += 1) {
    const line: Tile[] = [];
    for (let col = 0; col < COLS; col += 1) line.push({ row, col, kind: 'rock' });
    tiles.push(line);
  }

  for (const point of starterRoute) {
    if (inBounds(point.row, point.col)) tiles[point.row][point.col].kind = 'dug';
  }
  tiles[HEART.row][HEART.col].kind = 'heart';
  return tiles;
}

export function digTile(tiles: Tile[][], resources: Resources, row: number, col: number, free = false): boolean {
  if (!inBounds(row, col)) return false;
  const tile = tiles[row][col];
  if (tile.kind !== 'rock') return false;
  if (!free && resources.loot <= 0) return false;

  tile.kind = 'dug';
  if (!free) {
    resources.loot -= 1;
    resources.materials += 2;
    resources.rumor += 1;
  }
  return true;
}

export function findPath(tiles: Tile[][], startRow: number, startCol: number, goalRow: number, goalCol: number): GridPoint[] {
  const start = `${startRow},${startCol}`;
  const goal = `${goalRow},${goalCol}`;
  const queue = [start];
  const cameFrom = new Map<string, string | null>([[start, null]]);

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current === goal) break;
    const [row, col] = current.split(',').map(Number);
    for (const [nr, nc] of [[row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]]) {
      const key = `${nr},${nc}`;
      if (!inBounds(nr, nc) || cameFrom.has(key) || tiles[nr][nc].kind === 'rock') continue;
      cameFrom.set(key, current);
      queue.push(key);
    }
  }

  if (!cameFrom.has(goal)) return [];
  const path: GridPoint[] = [];
  let current: string | null = goal;
  while (current) {
    const [row, col] = current.split(',').map(Number);
    path.push({ row, col });
    current = cameFrom.get(current) ?? null;
  }
  return path.reverse();
}

export function inBounds(row: number, col: number): boolean {
  return row >= 0 && row < ROWS && col >= 0 && col < COLS;
}
