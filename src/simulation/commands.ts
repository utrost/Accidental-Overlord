import {trapModuleRules} from './trapModules';
import {recordStoryConstruction} from './cellarStories';
import type { MissionUnlockedAction } from './missions';
import { recordLessonCommand } from './lessonGoals';
import { getConnectedRoomGroup, getRoomGroupBonus } from './roomGroups';
import { roomDefinitions } from '../content/rooms';
import {
  GUARD_ZONE_MATERIAL_COST,
  digTile,
  placeGuardZone,
} from '../gameLogic';
import type { GameCommand, SimEvent } from './events';
import type { CreatureKind, CreatureState, EntityId, GameState } from './state';
import { chooseAssignableGuardZone } from './guardZoneAssignment';
import { DOOR_MATERIAL_COST, SEAL_MATERIAL_COST, describePlacementCommandFailure, type PlacementCommand, type PlacementFailureReason, validatePlacement } from './placement';
import { effectiveCapacity, effectiveCreature, effectiveRoomCost, effectiveTrap, effectiveDigMaterials, effectiveFungusBudget, effectiveGooseBudget, runUpgradeEffect } from './effectiveRules';

export type CommandOptions = {
  entityId?: EntityId;
};

export type CommandResult =
  | { ok: true; message: string; events: SimEvent[]; placedCreature?: CreatureState }
  | { ok: false; reason: PlacementFailureReason; message: string; events: SimEvent[] };

export function requiredPlacementAction(command: PlacementCommand): MissionUnlockedAction {
  if (command.type === 'place-creature' && (command.creature === 'fungus' || command.creature === 'goose')) return 'place-support';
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
  if (result.ok && isPlacementCommand(command)) {recordLessonCommand(state, command);recordStoryConstruction(state,command);}
  return result;
}

function executePlacement(state: GameState, command: GameCommand, options?: CommandOptions): CommandResult {
  if (!isPlacementCommand(command)) return failure('out-of-bounds', 'Unsupported command for placement executor.');

  const validation = validatePlacement(state, command);
  if (!validation.ok) return failure(validation.reason, describePlacementCommandFailure(state, command, validation.reason));

  if (command.type === 'dig') {
    digTile(state.tiles, state.resources, command.row, command.col);
    state.resources.materials -= 2 - effectiveDigMaterials(state);
    return success(`Dug rock into corridor. -1 Loot, +${effectiveDigMaterials(state)} ${effectiveDigMaterials(state)===1?'Material':'Materials'}, +1 Rumor.`);
  }

  if (command.type === 'seal') {
    state.tiles[command.row][command.col].kind = 'rock';
    state.resources.materials -= SEAL_MATERIAL_COST;
    return success(`Corridor sealed. -${SEAL_MATERIAL_COST} Materials. Heroes can still reach the Turnip Box.`);
  }

  if (command.type === 'place-room') {
    const materialCost=effectiveRoomCost(state,command.room);
    state.rooms[command.row][command.col]=command.room;
    state.resources.materials-=materialCost;
    return success(createRoomBuiltMessage(state, command.row, command.col, command.room, materialCost));
  }

  if (command.type === 'place-guard-zone') {
    placeGuardZone(state.guardZones, state.tiles, state.resources, command.row, command.col);
    return success(`Guard zone built. -${GUARD_ZONE_MATERIAL_COST} materials. Rats stationed nearby will defend its radius.`);
  }

  if (command.type === 'place-trap') {
    const definition = effectiveTrap(state);
    state.traps[command.row][command.col]={kind:command.trap,usesRemaining:definition.usesPerWave};
    state.resources.materials-=definition.materialCost;
    return success(`${definition.label} armed. -${definition.materialCost} materials. Triggers once, then can be manually rearmed for ${definition.resetCost?.materials ?? 0} materials after firing.`);
  }

  if (command.type === 'place-door') {
    state.doors[command.row][command.col] = { state: 'closed' };
    state.resources.materials -= DOOR_MATERIAL_COST;
    return success(`Door built. -${DOOR_MATERIAL_COST} Materials. Closed to most heroes; thieves and wave-4 veteran fighters can open it during a wave.`);
  }

  if (command.type === 'rearm-trap') {
    const trap = state.traps[command.row][command.col]!;
    const definition = trapModuleRules(state,trap);
    const materialCost = definition.resetCost;
    state.resources.materials -= materialCost;
    trap.usesRemaining = definition.uses;
    return success(`${definition.label} rearmed. -${materialCost} materials.`);
  }

  if (command.type === 'place-creature') {
    const placement = placeCreature(state, command.creature, command.row, command.col, options?.entityId ?? `${command.creature}-${state.creatures.length + 1}`);
    const message = createCreaturePlacedMessage(state, placement.placedCreature, placement.assignmentReason);
    return success(message, placement.placedCreature);
  }

  return failure('out-of-bounds', 'Unsupported command for placement executor.');
}

