import type { GridPoint, RoomGrid, RoomKind } from '../gameLogic';

export type ConnectedRoomGroup = {
  room: RoomKind;
  size: number;
  tiles: GridPoint[];
};

export function getConnectedRoomGroup(rooms: RoomGrid, point: GridPoint): ConnectedRoomGroup | null {
  const room = rooms[point.row]?.[point.col];
  if (!room) return null;
  return floodRoomGroup(rooms, room, point, new Set<string>());
}

// Groups and their tiles are ordered by row, then column, regardless of the
// flood-fill traversal. Use grid contents rather than the authored map size.
export function getConnectedRoomGroups(rooms: RoomGrid, room?: RoomKind): ConnectedRoomGroup[] {
  const visited = new Set<string>();
  const groups: ConnectedRoomGroup[] = [];

  for (let row = 0; row < rooms.length; row += 1) {
    for (let col = 0; col < rooms[row].length; col += 1) {
      const kind = rooms[row][col];
      const key = `${row},${col}`;
      if (!kind || (room && kind !== room) || visited.has(key)) continue;
      groups.push(floodRoomGroup(rooms, kind, { row, col }, visited));
    }
  }

  return groups;
}

export function countConnectedRoomGroups(rooms: RoomGrid, room: RoomKind, minimumSize = 1): number {
  return getConnectedRoomGroups(rooms, room).filter(group => group.size >= minimumSize).length;
}

export function getRoomGroupBonus(size: number): number {
  return size >= 2 ? 1 : 0;
}

export function getConnectedRoomFootprintBonus(rooms: RoomGrid, room: RoomKind): number {
  return getConnectedRoomGroups(rooms, room).reduce((bonus, group) => bonus + getRoomGroupBonus(group.size), 0);
}

export function getProspectiveRoomGroupSize(rooms: RoomGrid, point: GridPoint, room: RoomKind): number {
  if (rooms[point.row]?.[point.col] !== null) return 0;

  return 1 + getConnectedRoomGroups(rooms, room)
    .filter(group => group.tiles.some(tile => Math.abs(tile.row - point.row) + Math.abs(tile.col - point.col) === 1))
    .reduce((size, group) => size + group.size, 0);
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
    if (rooms[current.row]?.[current.col] !== room) continue;
    const key = `${current.row},${current.col}`;
    if (visited.has(key)) continue;
    visited.add(key);
    tiles.push({ row: current.row, col: current.col });
    pending.push(...orthogonalNeighbors(current));
  }

  tiles.sort((a, b) => a.row - b.row || a.col - b.col);
  return { room, size: tiles.length, tiles };
}
