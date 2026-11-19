import { previewEntry } from '../simulation/survivalPlanner';
import { hasRunUpgrade, isolatedGuardDamageBonus } from '../simulation/effectiveRules';
import { gooseTerritory } from '../simulation/territorialSupport';
import { boxPoint } from '../simulation/board';
import { fungusSupportTiles } from '../simulation/fungusTender';
import { type GridPoint } from '../gameLogic';
import { findHeroPath } from '../simulation/entityRules';
import type { MissionDefinition } from '../simulation/missions';
import type { GameState } from '../simulation/state';
import type { HudMode } from '../ui/hudView';
import { createGuardZonePreviewView, createRatStationPreviewView, getGuardZoneCoveredTiles } from '../ui/guardZoneView';
import { createPlacementAffordanceView } from '../ui/placementAffordanceView';
import { createPrepRiskView } from '../ui/prepRiskView';
import { createPlayerPlacementCommand } from '../ui/playerPlacementCommand';
import { createSelectedTileActionsView } from '../ui/selectedTileActionsView';
import { createTileFocusView } from '../ui/tileFocusView';

export type TileOverlayRenderPlanInput = {
  state: GameState;
  mode: HudMode;
  focusedTile?: GridPoint;
  showPrepRiskLabels: boolean;
  mission?: MissionDefinition | null;
};

export type TileOverlayFocusPlan = {
  message: string;
  highlightColor: number;
  coveredTiles: GridPoint[];
  actionsSummary?: string;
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
  mission,
}: TileOverlayRenderPlanInput): TileOverlayRenderPlan {
  const previewPath = findHeroPath({ ...state, wave: state.phase === 'wave-active' ? state.wave : state.wave + 1 }, { kind: 'fighter' }, previewEntry(state), boxPoint(state));
  const prepRiskLabels = showPrepRiskLabels
    ? new Map(createPrepRiskView(state, { mission }).tileLabels.map(label => [`${label.row},${label.col}`, { text: label.text, color: label.color }]))
    : new Map<string, { text: string; color: string }>();

  return {
    previewPathKeys: new Set(previewPath.map(point => tileKey(point))),
    prepRiskLabels,
    focus: focusedTile ? createFocusPlan(state, mode, focusedTile) : undefined,
  };
}

function createFocusPlan(state: GameState, mode: HudMode, focusedTile: GridPoint): TileOverlayFocusPlan {
  const withActions = (focus: { message: string; highlightColor: number }, coveredTiles: GridPoint[] = []): TileOverlayFocusPlan => ({
    message: focus.message,
    highlightColor: focus.highlightColor,
    coveredTiles,
    actionsSummary: createSelectedTileActionsView(state, focusedTile).summary,
  });

  if (mode === 'guard') {
    const focus = createGuardZonePreviewView(state, focusedTile);
    return withActions(focus, focus.coveredTiles);
  }
  if(mode==='goose')return withActions(createPlacementAffordanceView(state,{type:'place-creature',creature:'goose',...focusedTile}),gooseTerritory(state,focusedTile));
  if(mode==='inspect'&&state.creatures.some(c=>c.kind==='goose'&&c.row===focusedTile.row&&c.col===focusedTile.col))return withActions(createTileFocusView(state,focusedTile),gooseTerritory(state,focusedTile));
  if (mode === 'fungus') return withActions(createPlacementAffordanceView(state,{type:'place-creature',creature:'fungus',...focusedTile}),fungusSupportTiles(state,focusedTile));
  if (mode === 'inspect' && state.creatures.some(c=>c.kind==='fungus'&&c.row===focusedTile.row&&c.col===focusedTile.col)) return withActions(createTileFocusView(state,focusedTile),fungusSupportTiles(state,focusedTile));
  if (mode === 'inspect' && hasRunUpgrade(state,'lone-watch')) {
    const sentry = state.creatures.find(c => (c.kind === 'rat' || c.kind === 'goblin') && c.home && c.row === focusedTile.row && c.col === focusedTile.col);
    if (sentry?.home) {
      const bonus = isolatedGuardDamageBonus(state,sentry);
      return withActions({ message: `Lone watch: ${bonus ? '+2 damage active inside assigned territory' : 'inactive; keep this defender inside its assigned territory with no ally within 1 tile'}.`, highlightColor: bonus ? 0x9bd78e : 0xb8b1ff },
        getGuardZoneCoveredTiles(sentry.home,sentry.home.radius,state.tiles.length,state.tiles[0].length));
    }
  }
  if (mode === 'rat') {
    return withActions(createRatStationPreviewView(state, focusedTile));
  }
  if (mode === 'dig') {
    return withActions(createPlacementAffordanceView(state, { type: 'dig', row: focusedTile.row, col: focusedTile.col }));
  }
  if (mode === 'seal') {
    return withActions(createPlacementAffordanceView(state, { type: 'seal', row: focusedTile.row, col: focusedTile.col }));
  }
  if (mode === 'trap') {
    return withActions(createPlacementAffordanceView(state, createPlayerPlacementCommand(state, 'trap', focusedTile)));
  }
  if (mode === 'treasury' || mode === 'lair') {
    return withActions(createPlacementAffordanceView(state, { type: 'place-room', row: focusedTile.row, col: focusedTile.col, room: mode }));
  }

  return withActions(createTileFocusView(state, focusedTile));
}

function tileKey(point: GridPoint): string {
  return `${point.row},${point.col}`;
}
