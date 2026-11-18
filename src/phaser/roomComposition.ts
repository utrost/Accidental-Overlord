import type { RoomGrid } from '../gameLogic';
import { getConnectedRoomGroups } from '../simulation/roomGroups';

/** Shared grouping, one focal storage/communal prop, smaller supporting furnishings. */
export function createRoomComposition(rooms: RoomGrid) {
  return getConnectedRoomGroups(rooms).flatMap(group => {
    const anchor = [...group.tiles].sort((a,b) => a.row+a.col-b.row-b.col || a.row-b.row || a.col-b.col)[0];
    return group.tiles.map(tile => ({ ...tile, room: group.room, groupSize: group.size,
      communal: tile === anchor && group.size > 1,
      feature: group.room === 'lair' ? 'bed' as const : tile === anchor ? 'storage' as const : (tile.row+tile.col)%2 ? 'basket' as const : 'sacks' as const,
      variation: (tile.row*13+tile.col*7)%5,
    }));
  });
}
