import type { MissionUnlockedAction } from './missions';
import { recordLessonCommand } from './lessonGoals';
import { creatureDefinitions } from '../content/creatures';
import { roomDefinitions } from '../content/rooms';
import { trapDefinitions } from '../content/traps';
import {
  GUARD_ZONE_MATERIAL_COST,
  digTile,
  getRatCapacity,
  placeGuardZone,
  placeRoom,
  placeTrap,
} from '../gameLogic';
import type { GameCommand, SimEvent } from './events';
import type { CreatureState, EntityId, GameState } from './state';
import { chooseAssignableGuardZone } from './guardZoneAssignment';
import { DOOR_MATERIAL_COST, SEAL_MATERIAL_COST, describePlacementCommandFailure, type PlacementCommand, type PlacementFailureReason, validatePlacement } from './placement';

export type CommandOptions = {
  entityId?: EntityId;
};

export type CommandResult =
  | { ok: true; message: string; events: SimEvent[]; placedCreature?: CreatureState }
  | { ok: false; reason: PlacementFailureReason; message: string; events: SimEvent[] };

export function requiredPlacementAction(command: PlacementCommand): MissionUnlockedAction {
  if (command.type === 'place-room') return command.room === 'treasury' ? 'place-treasury' : 'place-lair';
  return command.type;
}

export function applyUnlockedGameCommand(state: GameState, command: PlacementCommand, unlockedActions?: readonly MissionUnlockedAction[], options?: CommandOptions): CommandResult {
  if (unlockedActions && !unlockedActions.includes(requiredPlacementAction(command))) {
    const message = 'That tool is not available in this mission yet.';
    return { ok: false, reason: 'locked-action', message, events: [{ type: 'message', text: message }] };
  }
  return applyGameCommand(state, command, options);
}

export function applyGameCommand(state: GameState, command: PlacementCommand, options?: CommandOptions): CommandResult;
export function applyGameCommand(state: GameState, command: GameCommand, options?: CommandOptions): CommandResult {
  const result = executePlacement(state, command, options);
  if (result.ok && isPlacementCommand(command)) recordLessonCommand(state, command);
  return result;
}

function executePlacement(state: GameState, command: GameCommand, options?: CommandOptions): CommandResult {
  if (!isPlacementCommand(command)) return failure('out-of-bounds', 'Unsupported command for placement executor.');

  const validation = validatePlacement(state, command);
  if (!validation.ok) return failure(validation.reason, describePlacementCommandFailure(state, command, validation.reason));

  if (command.type === 'dig') {
    digTile(state.tiles, state.resources, command.row, command.col);
    return success(`Dug rock into corridor. -1 Loot, +2 Materials, +1 Rumor.`);
  }

  if (command.type === 'seal') {
    state.tiles[command.row][command.col].kind = 'rock';
    state.resources.materials -= SEAL_MATERIAL_COST;
    return success(`Corridor sealed. -${SEAL_MATERIAL_COST} Materials. Heroes can still reach the Turnip Box.`);
  }

  if (command.type === 'place-room') {
    placeRoom(state.rooms, state.tiles, state.resources, command.row, command.col, command.room);
    const definition = roomDefinitions[command.room];
    return success(createRoomBuiltMessage(state, command.row, command.col, command.room, definition.materialCost));
  }

  if (command.type === 'place-guard-zone') {
    placeGuardZone(state.guardZones, state.tiles, state.resources, command.row, command.col);
    return success(`Guard zone built. -${GUARD_ZONE_MATERIAL_COST} materials. Rats stationed nearby will defend its radius.`);
  }

  if (command.type === 'place-trap') {
    placeTrap(state.traps, state.tiles, state.resources, command.row, command.col, command.trap);
    const definition = trapDefinitions[command.trap];
    return success(`${definition.label} armed. -${definition.materialCost} materials. Triggers once, then can be manually rearmed for ${definition.resetCost?.materials ?? 0} materials after firing.`);
  }

  if (command.type === 'place-door') {
    state.doors[command.row][command.col] = { state: 'closed' };
    state.resources.materials -= DOOR_MATERIAL_COST;
    return success(`Door built. -${DOOR_MATERIAL_COST} Materials. Closed to most heroes; thieves and wave-4 veteran fighters can open it during a wave.`);
  }

  if (command.type === 'rearm-trap') {
    const trap = state.traps[command.row][command.col]!;
    const definition = trapDefinitions[trap.kind];
    const materialCost = definition.resetCost?.materials ?? 0;
    state.resources.materials -= materialCost;
    trap.usesRemaining = definition.usesPerWave;
    return success(`${definition.label} rearmed. -${materialCost} materials.`);
  }

  if (command.type === 'place-creature') {
    const placement = placeCreature(state, command.row, command.col, options?.entityId ?? `${command.creature}-${state.creatures.length + 1}`);
    const message = createCreaturePlacedMessage(placement.placedCreature, placement.assignmentReason);
    return success(message, placement.placedCreature);
  }

  return failure('out-of-bounds', 'Unsupported command for placement executor.');
}

