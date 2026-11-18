import {
  COLS,
  GUARD_ZONE_MATERIAL_COST,
  GUARD_ZONE_RADIUS,
  ROWS,
  getGuardZoneForPoint,
  getNearestGuardZone,
  manhattanDistance,
  type GridPoint,
  type GuardZone,
} from '../gameLogic';
import type { GameState } from '../simulation/state';
import { describePlacementCommandFailure, validatePlacement } from '../simulation/placement';
import { chooseAssignableGuardZone, countGuardZoneAssignments } from '../simulation/guardZoneAssignment';

export type GuardZonePreviewView = {
  message: string;
  highlightColor: number;
  coveredTiles: GridPoint[];
};

export type RatStationPreviewView = {
  message: string;
  highlightColor: number;
};

export type GuardZoneInspectionView = {
  message: string;
  highlightColor: number;
};

export function createGuardZonePreviewView(state: GameState, point: GridPoint): GuardZonePreviewView {
  const tile = state.tiles[point.row]?.[point.col];
  if (!tile || tile.kind !== 'dug') {
    return view('Guard preview: needs dug terrain for a rat territory marker.', 0x8f8a96, []);
  }
  const existingZone = state.guardZones[point.row]?.[point.col];
  if (existingZone) {
    const inspection = createGuardZoneInspectionView(state, existingZone);
    return view(inspection.message, inspection.highlightColor, getGuardZoneCoveredTiles(point, existingZone.radius,state.tiles.length,state.tiles[0].length));
  }
  if (state.resources.materials < GUARD_ZONE_MATERIAL_COST) {
    return view(`Guard preview: needs ${GUARD_ZONE_MATERIAL_COST} Materials to build.`, 0x8f8a96, []);
  }

  const coveredTiles = getGuardZoneCoveredTiles(point, GUARD_ZONE_RADIUS,state.tiles.length,state.tiles[0].length);
  return view(
    `Guard preview: covers ${coveredTiles.length} tiles in radius ${GUARD_ZONE_RADIUS}; tap to build for ${GUARD_ZONE_MATERIAL_COST} Materials.`,
    0xb8b1ff,
    coveredTiles,
  );
}

export function createGuardZoneSummaryView(state: GameState): string {
  if (state.creatures.length === 0) return 'Guarded:0 Unguarded:0';
  const guarded = state.creatures.filter(creature => creature.home !== undefined).length;
  return `Guarded:${guarded} Unguarded:${state.creatures.length - guarded}`;
}

export function createGuardZoneInspectionView(state: GameState, zone: GuardZone): GuardZoneInspectionView {
  const assigned = countAssignedRats(state, zone);
  const assignmentText = assigned > zone.capacity
    ? `${assigned}/${zone.capacity} assigned (legacy over capacity; new rats cannot join)`
    : assigned === zone.capacity
      ? `${assigned}/${zone.capacity} assigned (full; new rats choose another zone or stay unguarded)`
      : `${assigned}/${zone.capacity} assigned (${zone.capacity - assigned} open)`;
  return {
    message: `Guard Zone ${zone.row},${zone.col}: ${assignmentText}; radius ${zone.radius}.`,
    highlightColor: assigned > zone.capacity ? 0xffe27a : 0xb8b1ff,
  };
}

export function createRatStationPreviewView(state: GameState, point: GridPoint): RatStationPreviewView {
  const command = { type: 'place-creature' as const, row: point.row, col: point.col, creature: 'rat' as const };
  const validation = validatePlacement(state, command);
  if (!validation.ok) {
    return ratView(`Rat preview: ${describePlacementCommandFailure(state, command, validation.reason)}`, 0x8f8a96);
  }

  const coveringZone = getGuardZoneForPoint(state.guardZones, point);
  const assignment = chooseAssignableGuardZone(state, point);
  if (assignment.zone && assignment.reason === 'covered-open') {
    const assigned = countAssignedRats(state, assignment.zone);
    return ratView(
      `Rat preview: would join Guard Zone ${assignment.zone.row},${assignment.zone.col} (${assigned}/${assignment.zone.capacity} assigned; radius ${assignment.zone.radius}).`,
      0xb8b1ff,
    );
  }

  if (assignment.zone && assignment.reason === 'rerouted-open') {
    const blocked = coveringZone ? `covering Guard Zone ${coveringZone.row},${coveringZone.col}` : 'nearer Guard Zone';
    return ratView(
      `Rat preview: ${blocked} is full; would join open Guard Zone ${assignment.zone.row},${assignment.zone.col} instead.`,
      0xffe27a,
    );
  }

  if (assignment.reason === 'all-full') {
    return ratView('Rat preview: all Guard Zones are full; this rat will stay unguarded and only fight nearby.', 0xc6d1dd);
  }

  const nearestZone = getNearestGuardZone(state.guardZones, point);
  if (nearestZone) {
    return ratView(
      `Rat preview: nearest Guard Zone ${nearestZone.row},${nearestZone.col} is outside its radius; rat will walk home but only respond inside that territory.`,
      0xffe27a,
    );
  }

  return ratView('Rat preview: no Guard Zone yet; this rat will only fight nearby.', 0xc6d1dd);
}

export function getGuardZoneCoveredTiles(center: GridPoint, radius: number,rows=ROWS,cols=COLS): GridPoint[] {
  const points: GridPoint[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const point = { row, col };
      if (manhattanDistance(center, point) <= radius) points.push(point);
    }
  }
  return points;
}

function view(message: string, highlightColor: number, coveredTiles: GridPoint[]): GuardZonePreviewView {
  return { message, highlightColor, coveredTiles };
}

function ratView(message: string, highlightColor: number): RatStationPreviewView {
  return { message, highlightColor };
}

function countAssignedRats(state: GameState, zone: GuardZone): number {
  return countGuardZoneAssignments(state.creatures, zone);
}
