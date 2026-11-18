import { HEART } from '../gameLogic';
import { applyUnlockedGameCommand } from './commands';
import { createGameStateForMission, getMission, resolveRunUnlockedActions } from './missions';
import type { PlacementCommand } from './placement';

/** Explicit presentation fixture, never a campaign layout or balance recipe. */
export function createGraphicsBenchmarkState() {
  const mission = getMission('hold-20')!;
  const state = createGameStateForMission(mission.id)!;
  state.tiles = state.tiles.map(row => row.map(tile => ({ ...tile, kind: 'rock' })));
  for (let index = 0; index < 10; index++) {
    state.tiles[index][index].kind = 'dug';
    state.tiles[index][index + 1].kind = 'dug';
  }
  state.tiles[HEART.row][HEART.col].kind = 'heart';
  const commands: PlacementCommand[] = [
    { type: 'dig', row: 4, col: 3 }, { type: 'dig', row: 4, col: 2 },
    { type: 'dig', row: 6, col: 5 }, { type: 'dig', row: 6, col: 4 },
    { type: 'place-room', row: 4, col: 3, room: 'treasury' },
    { type: 'place-room', row: 4, col: 2, room: 'treasury' },
    { type: 'place-room', row: 6, col: 5, room: 'lair' },
    { type: 'place-room', row: 6, col: 4, room: 'lair' },
    { type: 'place-guard-zone', row: 6, col: 5 },
    { type: 'place-creature', row: 6, col: 5, creature: 'rat' },
    { type: 'place-trap', row: 8, col: 8, trap: 'spike-trap' },
  ];
  for (const command of commands) {
    const result = applyUnlockedGameCommand(state, command, resolveRunUnlockedActions(mission, state));
    if (!result.ok) throw new Error(`Invalid graphics benchmark setup: ${result.message}`);
  }
  return state;
}
