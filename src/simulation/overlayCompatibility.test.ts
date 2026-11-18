import { describe, expect, it } from 'vitest';
import { applyGameCommand } from './commands';
import { createInitialGameState } from './state';
import type { PlacementCommand } from './placement';

describe('plain-corridor Door compatibility', () => {
  const door = { type: 'place-door', row: 0, col: 1 } as const;
  const overlays: PlacementCommand[] = [
    { type: 'place-room', row: 0, col: 1, room: 'lair' },
    { type: 'place-room', row: 0, col: 1, room: 'treasury' },
    { type: 'place-trap', row: 0, col: 1, trap: 'spike-trap' },
    { type: 'place-guard-zone', row: 0, col: 1 },
  ];
  for (const overlay of overlays) for (const reverse of [false, true]) {
    it(`rejects ${overlay.type} with Door, reverse=${reverse}, without spending`, () => {
      const state = createInitialGameState();
      state.resources.materials = 100;
      for (const col of [0, 1, 2]) applyGameCommand(state, { type: 'dig', row: 1, col });
      const [first, second] = reverse ? [overlay, door] : [door, overlay];
      expect(applyGameCommand(state, first).ok).toBe(true);
      const snapshot = structuredClone(state);
      expect(applyGameCommand(state, second).ok).toBe(false);
      expect(state).toEqual(snapshot);
    });
  }
});
