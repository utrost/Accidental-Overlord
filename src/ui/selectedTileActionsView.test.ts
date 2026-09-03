import { describe, expect, it } from 'vitest';
import { roomDefinitions } from '../content/rooms';
import { trapDefinitions } from '../content/traps';
import { createInitialGameState } from '../simulation/state';
import { createSelectedTileActionsView } from './selectedTileActionsView';

describe('createSelectedTileActionsView', () => {
  it('proposes dig for adjacent rock and hides invalid build actions', () => {
    const state = createInitialGameState();

    const view = createSelectedTileActionsView(state, { row: 1, col: 0 }, { compact: true });

    expect(view.title).toBe('Tile actions');
    expect(view.summary).toBe('Tile actions: DIG');
    expect(view.actions.map(action => action.label)).toEqual(['DIG']);
    expect(view.actions[0]).toMatchObject({ id: 'dig', mode: 'dig', hint: 'tap to carve rock' });
  });

  it('filters contextual tile actions by mission unlocks before placement validity', () => {
    const state = createInitialGameState();
    state.resources.materials = roomDefinitions.treasury.materialCost;
    state.resources.loot = 2;

    const view = createSelectedTileActionsView(state, { row: 10, col: 8 }, {
      compact: true,
      unlockedActions: ['dig', 'place-creature', 'start-wave'],
    });

    expect(view.summary).toBe('Tile actions: RAT');
    expect(view.actions.map(action => action.id)).toEqual(['rat']);
  });

  it('offers only valid dug-tile build and monster actions with touch labels', () => {
    const state = createInitialGameState();
    state.resources.materials = roomDefinitions.treasury.materialCost;
    state.resources.loot = 2;

    const view = createSelectedTileActionsView(state, { row: 10, col: 8 }, { compact: true });

    expect(view.summary).toBe('Tile actions: SEAL · DOOR · TRAP · GUARD · TRES · LAIR · RAT');
    expect(view.actions.map(action => action.id)).toEqual(['seal', 'door', 'trap', 'guard', 'treasury', 'lair', 'rat']);
    expect(view.actions.find(action => action.id === 'seal')?.hint).toBe('tap to close corridor for 2 Materials');
    expect(view.actions.find(action => action.id === 'rat')?.hint).toContain('tap to station');
  });

  it('replaces trap placement with rearm when a fired trap is selected', () => {
    const state = createInitialGameState();
    state.traps[0][1] = { kind: 'spike-trap', usesRemaining: 0 };
    state.resources.materials = trapDefinitions['spike-trap'].resetCost?.materials ?? 1;

    const view = createSelectedTileActionsView(state, { row: 0, col: 1 }, { compact: false });

    expect(view.actions.map(action => action.id)).toContain('rearm-trap');
    expect(view.actions.find(action => action.id === 'rearm-trap')).toMatchObject({
      label: 'REARM',
      mode: 'trap',
      hint: 'press S then click to rearm',
    });
    expect(view.actions.map(action => action.id)).not.toContain('trap');
  });

  it('keeps room and trap tiles inspectable without proposing duplicate builds', () => {
    const state = createInitialGameState();
    state.rooms[0][1] = 'treasury';
    state.traps[0][2] = { kind: 'spike-trap', usesRemaining: 1 };

    const roomView = createSelectedTileActionsView(state, { row: 0, col: 1 }, { compact: true });
    const trapView = createSelectedTileActionsView(state, { row: 0, col: 2 }, { compact: true });

    expect(roomView.summary).toBe('Tile actions: INSPECT');
    expect(roomView.actions.map(action => action.id)).toEqual(['inspect']);
    expect(trapView.actions.map(action => action.id)).toEqual(['inspect']);
  });

  it('lists DOOR as a valid contextual build action for redundant plain corridors', () => {
    const state = createInitialGameState();
    state.resources.materials = 2;

    const view = createSelectedTileActionsView(state, { row: 10, col: 8 });

    expect(view.summary).toContain('DOOR');
    expect(view.actions).toContainEqual(expect.objectContaining({ id: 'door', label: 'DOOR', mode: 'door' }));
  });

  it('returns a quiet summary when nothing is currently actionable', () => {
    const state = createInitialGameState();

    const view = createSelectedTileActionsView(state, { row: 5, col: 5 }, { compact: true });

    expect(view.summary).toBe('Tile actions: none valid here yet');
    expect(view.actions).toEqual([]);
  });
});
