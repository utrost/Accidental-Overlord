import { describe, expect, it } from 'vitest';
import { GUARD_ZONE_MATERIAL_COST, GUARD_ZONE_RADIUS } from '../gameLogic';
import { createInitialGameState } from '../simulation/state';
import { createGuardZoneInspectionView, createGuardZonePreviewView, createGuardZoneSummaryView, createRatStationPreviewView } from './guardZoneView';

describe('guard-zone readability view models', () => {
  it('previews a valid guard-zone placement with radius and covered tile count', () => {
    const state = createInitialGameState();
    state.resources.materials = GUARD_ZONE_MATERIAL_COST;
    const point = { row: 0, col: 1 };

    const view = createGuardZonePreviewView(state, point);

    expect(view.message).toBe(`Guard preview: covers ${view.coveredTiles.length} tiles in radius ${GUARD_ZONE_RADIUS}; tap to build for ${GUARD_ZONE_MATERIAL_COST} Materials.`);
    expect(view.highlightColor).toBe(0xb8b1ff);
    expect(view.coveredTiles).toContainEqual(point);
    expect(view.coveredTiles).toContainEqual({ row: 0, col: 4 });
    expect(view.coveredTiles).not.toContainEqual({ row: 4, col: 1 });
  });

  it('explains when a guard-zone preview cannot be placed', () => {
    const state = createInitialGameState();
    state.resources.materials = GUARD_ZONE_MATERIAL_COST;

    const view = createGuardZonePreviewView(state, { row: 5, col: 5 });

    expect(view.message).toBe('Guard preview: needs dug terrain for a rat territory marker.');
    expect(view.coveredTiles).toEqual([]);
  });

  it('summarizes guarded and unguarded rats', () => {
    const state = createInitialGameState();
    state.guardZones[0][1] = { row: 0, col: 1, radius: GUARD_ZONE_RADIUS, capacity: 1 };
    state.creatures = [
      { id: 'rat-1', kind: 'rat', row: 0, col: 2, hp: 3, cooldown: 0, home: state.guardZones[0][1] ?? undefined },
      { id: 'rat-2', kind: 'rat', row: 10, col: 8, hp: 3, cooldown: 0 },
    ];

    expect(createGuardZoneSummaryView(state)).toBe('Guarded:1 Unguarded:1');
  });

  it('inspects guard-zone assignment capacity as enforced for new stations', () => {
    const state = createInitialGameState();
    const zone = { row: 0, col: 1, radius: GUARD_ZONE_RADIUS, capacity: 1 };
    state.guardZones[0][1] = zone;
    state.creatures = [
      { id: 'rat-1', kind: 'rat', row: 0, col: 2, hp: 3, cooldown: 0, home: zone },
    ];

    expect(createGuardZoneInspectionView(state, zone).message).toBe('Guard Zone 0,1: 1/1 assigned (full; new rats choose another zone or stay unguarded); radius 3.');
  });

  it('warns when legacy guard-zone assignments exceed enforced capacity', () => {
    const state = createInitialGameState();
    const zone = { row: 0, col: 1, radius: GUARD_ZONE_RADIUS, capacity: 1 };
    state.guardZones[0][1] = zone;
    state.creatures = [
      { id: 'rat-1', kind: 'rat', row: 0, col: 2, hp: 3, cooldown: 0, home: zone },
      { id: 'rat-2', kind: 'rat', row: 0, col: 3, hp: 3, cooldown: 0, home: zone },
    ];

    const view = createGuardZoneInspectionView(state, zone);

    expect(view.message).toBe('Guard Zone 0,1: 2/1 assigned (legacy over capacity; new rats cannot join); radius 3.');
    expect(view.highlightColor).toBe(0xffe27a);
  });

  it('uses placement validation before rat assignment text', () => {
    const state = createInitialGameState();
    state.guardZones[5][5] = { row: 5, col: 5, radius: GUARD_ZONE_RADIUS, capacity: 1 };

    const view = createRatStationPreviewView(state, { row: 5, col: 5 });

    expect(view.message).toBe('Rat preview: Need dug earth for a Rat.');
    expect(view.highlightColor).toBe(0x8f8a96);
  });

  it('previews which guard zone a new rat will be assigned to', () => {
    const state = createInitialGameState();
    state.guardZones[0][1] = { row: 0, col: 1, radius: GUARD_ZONE_RADIUS, capacity: 1 };

    const view = createRatStationPreviewView(state, { row: 0, col: 2 });

    expect(view.message).toBe('Rat preview: would join Guard Zone 0,1 (0/1 assigned; radius 3).');
    expect(view.highlightColor).toBe(0xb8b1ff);
  });

  it('previews rerouting when the covering guard zone is full but another zone is open', () => {
    const state = createInitialGameState();
    const fullZone = { row: 0, col: 1, radius: GUARD_ZONE_RADIUS, capacity: 1 };
    const openZone = { row: 0, col: 8, radius: GUARD_ZONE_RADIUS, capacity: 1 };
    state.guardZones[0][1] = fullZone;
    state.guardZones[0][8] = openZone;
    state.creatures = [{ id: 'rat-1', kind: 'rat', row: 0, col: 1, hp: 3, cooldown: 0, home: fullZone }];

    const view = createRatStationPreviewView(state, { row: 0, col: 2 });

    expect(view.message).toBe('Rat preview: covering Guard Zone 0,1 is full; would join open Guard Zone 0,8 instead.');
    expect(view.highlightColor).toBe(0xffe27a);
  });

  it('previews unguarded placement when all guard zones are full', () => {
    const state = createInitialGameState();
    const fullZone = { row: 0, col: 1, radius: GUARD_ZONE_RADIUS, capacity: 1 };
    state.guardZones[0][1] = fullZone;
    state.creatures = [{ id: 'rat-1', kind: 'rat', row: 0, col: 1, hp: 3, cooldown: 0, home: fullZone }];

    const view = createRatStationPreviewView(state, { row: 0, col: 2 });

    expect(view.message).toBe('Rat preview: all Guard Zones are full; this rat will stay unguarded and only fight nearby.');
    expect(view.highlightColor).toBe(0xc6d1dd);
  });

  it('previews nearest-zone assignment separately from covered-zone assignment', () => {
    const state = createInitialGameState();
    state.guardZones[0][1] = { row: 0, col: 1, radius: 1, capacity: 1 };

    const view = createRatStationPreviewView(state, { row: 0, col: 3 });

    expect(view.message).toBe('Rat preview: nearest Guard Zone 0,1 is outside its radius; rat will walk home but only respond inside that territory.');
  });

  it('warns when rat station preview has no guard zone', () => {
    const state = createInitialGameState();

    const view = createRatStationPreviewView(state, { row: 0, col: 2 });

    expect(view.message).toBe('Rat preview: no Guard Zone yet; this rat will only fight nearby.');
    expect(view.highlightColor).toBe(0xc6d1dd);
  });
});
