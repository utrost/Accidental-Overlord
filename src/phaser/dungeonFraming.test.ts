import { describe, expect, it } from 'vitest';
import { playableMissionDefinitions, createGameStateForMission } from '../simulation/missions';
import { createViewportLayout } from '../ui/viewportLayout';
import { createDungeonFraming, createStartFraming } from './dungeonFraming';
import { tileToScreen } from '../iso/coordinates';
import { HERO_ENTRY } from '../gameLogic';
import { createSurvivalRun } from '../simulation/survivalRun';

describe('initial dungeon framing', () => {
  it.each([[320,568],[390,844],[844,390],[1440,900]])('close start keeps the entry clear of map controls at %sx%s',(width,height)=>{
    const layout=createViewportLayout(width,height);
    const state=createGameStateForMission('known-nuisance')!;
    const frame=createStartFraming(state,layout.defaultZoom,layout.map);
    const entry=tileToScreen(HERO_ENTRY,{tileWidth:58,tileHeight:30,originX:0,originY:88});
    expect(layout.map.width/2+(entry.x-31-frame.center.x)*frame.zoom).toBeGreaterThanOrEqual(8);
    expect(layout.map.height/2+(entry.y-54-frame.center.y)*frame.zoom).toBeGreaterThanOrEqual(60);
  });
  it.each([[320, 568], [390, 844], [844, 390], [1440, 900]])('shows every starting floor and its props at %sx%s', (width, height) => {
    const viewport = createViewportLayout(width, height);
    for (const mission of playableMissionDefinitions()) {
      const frame = createDungeonFraming(createGameStateForMission(mission.id)!.tiles, viewport.map, viewport.defaultZoom);
      expect(frame.zoom).toBeGreaterThanOrEqual(.55);
      expect(frame.zoom).toBeLessThanOrEqual(viewport.defaultZoom);
      const { bounds, center, zoom } = frame;
      expect(viewport.map.width / 2 + (bounds.left - center.x) * zoom).toBeGreaterThanOrEqual(5);
      expect(viewport.map.width / 2 + (bounds.right - center.x) * zoom).toBeLessThanOrEqual(viewport.map.width - 5);
      expect(viewport.map.height / 2 + (bounds.top - center.y) * zoom).toBeGreaterThanOrEqual(5);
      expect(viewport.map.height / 2 + (bounds.bottom - center.y) * zoom).toBeLessThanOrEqual(viewport.map.height - 5);
    }
  });
});

it.each([[320,568],[390,844],[844,390],[1440,900]])('keeps the optional cellar and its props below the fixed map tools at %sx%s',(width,height)=>{
  const viewport=createViewportLayout(width,height);
  const state=createSurvivalRun('seed-0');
  const frame=createDungeonFraming(state.tiles,viewport.map,viewport.defaultZoom,.15,{top:56});
  const top=viewport.map.height/2+(frame.bounds.top-frame.center.y)*frame.zoom;
  const bottom=viewport.map.height/2+(frame.bounds.bottom-frame.center.y)*frame.zoom;
  expect(top).toBeGreaterThanOrEqual(60);
  expect(bottom).toBeLessThanOrEqual(viewport.map.height-5);
  expect((frame.bounds.right-frame.bounds.left)*frame.zoom).toBeLessThanOrEqual(viewport.map.width-20);
});

describe('expanded-cellar overview',()=>{
 it.each([[320,568],[390,844],[844,390],[1440,900]])('fits both exposed edges at %sx%s',(width,height)=>{
  const tiles=Array.from({length:24},(_,row)=>Array.from({length:24},(_,col)=>({row,col,kind:'dug' as const})));
  const viewport=createViewportLayout(width,height);const f=createDungeonFraming(tiles,viewport.map,viewport.defaultZoom,.15);
  expect((f.bounds.right-f.bounds.left)*f.zoom).toBeLessThanOrEqual(viewport.map.width-20);
  expect((f.bounds.bottom-f.bounds.top)*f.zoom).toBeLessThanOrEqual(viewport.map.height-20);
 });
});

it.each([[320,568],[390,844],[844,390],[1440,900]])('frames the announced opposite entrance after survival resume at %sx%s',async(width,height)=>{
 const {createSurvivalRun}=await import('../simulation/survivalRun');const {expandCellar}=await import('../simulation/cellarExpansion');const {previewEntry}=await import('../simulation/survivalPlanner');
 const state=createSurvivalRun('turnips');state.wave=4;state.phase='wave-complete';expandCellar(state,'east-store');state.survival!.nextEvent={raid:5,id:'organized-raid',tier:2,entryId:'east'};
 const viewport=createViewportLayout(width,height);const f=createStartFraming(state,viewport.defaultZoom,viewport.map);const point=tileToScreen(previewEntry(state),{tileWidth:58,tileHeight:30,originX:0,originY:88});
 expect(viewport.map.width/2+(point.x-31-f.center.x)*f.zoom).toBeGreaterThanOrEqual(8);
 expect(viewport.map.width/2+(point.x+31-f.center.x)*f.zoom).toBeLessThanOrEqual(viewport.map.width-8);
 expect(viewport.map.height/2+(point.y-54-f.center.y)*f.zoom).toBeGreaterThanOrEqual(60);
});
