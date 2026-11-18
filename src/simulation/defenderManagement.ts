import { manhattanDistance, type GridPoint } from '../gameLogic';
import { activeEntries, gridContains } from './board';
import { supportPath } from './territorialSupport';
import { chooseAssignableGuardZone } from './guardZoneAssignment';
import type { GameState } from './state';
export type DefenderManagementCommand = { type: 'repost'; id: string; to: GridPoint } | { type: 'dismiss'; id: string };
/** Preparation-only logistics: no healing, refunds, support refill or movement during combat. */
export function applyDefenderManagement(state: GameState, command: DefenderManagementCommand): { ok: boolean; message: string } {
  const fail = (message: string) => ({ ok: false, message });
  if (!state.survival || !['preparing', 'wave-complete'].includes(state.phase)) return fail('Defenders can be moved or dismissed only during survival preparation.');
  const creature = state.creatures.find(c => c.id === command.id); if (!creature) return fail('That defender is no longer in the cellar.');
  if (command.type === 'dismiss') { state.creatures = state.creatures.filter(c => c.id !== command.id); return { ok: true, message: 'Defender dismissed. No refund or healing was applied; an open Lair may attract a replacement after a raid.' }; }
  const to = command.to;
  if (activeEntries(state, Number.MAX_SAFE_INTEGER).some(e => e.row === to.row && e.col === to.col)) return fail('Entrances are reserved for intruders; choose a neighboring post.');
  if (!gridContains(state.tiles, to.row, to.col) || state.tiles[to.row][to.col].kind !== 'dug' || state.doors[to.row][to.col]) return fail('Choose an open dug tile without a Door.');
  if (state.creatures.some(c => c !== creature && c.row === to.row && c.col === to.col)) return fail('Another defender occupies that destination.');
  if (creature.kind === 'fungus' && state.rooms[to.row][to.col] !== 'lair') return fail('A Fungus Tender needs a Lair destination.');
  if (!supportPath(state, creature, to, 48)) return fail('The defender needs an open route to the destination.');
  const others = { ...state, creatures: state.creatures.filter(c => c !== creature) };
  creature.row = to.row; creature.col = to.col;
  const assignment = chooseAssignableGuardZone(others, to).zone;
  creature.home = creature.kind === 'fungus' ? undefined : creature.kind === 'goose' ? { ...to, radius: 2, capacity: 1 } : assignment && manhattanDistance(assignment, to) <= assignment.radius ? assignment : undefined;
  return { ok: true, message: 'Defender reposted. Health, cooldown and remaining support were preserved. Inspect its new guard assignment before WAVE.' };
}
