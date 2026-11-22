import type { GridPoint } from '../gameLogic';
import { applyUnlockedGameCommand } from './commands';
import {trapModuleRules} from './trapModules';
import type { MissionUnlockedAction } from './missions';
import type { GameState } from './state';

export type RearmQuote = { tiles: GridPoint[]; materials: number; key: string };

/** Stable row/column order makes the price and the confirmed work unambiguous. */
export function quoteTrapMaintenance(state: GameState): RearmQuote {
  const tiles = state.traps.flatMap((row, r) => row.flatMap((trap, c) =>
    trap && trap.usesRemaining < 1 ? [{ row: r, col: c }] : []));
  const materials = tiles.reduce((sum,p)=>sum+trapModuleRules(state,state.traps[p.row][p.col]!).resetCost,0);
  return { tiles, materials, key: JSON.stringify([tiles.map(p=>[p,state.traps[p.row][p.col]]), materials]) };
}

/** A deliberate preparation action, with the same cost and lesson credit as single-tile rearming. */
export function rearmAllTraps(state: GameState, quoteKey: string, unlockedActions: readonly MissionUnlockedAction[]) {
  const fail = (message: string) => ({ ok: false, message });
  if (state.phase !== 'preparing' && state.phase !== 'wave-complete') return fail('Rearm the whole cellar between waves. Individual trap controls remain available during combat.');
  if (!unlockedActions.includes('rearm-trap')) return fail('Trap rearming is locked in this mission.');
  const quote = quoteTrapMaintenance(state);
  if (quote.key !== quoteKey) return fail('The fired traps or their price changed. Review the maintenance board before confirming.');
  if (!quote.tiles.length) return fail('No fired traps need rearming.');
  if (state.resources.materials < quote.materials) return fail(`Need ${quote.materials - state.resources.materials} more Materials. No traps were changed.`);

  // Validate and execute the entire batch off-state. A late failure cannot charge
  // for a partial job, and the owned run object keeps its identity on success.
  const candidate = structuredClone(state);
  for (const tile of quote.tiles) {
    const result = applyUnlockedGameCommand(candidate, { type: 'rearm-trap', ...tile }, unlockedActions);
    if (!result.ok) return fail(`${result.message} No traps were changed.`);
  }
  Object.assign(state, candidate);
  return { ok: true, message: `Rearmed ${quote.tiles.length} fired trap${quote.tiles.length === 1 ? '' : 's'}. -${quote.materials} Materials. Armed traps were left ready; nothing is rearmed automatically.` };
}
