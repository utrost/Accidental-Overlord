import { HEART, HERO_ENTRY, ROWS, COLS, getRatCapacity, type GridPoint } from '../gameLogic';
import type { GameState } from '../simulation/state';
import { findGridPath } from '../simulation/pathfinding';
import { roomDefinitions } from '../content/rooms';
import { trapDefinitions } from '../content/traps';
import { createGuardZoneInspectionView } from './guardZoneView';
import { getRatEngagementLimitAt } from '../simulation/corridorRules';
import { getConnectedRoomGroup } from '../simulation/roomGroups';
import { createLairBedFocusView } from './lairBedView';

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
    const group = getConnectedRoomGroup(state.rooms, point)!;
    if (room === 'treasury') {
      const baseRumor = group.size * (roomDefinitions.treasury.effects.waveRumor ?? 0);
      const vaultBonus = group.size >= 2 ? 1 : 0;
      const message = vaultBonus > 0
        ? `${roomDefinitions.treasury.label} footprint: ${group.size} connected ${pluralize('tile', group.size)}; +${baseRumor} base Rumor, +${vaultBonus} vault pressure bonus at wave start; ${state.resources.loot} Loot at risk.`
        : `${roomDefinitions.treasury.label} footprint: ${group.size} connected ${pluralize('tile', group.size)}; +${baseRumor} Rumor at wave start; ${state.resources.loot} Loot at risk. Connect 2+ Treasury tiles for a +1 vault pressure bonus.`;
      return view(message, 0xffd86b);
    }
    const lairCapacity = group.size * (roomDefinitions.lair.effects.ratCapacity ?? 0);
    const connectedBonus = group.size >= 2 ? 1 : 0;
    const bed = createLairBedFocusView(state, point);
    return view(`${roomDefinitions.lair.label} footprint: ${group.size} connected ${pluralize('tile', group.size)}; +${lairCapacity} rat capacity, +${connectedBonus} connected-footprint bonus; rat capacity now ${getRatCapacity(state.rooms)}. ${bed.message}`, 0x9bd78e);
  }

  if (guardZone) {
    const inspection = createGuardZoneInspectionView(state, guardZone);
    return view(inspection.message, inspection.highlightColor);
  }

  if (tile.kind === 'rock') return view('Rock: dig to extend the corridor.', 0xffe27a);
  if (tile.kind === 'heart') return view('Turnip Box: protect this heart tile.', 0xff8a3d);

  const onHeroRoute = isOnHeroRoute(state, point);
  const engagementLimit = getRatEngagementLimitAt(state, point);
  const corridorShape = engagementLimit <= 1 ? 'narrow choke' : 'wider junction';
  const routeText = onHeroRoute ? 'on the current Turnip Box route' : 'off the current Turnip Box route';
  const engagementText = engagementLimit <= 1 ? '1 rat can engage here' : `up to ${engagementLimit} rats can engage here`;
  return view(`Dug corridor: ${corridorShape} ${routeText}; ${engagementText}.`, onHeroRoute ? 0x6db7ff : 0xc6d1dd);
}

function view(message: string, highlightColor: number): TileFocusView {
  return { message, highlightColor };
}

function pluralize(word: string, count: number): string {
  return count === 1 ? word : `${word}s`;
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
