import { previewEntry } from '../simulation/survivalPlanner';
import { boxPoint } from '../simulation/board';
import type { Tile } from '../gameLogic';
import { clampCameraZoom } from '../gameLogic';
import { tileToScreen } from '../iso/coordinates';
import { findHeroPath } from '../simulation/entityRules';
import type { GameState } from '../simulation/state';

/** Start close to the first encounter; explicit Fit remains a full playable-map overview. */
export function createStartFraming(state: GameState, preferredZoom: number, viewport:{width:number;height:number}) {
  const route = findHeroPath({ ...state, wave:state.wave+1 },{kind:'fighter'},previewEntry(state),boxPoint(state));
  const point = route[Math.min(4,Math.max(0,route.length-1))] ?? previewEntry(state);
  const center = tileToScreen(point,{tileWidth:58,tileHeight:30,originX:0,originY:88});
  const entry=tileToScreen(previewEntry(state),{tileWidth:58,tileHeight:30,originX:0,originY:88});
  return { center:{
    x:Math.max(entry.x-viewport.width/(2*preferredZoom)+48,Math.min(center.x,entry.x+viewport.width/(2*preferredZoom)-48)),
    y:Math.min(center.y+25,entry.y-54+(viewport.height/2-64)/preferredZoom),
  },zoom:preferredZoom };
}

/** Frame playable terrain and tall props, not the surrounding unexcavated grid. */
export function createDungeonFraming(tiles: Tile[][], viewport: { width: number; height: number }, preferredZoom: number,minimumZoom=.55,insets:{top?:number;bottom?:number}={}) {
  const points = tiles.flat().filter(tile => tile.kind !== 'rock')
    .map(tile => tileToScreen(tile, { tileWidth: 58, tileHeight: 30, originX: 0, originY: 88 }));
  const bounds = {
    left: Math.min(...points.map(p => p.x)) - 30,
    right: Math.max(...points.map(p => p.x)) + 44,
    top: Math.min(...points.map(p => p.y)) - 76,
    bottom: Math.max(...points.map(p => p.y)) + 16,
  };
  const top=insets.top??0,bottom=insets.bottom??0;
  const zoom=clampCameraZoom(Math.min(preferredZoom,
      (viewport.width - 24) / (bounds.right - bounds.left),
      (viewport.height - top - bottom - 24) / (bounds.bottom - bounds.top)),minimumZoom);
  return {
    bounds,
    center: { x: (bounds.left + bounds.right) / 2, y: (bounds.top + bounds.bottom) / 2-(top-bottom)/(2*zoom) },
    zoom,
  };
}
