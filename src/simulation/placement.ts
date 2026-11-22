import {trapModuleRules} from './trapModules';
import { isDeliveryTile } from './deliveryIncident';
import { activeEntries, boxPoint, escapeEntry, gridContains } from './board';
import { creatureDefinitions } from '../content/creatures';
import { roomDefinitions } from '../content/rooms';
import { trapDefinitions } from '../content/traps';
import {
  GUARD_ZONE_MATERIAL_COST,
  type RoomKind,
  type TrapKind,
} from '../gameLogic';
import type { GameCommand } from './events';
import type { CreatureKind, GameState } from './state';
import { findGridPath } from './pathfinding';
import { findHeroPath } from './entityRules';
import { effectiveCapacity, effectiveCreature, effectiveRoomCost, effectiveTrap } from './effectiveRules';

export type PlacementCommand = Extract<
  GameCommand,
  | { type: 'dig' }
  | { type: 'seal' }
  | { type: 'place-room' }
  | { type: 'place-guard-zone' }
  | { type: 'place-trap' }
  | { type: 'place-door' }
  | { type: 'rearm-trap' }
  | { type: 'place-creature' }
>;

export type PlacementFailureReason =
  | 'delivery-tile'
  | 'reserved-entry'
  | 'locked-action'
  | 'terminal-phase'
  | 'not-prep-phase'
  | 'out-of-bounds'
  | 'not-rock'
  | 'not-adjacent-to-dungeon'
  | 'not-dug'
  | 'heart-tile'
  | 'insufficient-loot'
  | 'insufficient-materials'
  | 'needs-lair'
  | 'unsupported-creature'
  | 'rat-capacity-full'
  | 'creature-already-present'
  | 'room-already-present'
  | 'trap-already-present'
  | 'door-already-present'
  | 'no-trap-present'
  | 'trap-already-armed'
  | 'guard-zone-already-present'
  | 'turnip-route-blocked';

export type PlacementResult = { ok: true } | { ok: false; reason: PlacementFailureReason };

export const placementFailureMessages: Record<PlacementFailureReason, string> = {
  'delivery-tile': 'Keep the delivery crate clear. Defend beside it; this crate must survive too.',
  'reserved-entry':'Entrances are reserved for arriving and escaping intruders. Build beside the entrance.',
  'locked-action': 'That tool is not available in this mission yet.',
  'terminal-phase': 'The run is over. Press C or RESET before changing the cellar.',
  'not-prep-phase': 'Can only seal corridors between waves.',
  'out-of-bounds': 'Outside the dungeon grid.',
  'not-rock': 'Needs an undug rock tile.',
  'not-adjacent-to-dungeon': 'Dig from an existing corridor or room.',
  'not-dug': 'Needs a dug tile.',
  'heart-tile': 'Cannot build on the Turnip Box.',
  'insufficient-loot': 'Not enough Loot.',
  'insufficient-materials': 'Not enough Materials.',
  'needs-lair': 'Fungus Tenders need a Lair tile and an open path within two tiles of their patients.',
  'unsupported-creature': 'That creature cannot be directly stationed yet.',
  'rat-capacity-full': 'Need more lair space before stationing another rat.',
  'creature-already-present': 'A creature is already stationed there.',
  'room-already-present': 'A room already occupies that tile.',
  'trap-already-present': 'A trap is already armed on that tile.',
  'door-already-present': 'A door already controls that corridor.',
  'no-trap-present': 'No trap is present on that tile.',
  'trap-already-armed': 'That trap is already armed.',
  'guard-zone-already-present': 'A Guard Zone already marks that tile.',
  'turnip-route-blocked': 'Turnip route must stay open.',
};

export const SEAL_MATERIAL_COST = 2;
export const DOOR_MATERIAL_COST = 2;

export type TileOverlay = 'door' | 'room' | 'trap' | 'guard-zone';
/** Rooms, traps and territory may overlap; a Door owns a plain corridor. */
export const overlayCompatibility: Record<TileOverlay, readonly TileOverlay[]> = {
  door: [], room: ['trap', 'guard-zone'], trap: ['room', 'guard-zone'], 'guard-zone': ['room', 'trap'],
};

