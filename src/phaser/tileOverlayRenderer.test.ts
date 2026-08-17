import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../simulation/state';
import { createTileOverlayRenderPlan } from './tileOverlayRenderer';

describe('tile overlay renderer plan', () => {
  it('collects path, prep-risk labels, and passive tile focus outside the Phaser scene', () => {
    const state = createInitialGameState();
    state.rooms[0][1] = 'treasury';
    state.traps[0][2] = { kind: 'spike-trap', usesRemaining: 0 };

    const plan = createTileOverlayRenderPlan({
      state,
      mode: 'pan',
      focusedTile: { row: 0, col: 1 },
      showPrepRiskLabels: true,
    });

    expect(plan.previewPathKeys.has('0,0')).toBe(true);
    expect(plan.prepRiskLabels.get('0,1')?.text).toBe('RISK 18');
    expect(plan.prepRiskLabels.get('0,2')?.text).toBe('REARM 1M');
    expect(plan.focus?.message).toContain('Treasury vault');
    expect(plan.focus?.actionsSummary).toBe('Tile actions: INSPECT');
  });

  it('adds contextual valid action proposals to passive dug-tile focus', () => {
    const state = createInitialGameState();
    state.resources.materials = 4;
    state.resources.loot = 2;

    const plan = createTileOverlayRenderPlan({
      state,
      mode: 'pan',
      focusedTile: { row: 0, col: 1 },
      showPrepRiskLabels: false,
    });

    expect(plan.focus?.actionsSummary).toBe('Tile actions: TRAP · GUARD · TRES · LAIR · RAT');
  });

  it('returns selected-action focus and can suppress prep-risk labels', () => {
    const state = createInitialGameState();

    const plan = createTileOverlayRenderPlan({
      state,
      mode: 'trap',
      focusedTile: { row: 0, col: 1 },
      showPrepRiskLabels: false,
    });

    expect(plan.prepRiskLabels.size).toBe(0);
    expect(plan.focus?.message).toContain('Spike Trap');
  });
});