function placeCreature(state: GameState, row: number, col: number, id: EntityId): { placedCreature: CreatureState; assignmentReason: 'covered-open' | 'nearest-open' | 'rerouted-open' | 'all-full' | 'none' } {
  const ratDefinition = creatureDefinitions.rat;
  const assignment = chooseAssignableGuardZone(state, { row, col });
  const placedCreature: CreatureState = {
    id,
    kind: 'rat',
    row,
    col,
    hp: ratDefinition.hp,
    cooldown: 0,
    home: assignment.zone ?? undefined,
  };
  state.creatures.push(placedCreature);
  state.resources.loot -= ratDefinition.cost.loot ?? 0;
  return { placedCreature, assignmentReason: assignment.reason };
}

function createCreaturePlacedMessage(creature: CreatureState, assignmentReason: 'covered-open' | 'nearest-open' | 'rerouted-open' | 'all-full' | 'none'): string {
  if (creature.home && assignmentReason === 'rerouted-open') {
    return `Rat stationed for guard zone ${creature.home.row},${creature.home.col} because closer zones are full. It will walk home and respond inside that territory.`;
  }
  if (creature.home) {
    return `Rat stationed for guard zone ${creature.home.row},${creature.home.col}. It will respond inside that territory.`;
  }
  if (assignmentReason === 'all-full') {
    return 'Rat stationed without a guard zone because all zones are full. It will fight autonomously if heroes pass nearby.';
  }
  return 'Rat stationed. It will fight autonomously if heroes pass nearby.';
}

function createRoomBuiltMessage(state: GameState, row: number, col: number, room: keyof typeof roomDefinitions, materialCost: number): string {
  const definition = roomDefinitions[room];
  if (room === 'lair') {
    const clusterSize = getConnectedRoomSize(state, row, col, room);
    const clusterText = clusterSize >= 2 ? ` Connected Lair footprint: ${clusterSize} tiles; +1 capacity bonus.` : ' Connect Lairs for a +1 footprint capacity bonus.';
    return `${definition.label} tile built. -${materialCost} materials. Rat capacity now ${getRatCapacity(state.rooms)}.${clusterText}`;
  }
  if (room !== 'treasury') return `${definition.label} tile built. -${materialCost} materials.`;

  const clusterSize = getConnectedRoomSize(state, row, col, room);
  const clusterLabel = clusterSize === 1 ? '1 tile' : `${clusterSize} connected tiles`;
  const baseRumor = clusterSize * (roomDefinitions.treasury.effects.waveRumor ?? 0);
  const vaultBonus = clusterSize >= 2 ? 1 : 0;
  const bonusText = vaultBonus > 0 ? ` (+${vaultBonus} vault pressure bonus)` : '';
  return `${definition.label} tile built. -${materialCost} materials. Vault cluster: ${clusterLabel}; +${baseRumor + vaultBonus} Rumor pressure at wave start${bonusText} and ${state.resources.loot} Loot at risk.`;
}

function getConnectedRoomSize(state: GameState, row: number, col: number, room: keyof typeof roomDefinitions): number {
  const visited = new Set<string>();
  const pending = [{ row, col }];
  let count = 0;

  while (pending.length > 0) {
    const current = pending.pop()!;
    const key = `${current.row},${current.col}`;
    if (visited.has(key)) continue;
    visited.add(key);
    if (state.rooms[current.row]?.[current.col] !== room) continue;
    count += 1;
    pending.push(
      { row: current.row - 1, col: current.col },
      { row: current.row + 1, col: current.col },
      { row: current.row, col: current.col - 1 },
      { row: current.row, col: current.col + 1 },
    );
  }

  return count;
}

function success(message: string, placedCreature?: CreatureState): CommandResult {
  return { ok: true, message, events: [{ type: 'message', text: message }], placedCreature };
}

function failure(reason: PlacementFailureReason, message: string): CommandResult {
  return { ok: false, reason, message, events: [{ type: 'message', text: message }] };
}

function isPlacementCommand(command: GameCommand): command is PlacementCommand {
  return ['dig', 'seal', 'place-room', 'place-guard-zone', 'place-trap', 'place-door', 'rearm-trap', 'place-creature'].includes(command.type);
}
