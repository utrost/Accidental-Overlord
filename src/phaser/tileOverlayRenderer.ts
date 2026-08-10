import { HEART, HERO_ENTRY, findPath, type GridPoint } from '../gameLogic';
import type { GameState } from '../simulation/state';
import type { HudMode } from '../ui/hudView';
import { createGuardZonePreviewView, createRatStationPreviewView } from '../ui/guardZoneView';
import { createPlacementAffordanceView } from '../ui/placementAffordanceView';
import { createPrepRiskView } from '../ui/prepRiskView';
import { createPlayerPlacementCommand } from '../ui/playerPlacementCommand';
import { createTileFocusView } from '../ui/tileFocusView';

export type TileOverlayRenderPlanInput = {
  state: GameState;
  mode: HudMode;
  focusedTile?: GridPoint;
  showPrepRiskLabels: boolean;
};

export type TileOverlayFocusPlan = {
  message: string;
  highlightColor: number;
  coveredTiles: GridPoint[];
};

export type TileOverlayRenderPlan = {
  previewPathKeys: Set<string>;
  prepRiskLabels: Map<string, { text: string; color: string }>;
  focus?: TileOverlayFocusPlan;
};

export function createTileOverlayRenderPlan({
  state,
  mode,
  focusedTile,
  showPrepRiskLabels,
}: TileOverlayRenderPlanInput): TileOverlayRenderPlan {
  const previewPath = findPath(state.tiles, HERO_ENTRY.row, HERO_ENTRY.col, HEART.row, HEART.col);
  const prepRiskLabels = showPrepRiskLabels
    ? new Map(createPrepRiskView(state).tileLabels.map(label => [`${label.row},${label.col}`, { text: label.text, color: label.color }]))
    : new Map<string, { text: string; color: string }>();

  return {
    previewPathKeys: new Set(previewPath.map(point => tileKey(point))),
    prepRiskLabels,
    focus: focusedTile ? createFocusPlan(state, mode, focusedTile) : undefined,
  };
}

function createFocusPlan(state: GameState, mode: HudMode, focusedTile: GridPoint): TileOverlayFocusPlan {
  if (mode === 'guard') {
    const focus = createGuardZonePreviewView(state, focusedTile);
    return { message: focus.message, highlightColor: focus.highlightColor, coveredTiles: focus.coveredTiles };
  }
  if (mode === 'rat') {
    const focus = createRatStationPreviewView(state, focusedTile);
    return { message: focus.message, highlightColor: focus.highlightColor, coveredTiles: [] };
  }
  if (mode === 'dig') {
    const focus = createPlacementAffordanceView(state, { type: 'dig', row: focusedTile.row, col: focusedTile.col });
    return { message: focus.message, highlightColor: focus.highlightColor, coveredTiles: [] };
  }
  if (mode === 'trap') {
    const focus = createPlacementAffordanceView(state, createPlayerPlacementCommand(state, 'trap', focusedTile));
    return { message: focus.message, highlightColor: focus.highlightColor, coveredTiles: [] };
  }
  if (mode === 'treasury' || mode === 'lair') {
    const focus = createPlacementAffordanceView(state, { type: 'place-room', row: focusedTile.row, col: focusedTile.col, room: mode });
    return { message: focus.message, highlightColor: focus.highlightColor, coveredTiles: [] };
  }

  const focus = createTileFocusView(state, focusedTile);
  return { message: focus.message, highlightColor: focus.highlightColor, coveredTiles: [] };
}

function tileKey(point: GridPoint): string {
  return `${point.row},${point.col}`;
}
