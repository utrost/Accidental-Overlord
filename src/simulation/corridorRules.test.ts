import { describe, expect, it } from 'vitest';
import { digTile } from '../gameLogic';
import { createInitialGameState } from './state';
import { getRatEngagementLimitAt } from './corridorRules';

describe('corridor engagement rules', () => {
  it('limits a narrow two-neighbor corridor tile to one rat engager', () => {
    const state = createInitialGameState();

    expect(getRatEngagementLimitAt(state, { row: 0, col: 2 })).toBe(1);
  });

  it('allows two rat engagers on a wider junction tile', () => {
    const state = createInitialGameState();
    digTile(state.tiles, state.resources, 1, 2, true);

    expect(getRatEngagementLimitAt(state, { row: 0, col: 2 })).toBe(2);
  });
});
