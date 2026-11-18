import { effectiveCapacity, shelteredDamageBonus } from '../simulation/effectiveRules';
import { type GridPoint } from '../gameLogic';
import { roomDefinitions } from '../content/rooms';
import { getConnectedRoomGroup, getRoomGroupBonus } from '../simulation/roomGroups';
import type { GameState } from '../simulation/state';
import type { TileFocusView } from './tileFocusView';

export function createRoomIdentityFocusView(state: GameState, point: GridPoint): TileFocusView | null {
  const group = getConnectedRoomGroup(state.rooms, point);
  if (!group) return null;

  const entranceCount = countRoomEntrances(state, group.tiles);
  const entranceText = `${entranceCount} ${pluralize('entrance', entranceCount)}`;

  if (group.room === 'treasury') {
    const baseRumor = group.size * (roomDefinitions.treasury.effects.waveRumor ?? 0);
    const vaultBonus = getRoomGroupBonus(group.size);
    const pressureText = vaultBonus > 0
      ? `+${baseRumor} base Rumor +${vaultBonus} connected-vault pressure`
      : `+${baseRumor} Rumor`;
    return {
      message: `Treasury vault: ${group.size} connected ${pluralize('tile', group.size)}, ${entranceText}; ${pressureText} at wave start; ${state.resources.loot} Loot at risk. This reads as one room, not isolated floor paint.`,
      highlightColor: 0xffd86b,
    };
  }

  const occupiedBeds = group.tiles.filter(tile => state.creatures.some(creature => creature.row === tile.row && creature.col === tile.col)).length;
  const openBeds = group.size - occupiedBeds;
  const baseCapacity = group.size * (roomDefinitions.lair.effects.ratCapacity ?? 0);
  const connectedBonus = getRoomGroupBonus(group.size);
  return {
    message: `Lair burrow: ${group.size} connected ${pluralize('tile', group.size)}, ${entranceText}; beds ${occupiedBeds} occupied / ${openBeds} open; +${baseCapacity} base rat capacity +${connectedBonus} connected-burrow bonus; total rat capacity ${effectiveCapacity(state)}. Rats and goblins treat this footprint as one habitat.${shelteredDamageBonus(state,point) ? ' Shelter active: defenders on this connected Lair deal +1 damage.' : ''}`,
    highlightColor: 0x9bd78e,
  };
}

function countRoomEntrances(state: GameState, tiles: GridPoint[]): number {
  const roomKeys = new Set(tiles.map(tile => key(tile)));
  const entrances = new Set<string>();
  for (const tile of tiles) {
    for (const neighbor of orthogonalNeighbors(tile)) {
      if (roomKeys.has(key(neighbor))) continue;
      const cell = state.tiles[neighbor.row]?.[neighbor.col];
      if (cell && cell.kind !== 'rock') entrances.add(key(neighbor));
    }
  }
  return entrances.size;
}

function orthogonalNeighbors(point: GridPoint): GridPoint[] {
  return [
    { row: point.row - 1, col: point.col },
    { row: point.row + 1, col: point.col },
    { row: point.row, col: point.col - 1 },
    { row: point.row, col: point.col + 1 },
  ];
}

function key(point: GridPoint): string {
  return `${point.row},${point.col}`;
}

function pluralize(word: string, count: number): string {
  return count === 1 ? word : `${word}s`;
}
