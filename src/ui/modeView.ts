import { creatureDefinitions } from '../content/creatures';
import { roomDefinitions } from '../content/rooms';
import { trapDefinitions } from '../content/traps';
import { GUARD_ZONE_MATERIAL_COST, getRatCapacity, type RoomGrid } from '../gameLogic';
import { DOOR_MATERIAL_COST, SEAL_MATERIAL_COST } from '../simulation/placement';
import type { HudMode } from './hudView';
import type { PlayerPlacementMode } from './playerPlacementCommand';

export type Mode = HudMode;

export type ModeMessageContext = {
  creatureCount: number;
  creatureCapacity: number;
};

export type MobileCommandCategory = 'build' | 'monsters' | 'info';
export type TouchControlId = MobileCommandCategory | 'dig' | 'seal' | 'door' | 'rat' | 'trap' | 'guard' | 'treasury' | 'lair' | 'pan' | 'wave' | 'reset';

export type TouchControlAction =
  | { type: 'category'; category: MobileCommandCategory }
  | { type: 'mode'; mode: Mode }
  | { type: 'wave' }
  | { type: 'reset' };

export type TouchControlView = {
  id: TouchControlId;
  label: string;
  active: boolean;
  nextMode?: Mode;
};

export type MobileCommandTrayView = {
  tabs: TouchControlView[];
  actions: TouchControlView[];
  helper: string;
};

const placementModes = new Set<Mode>(['dig', 'seal', 'door', 'rat', 'guard', 'trap', 'treasury', 'lair']);

export function toPlacementMode(mode: Mode): PlayerPlacementMode | undefined {
  return placementModes.has(mode) ? mode as PlayerPlacementMode : undefined;
}

export function createModeMessage(mode: Mode, context: ModeMessageContext): string {
  if (mode === 'dig') return 'Dig mode: tap/drag rock to carve corridors.';
  if (mode === 'seal') return `Seal mode: tap redundant plain corridors to close them (${SEAL_MATERIAL_COST} materials). Turnip route must stay open.`;
  if (mode === 'door') return `Door mode: tap redundant corridors to add a route valve (${DOOR_MATERIAL_COST} materials). Thieves and wave-4 veteran fighters can open closed Doors.`;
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

export function inferMobileCommandCategory(mode: Mode): MobileCommandCategory {
  if (mode === 'rat') return 'monsters';
  if (mode === 'pan') return 'info';
  return 'build';
}

export function createMobileCommandTrayView({
  mode,
  activeCategory = inferMobileCommandCategory(mode),
}: {
  mode: Mode;
  activeCategory?: MobileCommandCategory;
}): MobileCommandTrayView {
  const tabs: TouchControlView[] = [
    { id: 'build', label: 'BUILD', active: activeCategory === 'build' },
    { id: 'monsters', label: 'MON', active: activeCategory === 'monsters' },
    { id: 'info', label: 'INFO', active: activeCategory === 'info' },
    { id: 'wave', label: 'WAVE', active: false },
    { id: 'reset', label: 'RESET', active: false },
  ];
  return { tabs, actions: createCategoryActions(activeCategory, mode), helper: createCategoryHelper(activeCategory) };
}

export function createTouchControlView(mode: Mode, activeCategory: MobileCommandCategory = inferMobileCommandCategory(mode)): TouchControlView[] {
  const tray = createMobileCommandTrayView({ mode, activeCategory });
  return [...tray.actions, ...tray.tabs];
}

export function resolveTouchControlAction(controlId: TouchControlId): TouchControlAction {
  if (controlId === 'build' || controlId === 'monsters' || controlId === 'info') return { type: 'category', category: controlId };
  if (controlId === 'wave') return { type: 'wave' };
  if (controlId === 'reset') return { type: 'reset' };
  return { type: 'mode', mode: controlId };
}

function createCategoryActions(category: MobileCommandCategory, mode: Mode): TouchControlView[] {
  if (category === 'monsters') return [{ id: 'rat', label: 'RAT', active: mode === 'rat', nextMode: 'rat' }];
  if (category === 'info') return [{ id: 'pan', label: 'PAN', active: mode === 'pan', nextMode: 'pan' }];
  return [
    { id: 'dig', label: 'DIG', active: mode === 'dig', nextMode: 'dig' },
    { id: 'seal', label: 'SEAL', active: mode === 'seal', nextMode: 'seal' },
    { id: 'door', label: 'DOOR', active: mode === 'door', nextMode: 'door' },
    { id: 'trap', label: 'TRAP', active: mode === 'trap', nextMode: 'trap' },
    { id: 'guard', label: 'GUARD', active: mode === 'guard', nextMode: 'guard' },
    { id: 'treasury', label: 'TRES', active: mode === 'treasury', nextMode: 'treasury' },
    { id: 'lair', label: 'LAIR', active: mode === 'lair', nextMode: 'lair' },
  ];
}

function createCategoryHelper(category: MobileCommandCategory): string {
  if (category === 'build') return 'Build: choose Dig, Seal, Door, room, trap, or guard, then tap the map.';
  if (category === 'monsters') return 'Monsters: choose a creature, then tap a dug tile or Lair support tile.';
  return 'Info: pan the map, then tap tiles to inspect routes, rooms, and danger.';
}