function validateOverlayCompatibility(state: GameState, command: PlacementCommand): PlacementResult {
  const candidate: TileOverlay | null = command.type === 'place-door' ? 'door'
    : command.type === 'place-room' ? 'room' : command.type === 'place-trap' ? 'trap'
      : command.type === 'place-guard-zone' ? 'guard-zone' : null;
  if (!candidate) return { ok: true };
  const { row, col } = command;
  const occupied: [TileOverlay, boolean, PlacementFailureReason][] = [
    ['door', Boolean(state.doors[row][col]), 'door-already-present'],
    ['room', Boolean(state.rooms[row][col]), 'room-already-present'],
    ['trap', Boolean(state.traps[row][col]), 'trap-already-present'],
    ['guard-zone', Boolean(state.guardZones[row][col]), 'guard-zone-already-present'],
  ];
  const conflict = occupied.find(([kind, present]) => present && !overlayCompatibility[candidate].includes(kind));
  return conflict ? fail(conflict[2]) : { ok: true };
}

export function describePlacementFailure(reason: PlacementFailureReason): string {
  return placementFailureMessages[reason];
}

export function describePlacementCommandFailure(
  state: GameState,
  command: PlacementCommand,
  reason: PlacementFailureReason,
): string {
  if (reason === 'turnip-route-blocked' && state.delivery) return 'Keep ordinary routes open to BOTH the Turnip Box and delivery crate, including when every Door closes.';
  if (reason === 'insufficient-materials') return describeMaterialShortage(state, command);
  if (reason === 'insufficient-loot') return describeLootShortage(state,command);
  if (reason === 'not-dug') return describeDugTerrainRequirement(command);
  return describePlacementFailure(reason);
}

export function validatePlacement(state: GameState, command: PlacementCommand): PlacementResult {
  if (state.phase === 'run-won' || state.phase === 'game-over') return fail('terminal-phase');
  if (!gridContains(state.tiles, command.row, command.col)) return fail('out-of-bounds');
  if(isDeliveryTile(state,command))return fail('delivery-tile');
  if(state.survival&&command.type!=='dig'&&activeEntries(state,Number.MAX_SAFE_INTEGER).some(e=>e.row===command.row&&e.col===command.col))return fail('reserved-entry');

  if (command.type === 'dig') return validateDig(state, command.row, command.col);
  if (command.type === 'seal') return validateSeal(state, command.row, command.col);
  if (command.type === 'rearm-trap') return validateTrapRearm(state, command.row, command.col);
  if (command.type === 'place-creature') return validateCreatureTerrainAndCost(state, command.row, command.col, command.creature);
  if (state.tiles[command.row][command.col].kind === 'heart') return fail('heart-tile');
  if (state.tiles[command.row][command.col].kind !== 'dug') return fail('not-dug');
  const compatibility = validateOverlayCompatibility(state, command);
  if (!compatibility.ok) return compatibility;

  if (command.type === 'place-room') return validateRoom(state, command.row, command.col, command.room);
  if (command.type === 'place-guard-zone') return validateGuardZone(state, command.row, command.col);
  if (command.type === 'place-trap') return validateTrap(state, command.row, command.col, command.trap);
  if (command.type === 'place-door') return validateDoor(state, command.row, command.col);
  return fail('out-of-bounds');
}

function validateDig(state: GameState, row: number, col: number): PlacementResult {
  if (state.tiles[row][col].kind !== 'rock') return fail('not-rock');
  if (!isAdjacentToDungeon(state, row, col)) return fail('not-adjacent-to-dungeon');
  if (state.resources.loot <= 0) return fail('insufficient-loot');
  return { ok: true };
}

