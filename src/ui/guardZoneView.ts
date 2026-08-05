import {
  COLS,
  GUARD_ZONE_MATERIAL_COST,
  GUARD_ZONE_RADIUS,
  ROWS,
  manhattanDistance,
  type GridPoint,
} from '../gameLogic';
import type { GameState } from '../simulation/state';

export type GuardZonePreviewView = {
  message: string;
  highlightColor: number;
  coveredTiles: GridPoint[];
};

export function createGuardZonePreviewView(state: GameState, point: GridPoint): GuardZonePreviewView {
  const tile = state.tiles[point.row]?.[point.col];
  if (!tile || tile.kind !== 'dug') {
    return view('Guard preview: needs dug terrain for a rat territory marker.', 0x8f8a96, []);
  }
  if (state.guardZones[point.row]?.[point.col]) {
    return view('Guard preview: this tile already has a Guard Zone.', 0x8f8a96, []);
  }
  if (state.resources.materials < GUARD_ZONE_MATERIAL_COST) {
    return view(`Guard preview: needs ${GUARD_ZONE_MATERIAL_COST} Materials to build.`, 0x8f8a96, []);
  }

  const coveredTiles = getGuardZoneCoveredTiles(point, GUARD_ZONE_RADIUS);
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

export function getGuardZoneCoveredTiles(center: GridPoint, radius: number): GridPoint[] {
  const points: GridPoint[] = [];
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const point = { row, col };
      if (manhattanDistance(center, point) <= radius) points.push(point);
    }
  }
  return points;
}

function view(message: string, highlightColor: number, coveredTiles: GridPoint[]): GuardZonePreviewView {
  return { message, highlightColor, coveredTiles };
}
