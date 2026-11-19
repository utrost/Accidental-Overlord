import type { GameState } from '../simulation/state';
import { effectiveCapacity, effectiveCreature, effectiveRoomCost, effectiveTrap, effectiveFungusBudget, effectiveGooseBudget, runUpgradeEffect } from '../simulation/effectiveRules';
import { creatureDefinitions } from '../content/creatures';
import { roomDefinitions } from '../content/rooms';
import { trapDefinitions } from '../content/traps';
import { GUARD_ZONE_MATERIAL_COST, getRatCapacity, type RoomGrid } from '../gameLogic';
import { DOOR_MATERIAL_COST, SEAL_MATERIAL_COST } from '../simulation/placement';
import type { MissionUnlockedAction } from '../simulation/missions';
import type { HudMode } from './hudView';
import type { PlayerPlacementMode } from './playerPlacementCommand';

export type Mode = HudMode;

export type ModeMessageContext = {
  state?: GameState;
  creatureCount: number;
  creatureCapacity: number;
};

export type MobileCommandCategory = 'build' | 'monsters' | 'info';
export type TouchControlId = MobileCommandCategory | 'dig' | 'seal' | 'door' | 'rat' | 'fungus' | 'goose' | 'posts' | 'trap' | 'guard' | 'treasury' | 'lair' | 'pan' | 'inspect' | 'wave' | 'reset' | 'audio' | 'goal' | 'view' | 'time' | 'units';

export type TouchControlAction =
  | { type: 'category'; category: MobileCommandCategory }
  | { type: 'mode'; mode: Mode }
  | { type: 'wave' }
  | { type: 'reset' }
  | { type: 'audio' }
  | { type: 'goal' }
  | { type: 'view' }
  | { type: 'time' }
  | { type: 'units' }
  | {type:'posts'};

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

const placementModes = new Set<Mode>(['dig', 'seal', 'door', 'rat', 'fungus', 'goose', 'guard', 'trap', 'treasury', 'lair']);

export function toPlacementMode(mode: Mode): PlayerPlacementMode | undefined {
  return placementModes.has(mode) ? mode as PlayerPlacementMode : undefined;
}

export function isModeUnlocked(mode: Mode, unlockedActions?: readonly MissionUnlockedAction[]): boolean {
  if (!unlockedActions) return true;
  if (mode === 'pan' || mode === 'inspect') return true;
  return actionForMode(mode, unlockedActions);
}

export function createModeMessage(mode: Mode, context: ModeMessageContext): string {
  if (mode === 'goose') return `Angry Goose: station for ${context.state ? effectiveCreature(context.state,'goose').cost.loot : 4} Loot during preparation. Fixed territory 2, ${context.state ? effectiveGooseBudget(context.state) : 4} honks per raid; halves movement for 1s, then 2s immunity. No melee; pair with defenders.`;
  if (mode === 'fungus') return `Fungus Tender: plant on a Lair (${context.state ? effectiveCreature(context.state, 'fungus').cost.loot : 4} Loot). Stationary, range 2 through open paths${context.state && runUpgradeEffect(context.state,'fungusLairRange') ? ', or 3 through connected Lairs' : ''}, ${context.state ? effectiveFungusBudget(context.state) : 6} healing per raid, no attack.`;
  if (mode === 'dig') return 'Dig mode: tap/drag rock to carve corridors.';
  if (mode === 'seal') return `Seal mode: tap redundant plain corridors to close them (${SEAL_MATERIAL_COST} materials). Turnip route must stay open.`;
  if (mode === 'door') return `Door mode: tap redundant corridors to add a route valve (${DOOR_MATERIAL_COST} materials). Thieves and wave-4 veteran fighters can open closed Doors.`;
  if (mode === 'rat') {
    return `Rat mode: tap dug tiles to station rats (${context.state ? effectiveCreature(context.state,'rat').cost.loot : creatureDefinitions.rat.cost.loot ?? 0} loot). Capacity ${context.creatureCount}/${context.creatureCapacity}.`;
  }
  if (mode === 'pan') return 'Pan mode: drag the map. Pinch or mouse wheel to zoom.';
  if (mode === 'inspect') return 'Inspect mode: tap a tile to read occupants, health, intent, and structures.';
  if (mode === 'trap') {
    return `Spike trap mode: tap dug tiles to arm traps (${context.state ? effectiveTrap(context.state).materialCost : trapDefinitions['spike-trap'].materialCost} materials); tap fired traps to rearm (${context.state ? effectiveTrap(context.state).resetCost.materials : trapDefinitions['spike-trap'].resetCost?.materials ?? 0} materials).`;
  }
  if (mode === 'guard') return `Guard mode: tap dug tiles to define rat territory (${GUARD_ZONE_MATERIAL_COST} materials).`;
  if (mode === 'treasury') return `Treasury mode: tap dug tiles to build wealth storage (${context.state ? effectiveRoomCost(context.state,'treasury') : roomDefinitions.treasury.materialCost} materials). Adds rumor at wave start.`;
  return `Lair mode: tap dug tiles to build rat capacity (${context.state ? effectiveRoomCost(context.state,'lair') : roomDefinitions.lair.materialCost} materials).`;
}

export function createModeMessageContext(rooms: RoomGrid, creatureCount: number, state?: GameState): ModeMessageContext {
  return { ...(state ? {state} : {}), creatureCount, creatureCapacity: state ? effectiveCapacity(state) : getRatCapacity(rooms) };
}