function validateSeal(state: GameState, row: number, col: number): PlacementResult {
  if (state.phase !== 'preparing' && state.phase !== 'wave-complete') return fail('not-prep-phase');
  if (state.tiles[row][col].kind === 'heart') return fail('heart-tile');
  if (state.tiles[row][col].kind !== 'dug') return fail('not-dug');
  if (state.rooms[row][col] !== null) return fail('room-already-present');
  if (state.traps[row][col] !== null) return fail('trap-already-present');
  if (state.guardZones[row][col] !== null) return fail('guard-zone-already-present');
  if (state.doors[row][col] !== null) return fail('door-already-present');
  if (state.creatures.some(creature => creature.row === row && creature.col === col)) return fail('creature-already-present');
  if (state.heroes.some(hero => hero.row === row && hero.col === col)) return fail('creature-already-present');
  if (state.resources.materials < SEAL_MATERIAL_COST) return fail('insufficient-materials');
  if (!turnipRouteRemainsOpen(state, row, col, 'seal')) return fail('turnip-route-blocked');
  return { ok: true };
}

function turnipRouteRemainsOpen(state: GameState, row: number, col: number, edit: 'seal' | 'door'): boolean {
  const tiles = state.tiles.map(line => line.map(tile => ({ ...tile })));
  const doors = state.doors.map(line => line.map(door => door ? { ...door } : null));
  if (edit === 'seal') tiles[row][col].kind = 'rock';
  else doors[row][col] = { state: 'closed' };
  // The permanent ordinary route must survive every Door closing at wave end.
  const hasPermanentRoute = permanentOrdinaryRoutes({...state,tiles,doors}).every(path=>path.length>0);
  // Active heroes use the actual open/closed states and their own opener ability.
  // Doors only close after all heroes have left, so an open crossing is safe now.
  return hasPermanentRoute && activePlacementEscapeRoutes({...state,tiles,doors}).every(path=>path.length>0);
}

function isAdjacentToDungeon(state: GameState, row: number, col: number): boolean {
  const neighbors = [
    { row: row - 1, col },
    { row: row + 1, col },
    { row, col: col - 1 },
    { row, col: col + 1 },
  ];

  return neighbors.some(point => (
    gridContains(state.tiles, point.row, point.col)
    && state.tiles[point.row][point.col].kind !== 'rock'
  ));
}

function validateRoom(state: GameState, row: number, col: number, room: RoomKind): PlacementResult {
  if (state.rooms[row][col] !== null) return fail('room-already-present');
  if (state.resources.materials < effectiveRoomCost(state,room)) return fail('insufficient-materials');
  return { ok: true };
}

function validateGuardZone(state: GameState, row: number, col: number): PlacementResult {
  if (state.guardZones[row][col] !== null) return fail('guard-zone-already-present');
  if (state.resources.materials < GUARD_ZONE_MATERIAL_COST) return fail('insufficient-materials');
  return { ok: true };
}


function validateDoor(state: GameState, row: number, col: number): PlacementResult {
  if (state.rooms[row][col] !== null) return fail('room-already-present');
  if (state.traps[row][col] !== null) return fail('trap-already-present');
  if (state.guardZones[row][col] !== null) return fail('guard-zone-already-present');
  if (state.doors[row][col] !== null) return fail('door-already-present');
  if (state.creatures.some(creature => creature.row === row && creature.col === col)) return fail('creature-already-present');
  if (state.heroes.some(hero => hero.row === row && hero.col === col)) return fail('creature-already-present');
  if (state.resources.materials < DOOR_MATERIAL_COST) return fail('insufficient-materials');
  if (!turnipRouteRemainsOpen(state, row, col, 'door')) return fail('turnip-route-blocked');
  return { ok: true };
}

function validateTrap(state: GameState, row: number, col: number, trap: TrapKind): PlacementResult {
  if (state.traps[row][col] !== null) return fail('trap-already-present');
  if (state.resources.materials < effectiveTrap(state).materialCost) return fail('insufficient-materials');
  return { ok: true };
}

function validateTrapRearm(state: GameState, row: number, col: number): PlacementResult {
  const trap = state.traps[row][col];
  if (!trap) return fail('no-trap-present');
  const definition = trapModuleRules(state,trap);
  if (trap.usesRemaining >= definition.uses) return fail('trap-already-armed');
  const materialCost = definition.resetCost;
  if (state.resources.materials < materialCost) return fail('insufficient-materials');
  return { ok: true };
}

