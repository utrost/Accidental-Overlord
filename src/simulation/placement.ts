import { creatureDefinitions } from '../content/creatures';
import { roomDefinitions } from '../content/rooms';
import { trapDefinitions } from '../content/traps';
import {
  GUARD_ZONE_MATERIAL_COST,
  canPlaceRat,
  inBounds,
  type RoomKind,
  type TrapKind,
} from '../gameLogic';
import type { GameCommand } from './events';
import type { CreatureKind, GameState } from './state';

export type PlacementCommand = Extract<
  GameCommand,
  | { type: 'dig' }
  | { type: 'place-room' }
  | { type: 'place-guard-zone' }
  | { type: 'place-trap' }
  | { type: 'rearm-trap' }
  | { type: 'place-creature' }
>;

export type PlacementFailureReason =
  | 'out-of-bounds'
  | 'not-rock'
  | 'not-adjacent-to-dungeon'
  | 'not-dug'
  | 'heart-tile'
  | 'insufficient-loot'
  | 'insufficient-materials'
  | 'unsupported-creature'
  | 'rat-capacity-full'
  | 'creature-already-present'
  | 'room-already-present'
  | 'trap-already-present'
  | 'no-trap-present'
  | 'trap-already-armed'
  | 'guard-zone-already-present';

export type PlacementResult = { ok: true } | { ok: false; reason: PlacementFailureReason };

export const placementFailureMessages: Record<PlacementFailureReason, string> = {
  'out-of-bounds': 'Outside the dungeon grid.',
  'not-rock': 'Needs an undug rock tile.',
  'not-adjacent-to-dungeon': 'Dig from an existing corridor or room.',
  'not-dug': 'Needs a dug tile.',
  'heart-tile': 'Cannot build on the Turnip Box.',
  'insufficient-loot': 'Not enough Loot.',
  'insufficient-materials': 'Not enough Materials.',
  'unsupported-creature': 'That creature cannot be directly stationed yet.',
  'rat-capacity-full': 'Need more lair space before stationing another rat.',
  'creature-already-present': 'A creature is already stationed there.',
  'room-already-present': 'A room already occupies that tile.',
  'trap-already-present': 'A trap is already armed on that tile.',
  'no-trap-present': 'No trap is present on that tile.',
  'trap-already-armed': 'That trap is already armed.',
  'guard-zone-already-present': 'A Guard Zone already marks that tile.',
};

export function describePlacementFailure(reason: PlacementFailureReason): string {
  return placementFailureMessages[reason];
}

export function validatePlacement(state: GameState, command: PlacementCommand): PlacementResult {
  if (!inBounds(command.row, command.col)) return fail('out-of-bounds');

  if (command.type === 'dig') return validateDig(state, command.row, command.col);
  if (command.type === 'rearm-trap') return validateTrapRearm(state, command.row, command.col);
  if (command.type === 'place-creature') return validateCreatureTerrainAndCost(state, command.row, command.col, command.creature);
  if (state.tiles[command.row][command.col].kind === 'heart') return fail('heart-tile');
  if (state.tiles[command.row][command.col].kind !== 'dug') return fail('not-dug');

  if (command.type === 'place-room') return validateRoom(state, command.row, command.col, command.room);
  if (command.type === 'place-guard-zone') return validateGuardZone(state, command.row, command.col);
  if (command.type === 'place-trap') return validateTrap(state, command.row, command.col, command.trap);
  return fail('out-of-bounds');
}

function validateDig(state: GameState, row: number, col: number): PlacementResult {
  if (state.tiles[row][col].kind !== 'rock') return fail('not-rock');
  if (!isAdjacentToDungeon(state, row, col)) return fail('not-adjacent-to-dungeon');
  if (state.resources.loot <= 0) return fail('insufficient-loot');
  return { ok: true };
}

function isAdjacentToDungeon(state: GameState, row: number, col: number): boolean {
  const neighbors = [
    { row: row - 1, col },
    { row: row + 1, col },
    { row, col: col - 1 },
    { row, col: col + 1 },
  ];

  return neighbors.some(point => (
    inBounds(point.row, point.col)
    && state.tiles[point.row][point.col].kind !== 'rock'
  ));
}

function validateRoom(state: GameState, row: number, col: number, room: RoomKind): PlacementResult {
  if (state.rooms[row][col] !== null) return fail('room-already-present');
  if (state.resources.materials < roomDefinitions[room].materialCost) return fail('insufficient-materials');
  return { ok: true };
}

function validateGuardZone(state: GameState, row: number, col: number): PlacementResult {
  if (state.guardZones[row][col] !== null) return fail('guard-zone-already-present');
  if (state.resources.materials < GUARD_ZONE_MATERIAL_COST) return fail('insufficient-materials');
  return { ok: true };
}

function validateTrap(state: GameState, row: number, col: number, trap: TrapKind): PlacementResult {
  if (state.traps[row][col] !== null) return fail('trap-already-present');
  if (state.resources.materials < trapDefinitions[trap].materialCost) return fail('insufficient-materials');
  return { ok: true };
}

function validateTrapRearm(state: GameState, row: number, col: number): PlacementResult {
  const trap = state.traps[row][col];
  if (!trap) return fail('no-trap-present');
  const definition = trapDefinitions[trap.kind];
  if (trap.usesRemaining >= definition.usesPerWave) return fail('trap-already-armed');
  const materialCost = definition.resetCost?.materials ?? 0;
  if (state.resources.materials < materialCost) return fail('insufficient-materials');
  return { ok: true };
}

function validateCreatureTerrainAndCost(state: GameState, row: number, col: number, creature: CreatureKind): PlacementResult {
  if (creature !== 'rat') return fail('unsupported-creature');
  if (state.tiles[row][col].kind === 'rock') return fail('not-dug');
  if (state.creatures.some(item => item.row === row && item.col === col)) return fail('creature-already-present');
  if (creature === 'rat' && !canPlaceRat(state.creatures.length, state.rooms)) return fail('rat-capacity-full');
  const definition = creatureDefinitions[creature];
  if (state.resources.loot < (definition.cost.loot ?? 0)) return fail('insufficient-loot');
  return { ok: true };
}

function fail(reason: PlacementFailureReason): PlacementResult {
  return { ok: false, reason };
}
