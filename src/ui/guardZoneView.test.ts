import { describe, expect, it } from 'vitest';
import { GUARD_ZONE_MATERIAL_COST, GUARD_ZONE_RADIUS } from '../gameLogic';
import { createInitialGameState } from '../simulation/state';
import { createGuardZonePreviewView, createGuardZoneSummaryView } from './guardZoneView';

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
});
