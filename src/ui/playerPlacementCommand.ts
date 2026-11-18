import { effectiveCapacity } from '../simulation/effectiveRules';
import { roomDefinitions } from '../content/rooms';
import { trapDefinitions } from '../content/traps';
import { type GridPoint, type RoomKind } from '../gameLogic';
import { applyUnlockedGameCommand, type CommandOptions, type CommandResult } from '../simulation/commands';
import type { MissionUnlockedAction } from '../simulation/missions';
import type { PlacementCommand } from '../simulation/placement';
import type { GameState } from '../simulation/state';

export type PlayerPlacementMode = 'dig' | 'seal' | 'door' | 'rat' | 'fungus' | 'goose' | 'guard' | 'trap' | RoomKind;

export function applyPlayerPlacementCommand(state: GameState, command: PlacementCommand, unlockedActions?: readonly MissionUnlockedAction[], options?: CommandOptions): CommandResult {
  return applyUnlockedGameCommand(state, command, unlockedActions, options);
}

export function createPlayerPlacementCommand(
  state: GameState,
  mode: PlayerPlacementMode,
  tile: GridPoint,
): PlacementCommand {
  if (mode === 'dig') return { type: 'dig', row: tile.row, col: tile.col };
  if (mode === 'seal') return { type: 'seal', row: tile.row, col: tile.col };
  if (mode === 'door') return { type: 'place-door', row: tile.row, col: tile.col };
  if (mode === 'goose') return {type:'place-creature',row:tile.row,col:tile.col,creature:'goose'};
  if (mode === 'fungus') return { type: 'place-creature', row: tile.row, col: tile.col, creature: 'fungus' };
  if (mode === 'rat') return { type: 'place-creature', row: tile.row, col: tile.col, creature: 'rat' };
  if (mode === 'guard') return { type: 'place-guard-zone', row: tile.row, col: tile.col };
  if (mode === 'trap') {
    return state.traps[tile.row]?.[tile.col]
      ? { type: 'rearm-trap', row: tile.row, col: tile.col }
      : { type: 'place-trap', row: tile.row, col: tile.col, trap: 'spike-trap' };
  }
  if (mode === 'treasury' || mode === 'lair') return { type: 'place-room', row: tile.row, col: tile.col, room: mode };
  return { type: 'dig', row: tile.row, col: tile.col };
}

export function describePlayerPlacementResult(
  state: GameState,
  command: PlacementCommand,
  result: CommandResult,
): string {
  if (result.ok) return result.message;
  if (command.type === 'place-creature' && result.reason === 'rat-capacity-full') {
    return `Need more lair space. Rats: ${state.creatures.length}/${effectiveCapacity(state)}.`;
  }
  if (command.type === 'place-room') return `${roomDefinitions[command.room].label}: ${result.message}`;
  if (command.type === 'place-trap') return `${trapDefinitions[command.trap].label}: ${result.message}`;
  return result.message;
}
