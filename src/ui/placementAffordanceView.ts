import { creatureDefinitions } from '../content/creatures';
import { roomDefinitions } from '../content/rooms';
import { trapDefinitions } from '../content/traps';
import { GUARD_ZONE_MATERIAL_COST, type RoomKind } from '../gameLogic';
import { DOOR_MATERIAL_COST, SEAL_MATERIAL_COST, describePlacementCommandFailure, type PlacementCommand, validatePlacement } from '../simulation/placement';
import { getProspectiveRoomGroupSize, getRoomGroupBonus } from '../simulation/roomGroups';
import type { GameState } from '../simulation/state';
import { effectiveCreature, effectiveRoomCost, effectiveTrap, effectiveDigMaterials } from '../simulation/effectiveRules';

export type PlacementAffordanceView = {
  message: string;
  highlightColor: number;
};

export function createPlacementAffordanceView(state: GameState, command: PlacementCommand): PlacementAffordanceView {
  const validation = validatePlacement(state, command);
  const prefix = createActionPrefix(state, command);
  if (!validation.ok) {
    return view(`${prefix}: ${describePlacementCommandFailure(state, command, validation.reason)}`, 0x8f8a96);
  }

  if (command.type === 'dig') {
    return view(`Dig preview: tap to carve rock. -1 Loot, +${effectiveDigMaterials(state)} ${effectiveDigMaterials(state)===1?'Material':'Materials'}, +1 Rumor.`, 0x7fd17f);
  }
  if (command.type === 'seal') {
    return view(`Seal preview: tap to close corridor for ${SEAL_MATERIAL_COST} Materials. Turnip route remains open.`, 0x7fd17f);
  }
  if (command.type === 'place-door') {
    return view(`Door preview: tap to build for ${DOOR_MATERIAL_COST} Materials. Blocks most heroes until a thief or wave-4 veteran fighter opens it.`, 0x7fd17f);
  }
  if (command.type === 'place-room') {
    return view(createRoomPlacementPreview(state, command.row, command.col, command.room, effectiveRoomCost(state,command.room)), 0x7fd17f);
  }
  if (command.type === 'place-guard-zone') {
    return view(`Guard preview: tap to build for ${GUARD_ZONE_MATERIAL_COST} ${materialWord(GUARD_ZONE_MATERIAL_COST)}.`, 0x7fd17f);
  }
  if (command.type === 'place-trap') {
    const definition = effectiveTrap(state);
    return view(`${definition.label} preview: tap to arm for ${definition.materialCost} ${materialWord(definition.materialCost)}.`, 0x7fd17f);
  }
  if (command.type === 'rearm-trap') {
    const definition = effectiveTrap(state);
    const cost = definition.resetCost?.materials ?? 0;
    return view(`${definition.label} preview: tap to rearm for ${cost} ${materialWord(cost)}.`, 0x7fd17f);
  }
  if (command.type === 'place-creature') {
    const definition = effectiveCreature(state,command.creature);
    const cost = definition.cost.loot ?? 0;
    return view(`${definition.label} preview: tap to station for ${cost} Loot.`, 0x7fd17f);
  }
  return view(`${prefix}: Unsupported action.`, 0x8f8a96);
}

function createActionPrefix(state: GameState, command: PlacementCommand): string {
  if (command.type === 'dig') return 'Dig preview';
  if (command.type === 'seal') return 'Seal preview';
  if (command.type === 'place-door') return 'Door preview';
  if (command.type === 'place-room') return `${roomLabel(command.room)} preview`;
  if (command.type === 'place-guard-zone') return 'Guard preview';
  if (command.type === 'place-trap') return `${trapDefinitions[command.trap].label} preview`;
  if (command.type === 'rearm-trap') {
    const trap = state.traps[command.row]?.[command.col];
    return `${trap ? trapDefinitions[trap.kind].label : 'Trap'} preview`;
  }
  if (command.type === 'place-creature') return `${creatureDefinitions[command.creature].label} preview`;
  return 'Action preview';
}

function roomLabel(room: RoomKind): string {
  return roomDefinitions[room].label;
}

function materialWord(amount: number): string {
  return amount === 1 ? 'Material' : 'Materials';
}

function createRoomPlacementPreview(state: GameState, row: number, col: number, room: RoomKind, materialCost: number): string {
  const definition = roomDefinitions[room];
  const prospectiveSize = getProspectiveRoomGroupSize(state.rooms, { row, col }, room);
  const footprintBonus = getRoomGroupBonus(prospectiveSize);
  const buildText = `Build for ${materialCost} ${materialWord(materialCost)}.`;
  if (room === 'lair') {
    return footprintBonus > 0
      ? `${definition.label} preview: extends footprint to ${prospectiveSize} connected ${pluralize('tile', prospectiveSize)} with +${footprintBonus} footprint capacity bonus. ${buildText}`
      : `${definition.label} preview: single tile adds +1 rat capacity; connect another Lair to unlock a +1 footprint bonus. ${buildText}`;
  }
  return footprintBonus > 0
    ? `${definition.label} preview: extends footprint to ${prospectiveSize} connected ${pluralize('tile', prospectiveSize)} with +${footprintBonus} vault pressure bonus. ${buildText}`
    : `${definition.label} preview: single tile adds +1 Rumor pressure; connect another Treasury to unlock a +1 vault pressure bonus. ${buildText}`;
}

function pluralize(word: string, count: number): string {
  return count === 1 ? word : `${word}s`;
}

function view(message: string, highlightColor: number): PlacementAffordanceView {
  return { message, highlightColor };
}