export function inferMobileCommandCategory(mode: Mode): MobileCommandCategory {
  if (mode === 'rat' || mode === 'fungus' || mode === 'goose') return 'monsters';
  if (mode === 'pan' || mode === 'inspect') return 'info';
  return 'build';
}

export function createMobileCommandTrayView({
  mode,
  activeCategory = inferMobileCommandCategory(mode),
  unlockedActions,
}: {
  mode: Mode;
  activeCategory?: MobileCommandCategory;
  unlockedActions?: readonly MissionUnlockedAction[];
}): MobileCommandTrayView {
  const tabs: TouchControlView[] = [
    { id: 'build', label: 'BUILD', active: activeCategory === 'build' },
    { id: 'monsters', label: 'MON', active: activeCategory === 'monsters' },
    { id: 'info', label: 'INFO', active: activeCategory === 'info' },
    { id: 'wave', label: 'WAVE', active: false },
    { id: 'reset', label: 'RESET', active: false },
  ];
  const actions = createCategoryActions(activeCategory, mode).filter(action => isTouchActionUnlocked(action, unlockedActions));
  return { tabs, actions, helper: createCategoryHelper(activeCategory, actions.length, Boolean(unlockedActions)) };
}

export function createTouchControlView(
  mode: Mode,
  activeCategory: MobileCommandCategory = inferMobileCommandCategory(mode),
  unlockedActions?: readonly MissionUnlockedAction[],
): TouchControlView[] {
  const tray = createMobileCommandTrayView({ mode, activeCategory, unlockedActions });
  return [...tray.actions, ...tray.tabs];
}

export function resolveTouchControlAction(controlId: TouchControlId): TouchControlAction {
  if (controlId === 'build' || controlId === 'monsters' || controlId === 'info') return { type: 'category', category: controlId };
  if (controlId === 'wave') return { type: 'wave' };
  if (controlId === 'reset') return { type: 'reset' };
  if (controlId === 'audio') return { type: 'audio' };
  if (controlId === 'goal') return { type: 'goal' };
  if(controlId==='posts')return {type:'posts'};
  if (controlId === 'view') return { type: 'view' };
  if (controlId === 'time') return { type: 'time' };
  if (controlId === 'units') return { type: 'units' };
  return { type: 'mode', mode: controlId };
}

function createCategoryActions(category: MobileCommandCategory, mode: Mode): TouchControlView[] {
  if (category === 'monsters') return [{ id: 'rat', label: 'RAT', active: mode === 'rat', nextMode: 'rat' }, { id: 'fungus', label: 'FUNGUS', active: mode === 'fungus', nextMode: 'fungus' }, { id:'goose',label:'GOOSE',active:mode==='goose',nextMode:'goose' },{id:'posts',label:'POSTS',active:false}];
  if (category === 'info') return [{ id: 'inspect', label: 'LOOK', active: mode === 'inspect', nextMode: 'inspect' }, { id: 'pan', label: 'PAN', active: mode === 'pan', nextMode: 'pan' }, { id: 'view', label: 'VIEW', active: false }, { id: 'time', label: 'TIME', active: false }, { id: 'units', label: 'UNITS', active: false }, { id: 'audio', label: 'AUDIO', active: false }, { id: 'goal', label: 'GOAL', active: false }];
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

function createCategoryHelper(category: MobileCommandCategory, actionCount = 1, gated = false): string {
  if (actionCount === 0) {
    if (category === 'monsters') return 'Monsters: no creatures unlocked for this lesson yet.';
    if (category === 'build') return 'Build: no construction tools unlocked for this lesson yet.';
    return 'Info: no info tools available.';
  }
  if (category === 'build') {
    if (gated && actionCount >= 7) return 'Build: all Chapter 1 tools are available. Combine route, bait, delay, trap, guard, and beds before WAVE.';
    return gated
      ? 'Build: choose an available action, then tap the map. More tools unlock after later lessons.'
      : 'Build: choose Dig, Seal, Door, room, trap, or guard, then tap the map.';
  }
  if (category === 'monsters') return 'Monsters: choose a creature, then tap a dug tile or Lair support tile.';
  return 'Info: inspect tiles, find units, adjust view/time or silence audio.';
}

function isTouchActionUnlocked(action: TouchControlView, unlockedActions?: readonly MissionUnlockedAction[]): boolean {
  if(action.id==='posts')return Boolean(unlockedActions?.includes('place-support'));
  if (!unlockedActions) return action.nextMode !== 'fungus' && action.nextMode !== 'goose';
  if (!action.nextMode) return true;
  return actionForMode(action.nextMode, unlockedActions);
}

function actionForMode(mode: Mode, unlockedActions: readonly MissionUnlockedAction[]): boolean {
  const unlocked = new Set(unlockedActions);
  if (mode === 'dig') return unlocked.has('dig');
  if (mode === 'seal') return unlocked.has('seal');
  if (mode === 'door') return unlocked.has('place-door');
  if (mode === 'fungus' || mode === 'goose') return unlocked.has('place-support');
  if (mode === 'rat') return unlocked.has('place-creature');
  if (mode === 'trap') return unlocked.has('place-trap');
  if (mode === 'guard') return unlocked.has('place-guard-zone');
  if (mode === 'treasury') return unlocked.has('place-treasury');
  if (mode === 'lair') return unlocked.has('place-lair');
  return true;
}