function validateCreatureTerrainAndCost(state: GameState, row: number, col: number, creature: CreatureKind): PlacementResult {
  if (creature !== 'rat' && !((creature === 'fungus' || creature === 'goose') && state.survival)) return fail('unsupported-creature');
  if ((creature === 'fungus' || creature === 'goose') && state.phase !== 'preparing' && state.phase !== 'wave-complete') return fail('not-prep-phase');
  if (creature === 'fungus' && state.rooms[row][col] !== 'lair') return fail('needs-lair');
  if (state.tiles[row][col].kind === 'rock') return fail('not-dug');
  if (state.creatures.some(item => item.row === row && item.col === col)) return fail('creature-already-present');
  if (state.creatures.length >= effectiveCapacity(state)) return fail('rat-capacity-full');
  const definition = effectiveCreature(state,creature);
  if (state.resources.loot < (definition.cost.loot ?? 0)) return fail('insufficient-loot');
  return { ok: true };
}

function describeMaterialShortage(state: GameState, command: PlacementCommand): string {
  const required = requiredMaterials(state, command);
  return required === undefined ? 'Not enough Materials.' : `Not enough Materials: need ${required}.`;
}

export function requiredMaterials(state: GameState, command: PlacementCommand): number | undefined {
  if (command.type === 'seal') return SEAL_MATERIAL_COST;
  if (command.type === 'place-door') return DOOR_MATERIAL_COST;
  if (command.type === 'place-room') return effectiveRoomCost(state,command.room);
  if (command.type === 'place-guard-zone') return GUARD_ZONE_MATERIAL_COST;
  if (command.type === 'place-trap') return effectiveTrap(state).materialCost;
  if (command.type === 'rearm-trap') {
    const trap = state.traps[command.row][command.col];
    return trap ? trapModuleRules(state,trap).resetCost : undefined;
  }
  return undefined;
}

function describeLootShortage(state:GameState,command: PlacementCommand): string {
  if (command.type === 'dig') return 'Not enough Loot: need 1.';
  if (command.type === 'place-creature') {
    const required = effectiveCreature(state,command.creature).cost.loot ?? 0;
    return `Not enough Loot: need ${required}.`;
  }
  return 'Not enough Loot.';
}

function describeDugTerrainRequirement(command: PlacementCommand): string {
  if (command.type === 'seal') return 'Need a plain dug corridor to seal.';
  if (command.type === 'place-room') return `Need dug earth for a ${roomDefinitions[command.room].label}.`;
  if (command.type === 'place-guard-zone') return 'Need dug earth for a Guard Zone.';
  if (command.type === 'place-trap') return `Need dug earth for a ${trapDefinitions[command.trap].label}.`;
  if (command.type === 'place-door') return 'Need dug earth for a Door.';
  if (command.type === 'place-creature') return `Need dug earth for a ${creatureDefinitions[command.creature].label}.`;
  return describePlacementFailure('not-dug');
}

function fail(reason: PlacementFailureReason): PlacementResult {
  return { ok: false, reason };
}

/** Validator-owned ordinary routes: every active/future entry to each required crate, with all Doors treated closed. */
export function permanentOrdinaryRoutes(state:GameState) {
 return activeEntries(state,Number.MAX_SAFE_INTEGER).flatMap(entry=>[boxPoint(state),...(state.delivery?[state.delivery.at]:[])].map(goal=>findGridPath({start:entry,goal,rows:state.tiles.length,cols:state.tiles[0].length,isPassable:p=>state.tiles[p.row][p.col].kind!=='rock'&&!state.doors[p.row]?.[p.col]})));
}

/** Current visitor escape paths use their actual opener abilities and open Door states. */
export function activePlacementEscapeRoutes(state:GameState) {return state.heroes.map(hero=>findHeroPath(state,hero,hero,escapeEntry(state,hero)));}
