import { creatureDefinitions } from '../content/creatures';
import { roomDefinitions } from '../content/rooms';
import { trapDefinitions } from '../content/traps';
import { GUARD_ZONE_MATERIAL_COST, getRatCapacity, type RoomGrid } from '../gameLogic';
import type { HudMode } from './hudView';
import type { PlayerPlacementMode } from './playerPlacementCommand';

export type Mode = HudMode;

export type ModeMessageContext = {
  creatureCount: number;
  creatureCapacity: number;
};

export type TouchControlId = 'dig' | 'rat' | 'trap' | 'guard' | 'room' | 'pan' | 'wave' | 'reset';

export type TouchControlView = {
  id: TouchControlId;
  label: string;
  active: boolean;
  nextMode?: Mode;
};

const placementModes = new Set<Mode>(['dig', 'rat', 'guard', 'trap', 'treasury', 'lair']);

export function nextRoomMode(mode: Mode): Mode {
  return mode === 'treasury' ? 'lair' : 'treasury';
}

export function toPlacementMode(mode: Mode): PlayerPlacementMode | undefined {
  return placementModes.has(mode) ? mode as PlayerPlacementMode : undefined;
}

export function createModeMessage(mode: Mode, context: ModeMessageContext): string {
  if (mode === 'dig') return 'Dig mode: tap/drag rock to carve corridors.';
  if (mode === 'rat') {
    return `Rat mode: tap dug tiles to station rats (${creatureDefinitions.rat.cost.loot ?? 0} loot). Capacity ${context.creatureCount}/${context.creatureCapacity}.`;
  }
  if (mode === 'pan') return 'Pan mode: drag the map. Pinch or mouse wheel to zoom.';
  if (mode === 'trap') {
    return `Spike trap mode: tap dug tiles to arm traps (${trapDefinitions['spike-trap'].materialCost} materials); tap fired traps to rearm (${trapDefinitions['spike-trap'].resetCost?.materials ?? 0} materials).`;
  }
  if (mode === 'guard') return `Guard mode: tap dug tiles to define rat territory (${GUARD_ZONE_MATERIAL_COST} materials).`;
  if (mode === 'treasury') return `Treasury mode: tap dug tiles to build wealth storage (${roomDefinitions.treasury.materialCost} materials). Adds rumor at wave start.`;
  return `Lair mode: tap dug tiles to build rat capacity (${roomDefinitions.lair.materialCost} materials).`;
}

export function createModeMessageContext(rooms: RoomGrid, creatureCount: number): ModeMessageContext {
  return { creatureCount, creatureCapacity: getRatCapacity(rooms) };
}

export function createTouchControlView(mode: Mode): TouchControlView[] {
  return [
    { id: 'dig', label: 'DIG', active: mode === 'dig', nextMode: 'dig' },
    { id: 'rat', label: 'RAT', active: mode === 'rat', nextMode: 'rat' },
    { id: 'trap', label: 'TRAP', active: mode === 'trap', nextMode: 'trap' },
    { id: 'guard', label: 'GUARD', active: mode === 'guard', nextMode: 'guard' },
    { id: 'room', label: 'ROOM', active: mode === 'treasury' || mode === 'lair', nextMode: nextRoomMode(mode) },
    { id: 'pan', label: 'PAN', active: mode === 'pan', nextMode: 'pan' },
    { id: 'wave', label: 'WAVE', active: false },
    { id: 'reset', label: 'RESET', active: false },
  ];
}
