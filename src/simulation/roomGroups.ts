import { COLS, ROWS, inBounds, type GridPoint, type RoomGrid, type RoomKind } from '../gameLogic';

export type ConnectedRoomGroup = {
  room: RoomKind;
  size: number;
  tiles: GridPoint[];
};

export function getConnectedRoomGroup(rooms: RoomGrid, point: GridPoint): ConnectedRoomGroup | null {
  if (!inBounds(point.row, point.col)) return null;
  const room = rooms[point.row]?.[point.col];
  if (!room) return null;

  const visited = new Set<string>();
  const pending = [point];
  const tiles: GridPoint[] = [];

  while (pending.length > 0) {
    const current = pending.pop()!;
    const key = `${current.row},${current.col}`;
    if (visited.has(key)) continue;
    visited.add(key);
    if (!inBounds(current.row, current.col)) continue;
    if (rooms[current.row][current.col] !== room) continue;

    tiles.push({ row: current.row, col: current.col });
    pending.push(
      { row: current.row, col: current.col + 1 },
      { row: current.row + 1, col: current.col },
      { row: current.row, col: current.col - 1 },
      { row: current.row - 1, col: current.col },
    );
  }

  tiles.sort((a, b) => a.row - b.row || a.col - b.col);
  return { room, size: tiles.length, tiles };
}

export function countConnectedRoomGroups(rooms: RoomGrid, room: RoomKind, minimumSize = 1): number {
  const visited = new Set<string>();
  let count = 0;

  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const key = `${row},${col}`;
      if (visited.has(key) || rooms[row]?.[col] !== room) continue;
      const group = floodRoomGroup(rooms, room, { row, col }, visited);
      if (group.size >= minimumSize) count += 1;
    }
  }

  return count;
}

export function getProspectiveRoomGroupSize(rooms: RoomGrid, point: GridPoint, room: RoomKind): number {
  if (!inBounds(point.row, point.col)) return 0;
  if (rooms[point.row]?.[point.col] !== null) return 0;

  const groupKeys = new Set<string>();
  let size = 1;
  for (const neighbor of orthogonalNeighbors(point)) {
    const group = getConnectedRoomGroup(rooms, neighbor);
    if (!group || group.room !== room) continue;
    const key = group.tiles.map(tile => `${tile.row},${tile.col}`).join('|');
    if (groupKeys.has(key)) continue;
    groupKeys.add(key);
    size += group.size;
  }
  return size;
}

function orthogonalNeighbors(point: GridPoint): GridPoint[] {
  return [
    { row: point.row - 1, col: point.col },
    { row: point.row + 1, col: point.col },
    { row: point.row, col: point.col - 1 },
    { row: point.row, col: point.col + 1 },
  ];
}

function floodRoomGroup(rooms: RoomGrid, room: RoomKind, start: GridPoint, visited: Set<string>): ConnectedRoomGroup {
  const pending = [start];
  const tiles: GridPoint[] = [];

  while (pending.length > 0) {
    const current = pending.pop()!;
    const key = `${current.row},${current.col}`;
    if (visited.has(key)) continue;
    visited.add(key);
    if (!inBounds(current.row, current.col)) continue;
    if (rooms[current.row][current.col] !== room) continue;
    tiles.push({ row: current.row, col: current.col });
    pending.push(
      { row: current.row + 1, col: current.col },
      { row: current.row - 1, col: current.col },
      { row: current.row, col: current.col + 1 },
      { row: current.row, col: current.col - 1 },
    );
  }

  tiles.sort((a, b) => a.row - b.row || a.col - b.col);
  return { room, size: tiles.length, tiles };
}
