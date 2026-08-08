import { HEART, HERO_ENTRY, ROWS, COLS, type GridPoint } from '../gameLogic';
import type { GameState } from '../simulation/state';
import { findGridPath } from '../simulation/pathfinding';
import { roomDefinitions } from '../content/rooms';
import { trapDefinitions } from '../content/traps';
import { createGuardZoneInspectionView } from './guardZoneView';

export type TileFocusView = {
  message: string;
  highlightColor: number;
};

export function createTileFocusView(state: GameState, point: GridPoint): TileFocusView {
  const tile = state.tiles[point.row]?.[point.col];
  const room = state.rooms[point.row]?.[point.col];
  const trap = state.traps[point.row]?.[point.col];
  const guardZone = state.guardZones[point.row]?.[point.col];

  if (!tile) return view('Outside map.', 0xffe27a);

  if (trap) {
    const definition = trapDefinitions[trap.kind];
    const resetCost = definition.resetCost?.materials ?? 0;
    return trap.usesRemaining > 0
      ? view(`Armed ${definition.label}: hurts heroes; Scouts try to disarm it.`, 0xff6b6b)
      : view(`Fired ${definition.label}: safe until rearmed for ${resetCost} Material.`, 0x8f8a96);
  }

  if (room) {
    if (room === 'treasury') {
      return view(`${roomDefinitions.treasury.label}: ${state.resources.loot} Loot at risk; attracts thieves.`, 0xffd86b);
    }
    return view(`${roomDefinitions[room].label}: supports rat capacity.`, 0x9bd78e);
  }

  if (guardZone) {
    const inspection = createGuardZoneInspectionView(state, guardZone);
    return view(inspection.message, inspection.highlightColor);
  }

  if (tile.kind === 'rock') return view('Rock: dig to extend the corridor.', 0xffe27a);
  if (tile.kind === 'heart') return view('Turnip Box: protect this heart tile.', 0xff8a3d);

  return isOnHeroRoute(state, point)
    ? view('Dug corridor: on the current hero route to the Turnip Box.', 0x6db7ff)
    : view('Dug corridor: passable, but not on the current Turnip Box route.', 0xc6d1dd);
}

function view(message: string, highlightColor: number): TileFocusView {
  return { message, highlightColor };
}

function isOnHeroRoute(state: GameState, point: GridPoint): boolean {
  const path = findGridPath({
    start: HERO_ENTRY,
    goal: HEART,
    rows: ROWS,
    cols: COLS,
    isPassable: ({ row, col }) => state.tiles[row]?.[col]?.kind !== 'rock',
  });
  return path.some(pathPoint => pathPoint.row === point.row && pathPoint.col === point.col);
}
