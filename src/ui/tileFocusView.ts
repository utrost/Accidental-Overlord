import {trapModuleRules} from '../simulation/trapModules';
import { isDeliveryTile, movementFactor, deliveryStatus } from '../simulation/deliveryIncident';
import { previewEntry } from '../simulation/survivalPlanner';
import { boxPoint } from '../simulation/board';
import { runUpgradeEffect } from '../simulation/effectiveRules';
import { type GridPoint } from '../gameLogic';
import type { GameState } from '../simulation/state';
import { findGridPath } from '../simulation/pathfinding';
import { createGuardZoneInspectionView } from './guardZoneView';
import { getRatEngagementLimitAt } from '../simulation/corridorRules';
import { createRoomIdentityFocusView } from './roomIdentityView';

export type TileFocusView = {
  message: string;
  highlightColor: number;
};

export function createTileFocusView(state: GameState, point: GridPoint): TileFocusView {
  const tile = state.tiles[point.row]?.[point.col];
  const room = state.rooms[point.row]?.[point.col];
  const trap = state.traps[point.row]?.[point.col];
  const guardZone = state.guardZones[point.row]?.[point.col];
  const door = state.doors[point.row]?.[point.col];

  if (!tile) return view('Outside map.', 0xffe27a);

  if(isDeliveryTile(state,point))return view(`${deliveryStatus(state)}. No construction or repair on this crate. Defend beside it.`,0xe6d18d);
  if(movementFactor(state,point)<1)return view('Wet floor: everyone walks at half speed here. Defender step recovery doubles; attack intervals and path-step support ranges stay unchanged. Dry side posts reinforce sooner.',0x9fd8dc);
  if (door) {
    return door.state === 'closed'
      ? view('Closed Door: blocks most heroes; thieves and wave-4 veteran fighters can open it until the wave ends.', 0xb889ff)
      : view('Open Door: passable until the wave ends, then it closes again.', 0xd2b6ff);
  }

  if (trap) {
    const definition = trapModuleRules(state,trap);
    const resetCost = definition.resetCost;
    return trap.usesRemaining > 0
      ? view(`Armed ${definition.label}: ${definition.module==='spring'?'pushes an entering intruder one legal tile backward, no damage':definition.module==='alarm'?'calls nearby Rats/Goblins within 3 open steps for 3s, no damage':'hurts heroes'}; Scouts try to disarm it.${state.survival ? ` ${definition.damage} damage.${definition.module==='spike'&&runUpgradeEffect(state,'trapMaterialRefund') ? ' Recovers 1 Material when fired; none when disarmed.' : ''}` : ''}`, 0xff6b6b)
      : view(`Fired ${definition.label}: safe until rearmed for ${resetCost} Material.`, 0x8f8a96);
  }

  if (room) {
    return createRoomIdentityFocusView(state, point)!;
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

function isOnHeroRoute(state: GameState, point: GridPoint): boolean {
  const path = findGridPath({
    start: previewEntry(state),
    goal: boxPoint(state),
    rows: state.tiles.length,
    cols: state.tiles[0].length,
    isPassable: ({ row, col }) => state.tiles[row]?.[col]?.kind !== 'rock',
  });
  return path.some(pathPoint => pathPoint.row === point.row && pathPoint.col === point.col);
}
