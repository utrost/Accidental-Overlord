import { roomDefinitions } from '../content/rooms';
import { trapDefinitions } from '../content/traps';
import type { GridPoint } from '../gameLogic';
import { DOOR_MATERIAL_COST, SEAL_MATERIAL_COST, validatePlacement, type PlacementCommand } from '../simulation/placement';
import type { GameState } from '../simulation/state';
import type { MissionUnlockedAction } from '../simulation/missions';
import type { Mode } from './modeView';

export type SelectedTileActionId = 'inspect' | 'dig' | 'seal' | 'door' | 'trap' | 'rearm-trap' | 'guard' | 'treasury' | 'lair' | 'rat';

export type SelectedTileActionView = {
  id: SelectedTileActionId;
  label: string;
  mode?: Mode;
  command?: PlacementCommand;
  hint: string;
};

export type SelectedTileActionsView = {
  title: string;
  summary: string;
  actions: SelectedTileActionView[];
};

export function createSelectedTileActionsView(
  state: GameState,
  tile: GridPoint,
  { compact = false, unlockedActions }: { compact?: boolean; unlockedActions?: readonly MissionUnlockedAction[] } = {},
): SelectedTileActionsView {
  const actions = createActions(state, tile, compact, unlockedActions);
  return {
    title: 'Tile actions',
    summary: actions.length > 0
      ? `Tile actions: ${actions.map(action => action.label).join(' · ')}`
      : 'Tile actions: none valid here yet',
    actions,
  };
}

function createActions(
  state: GameState,
  tile: GridPoint,
  compact: boolean,
  unlockedActions?: readonly MissionUnlockedAction[],
): SelectedTileActionView[] {
  const existingTrap = state.traps[tile.row]?.[tile.col];
  if (existingTrap) {
    if (existingTrap.usesRemaining <= 0) {
      const command: PlacementCommand = { type: 'rearm-trap', row: tile.row, col: tile.col };
      return isValid(state, command)
        ? [{ id: 'rearm-trap', label: 'REARM', mode: 'trap', command, hint: `${inputVerb(compact, 'S')} to rearm` }]
        : [{ id: 'inspect', label: 'INSPECT', hint: 'check fired trap status' }];
    }
    return [{ id: 'inspect', label: 'INSPECT', hint: 'check armed trap danger' }];
  }

  if (state.doors[tile.row]?.[tile.col]) {
    return [{ id: 'inspect', label: 'INSPECT', hint: 'check Door state and route valve' }];
  }

  if (state.rooms[tile.row]?.[tile.col] || state.guardZones[tile.row]?.[tile.col]) {
    return [{ id: 'inspect', label: 'INSPECT', hint: 'check room or guard details' }];
  }

  const candidates: SelectedTileActionView[] = [
    placementAction('dig', 'DIG', 'dig', { type: 'dig', row: tile.row, col: tile.col }, compact, 'carve rock'),
    placementAction('seal', 'SEAL', 'seal', { type: 'seal', row: tile.row, col: tile.col }, compact, `close corridor for ${SEAL_MATERIAL_COST} Materials`),
    placementAction('door', 'DOOR', 'door', { type: 'place-door', row: tile.row, col: tile.col }, compact, `build Door for ${DOOR_MATERIAL_COST} Materials`),
    placementAction('trap', 'TRAP', 'trap', { type: 'place-trap', row: tile.row, col: tile.col, trap: 'spike-trap' }, compact, `arm for ${trapDefinitions['spike-trap'].materialCost} Materials`),
    placementAction('guard', 'GUARD', 'guard', { type: 'place-guard-zone', row: tile.row, col: tile.col }, compact, 'mark rat territory'),
    placementAction('treasury', 'TRES', 'treasury', { type: 'place-room', row: tile.row, col: tile.col, room: 'treasury' }, compact, `build Treasury for ${roomDefinitions.treasury.materialCost} Materials`),
    placementAction('lair', 'LAIR', 'lair', { type: 'place-room', row: tile.row, col: tile.col, room: 'lair' }, compact, `build Lair for ${roomDefinitions.lair.materialCost} Materials`),
    placementAction('rat', 'RAT', 'rat', { type: 'place-creature', row: tile.row, col: tile.col, creature: 'rat' }, compact, 'station a rat'),
  ];

  return candidates
    .filter(action => isSelectedTileActionUnlocked(action, unlockedActions))
    .filter(action => action.command && isValid(state, action.command));
}

function placementAction(
  id: SelectedTileActionId,
  label: string,
  mode: Mode,
  command: PlacementCommand,
  compact: boolean,
  effect: string,
): SelectedTileActionView {
  return { id, label, mode, command, hint: `${inputVerb(compact, shortcutFor(mode))} to ${effect}` };
}

function isValid(state: GameState, command: PlacementCommand): boolean {
  return validatePlacement(state, command).ok;
}

function inputVerb(compact: boolean, shortcut: string): string {
  return compact ? 'tap' : `press ${shortcut} then click`;
}

function shortcutFor(mode: Mode): string {
  if (mode === 'dig') return 'D';
  if (mode === 'seal') return 'V';
  if (mode === 'door') return 'B';
  if (mode === 'rat') return 'R';
  if (mode === 'guard') return 'G';
  if (mode === 'trap') return 'S';
  if (mode === 'treasury') return 'T';
  if (mode === 'lair') return 'L';
  return 'P';
}

function isSelectedTileActionUnlocked(
  action: SelectedTileActionView,
  unlockedActions?: readonly MissionUnlockedAction[],
): boolean {
  if (!unlockedActions) return true;
  const unlocked = new Set(unlockedActions);
  if (action.id === 'dig') return unlocked.has('dig');
  if (action.id === 'seal') return unlocked.has('seal');
  if (action.id === 'door') return unlocked.has('place-door');
  if (action.id === 'rat') return unlocked.has('place-creature');
  if (action.id === 'trap') return unlocked.has('place-trap');
  if (action.id === 'rearm-trap') return unlocked.has('rearm-trap');
  if (action.id === 'guard') return unlocked.has('place-guard-zone');
  if (action.id === 'treasury') return unlocked.has('place-treasury');
  if (action.id === 'lair') return unlocked.has('place-lair');
  return true;
}