function placeCreature(state: GameState, kind: CreatureKind, row: number, col: number, id: EntityId): { placedCreature: CreatureState; assignmentReason: 'covered-open' | 'nearest-open' | 'rerouted-open' | 'all-full' | 'none' } {
  const ratDefinition = effectiveCreature(state,kind);
  const assignment = chooseAssignableGuardZone(state, { row, col });
  const placedCreature: CreatureState = {
    id,
    kind,
    row,
    col,
    hp: ratDefinition.hp,
    cooldown: 0,
    home: kind === 'fungus' ? undefined : kind === 'goose' ? {row,col,radius:2,capacity:1} : assignment.zone ?? undefined,
    ...((kind === 'fungus' || kind === 'goose') ? { supportRemaining: 0 } : {}),
  };
  state.creatures.push(placedCreature);
  state.resources.loot -= ratDefinition.cost.loot ?? 0;
  return { placedCreature, assignmentReason: assignment.reason };
}

function createCreaturePlacedMessage(state: GameState, creature: CreatureState, assignmentReason: 'covered-open' | 'nearest-open' | 'rerouted-open' | 'all-full' | 'none'): string {
  if (creature.kind === 'goose') return `Angry Goose stationed. Fixed territory: range 2 along open paths. Next raid: ${effectiveGooseBudget(state)} honks, each halving movement for 1 second; targets then resist for 2 seconds. No melee. Put allies beside its crossing.`;
  if (creature.kind === 'fungus') return `Fungus Tender planted. Stationary support: heals living defenders through open paths within 2 tiles${runUpgradeEffect(state,'fungusLairRange') ? ', or 3 steps entirely through connected Lairs' : ''}. Next raid: up to ${effectiveFungusBudget(state)} healing HP. No healing between raids.`;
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
  const clusterSize = getConnectedRoomGroup(state.rooms, { row, col })!.size;
  const footprintBonus = getRoomGroupBonus(clusterSize);
  if (room === 'lair') {
    const clusterText = footprintBonus > 0 ? ` Connected Lair footprint: ${clusterSize} tiles; +${footprintBonus} capacity bonus.` : ' Connect Lairs for a +1 footprint capacity bonus.';
    return `${definition.label} tile built. -${materialCost} materials. Rat capacity now ${effectiveCapacity(state)}.${clusterText}`;
  }
  if (room !== 'treasury') return `${definition.label} tile built. -${materialCost} materials.`;

  const clusterLabel = clusterSize === 1 ? '1 tile' : `${clusterSize} connected tiles`;
  const baseRumor = clusterSize * (roomDefinitions.treasury.effects.waveRumor ?? 0);
  const bonusText = footprintBonus > 0 ? ` (+${footprintBonus} vault pressure bonus)` : '';
  return `${definition.label} tile built. -${materialCost} materials. Vault cluster: ${clusterLabel}; +${baseRumor + footprintBonus} Rumor pressure at wave start${bonusText} and ${state.resources.loot} Loot at risk.`;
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
