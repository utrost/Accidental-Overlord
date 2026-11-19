import type { GridPoint, Tile } from '../gameLogic';
import { activeEntries, boardForState, boxPoint } from './board';
import { findGridPath } from './pathfinding';
import { seededNumber } from './seededRandom';
import type { GameState } from './state';
export type SectorId = 'east-store' | 'south-burrow';
export type SectorOffer = { id: SectorId; label: string; cost: number; rumor: number; description: string; footprint: GridPoint[]; entry: GridPoint; attachment: GridPoint };
/** Coordinate-stable additions: old cells are never translated or overwritten. Maximum board is 24 × 24. */
export function expansionOffers(state: GameState): SectorOffer[] {
  if (!state.survival || state.wave < 3 || !['preparing', 'wave-complete'].includes(state.phase)) return [];
  const east: SectorOffer = {
    id: 'east-store', label: 'Root store · eastern entrance', cost: 8, rumor: 6,
    description: '8 Materials; +6 Rumor. Extends east to column 23, uncovers a Treasury and 6 Loot. A second entry at 0,23 can raid from the next WAVE. The route joins the main corridor at 0,10. Guard that approach or decline.',
    footprint: [...Array.from({ length: 13 }, (_, i) => ({ row: 0, col: 11 + i })), { row: 1, col: 21 }, { row: 2, col: 21 }, { row: 2, col: 22 }], entry: { row: 0, col: 23 }, attachment: { row: 0, col: 10 }
  };
  const south: SectorOffer = {
    id: 'south-burrow', label: 'Mushroom stores · southern entrance', cost: 6, rumor: 3,
    description: '6 Materials; +3 Rumor. Extends south to row 23 and uncovers two connected Lairs. Entry 23,10 is only 13 steps from the Box; station rear defenders before WAVE. No expansion is required.',
    footprint: [...Array.from({ length: 12 }, (_, i) => ({ row: 12 + i, col: 10 })), { row: 21, col: 11 }, { row: 22, col: 11 }], entry: { row: 23, col: 10 }, attachment: { row: 11, col: 10 }
  };
  return [east, south].filter(o => !state.survival!.sectors.includes(o.id))
    .sort((a, b) => seededNumber(state.survival!.streams.events, a.id === 'east-store' ? 701 : 702) - seededNumber(state.survival!.streams.events, b.id === 'east-store' ? 701 : 702));
}
export function expandCellar(state: GameState, id: string): { ok: boolean; message: string } {
  const offer = expansionOffers(state).find(o => o.id === id);
  const fail = (message: string) => ({ ok: false, message });
  if (!offer) return fail('This sector is unavailable. Expansion opens after raid 3 during preparation, once per sector.');
  if (state.resources.materials < offer.cost) return fail(`Expansion needs ${offer.cost} Materials; nothing was spent.`);
  if (state.tiles[offer.attachment.row]?.[offer.attachment.col]?.kind === 'rock') return fail('The attachment corridor is blocked. Nothing was spent.');
  return commitSector(state, offer, state.wave, true);
}
/** Authored contract setup uses the same coordinate-stable geometry, without a paid player edit. */
export function initializeContractSector(state: GameState, id: SectorId): void {
  const offer = expansionOffers({ ...state, wave: 3 }).find(o => o.id === id);
  if (!offer) throw new Error('Missing authored contract sector.');
  const result = commitSector(state, offer, 0, false);
  if (!result.ok) throw new Error(result.message);
}
function commitSector(state: GameState, offer: SectorOffer, opensAfter: number, paid: boolean): { ok: boolean; message: string } {
  const candidate = structuredClone(state), board = boardForState(candidate);
  const rows = Math.max(board.rows, offer.id === 'south-burrow' ? 24 : 20), cols = Math.max(board.cols, offer.id === 'east-store' ? 24 : 20);
  candidate.tiles = Array.from({ length: rows }, (_, row) => Array.from({ length: cols }, (_, col) => candidate.tiles[row]?.[col] ?? { row, col, kind: 'rock' } as Tile));
  const extend = <T>(old: (T | null)[][]): (T | null)[][] => Array.from({ length: rows }, (_, row) => Array.from({ length: cols }, (_, col) => old[row]?.[col] ?? null));
  candidate.rooms = extend(candidate.rooms); candidate.traps = extend(candidate.traps); candidate.doors = extend(candidate.doors); candidate.guardZones = extend(candidate.guardZones);
  for (const p of offer.footprint) candidate.tiles[p.row][p.col].kind = 'dug';
  if (offer.id === 'east-store') { candidate.rooms[2][22] = 'treasury'; candidate.resources.loot += 6; }
  else { candidate.rooms[21][11] = 'lair'; candidate.rooms[22][11] = 'lair'; }
  candidate.board = { ...board, rows, cols, entries: [...board.entries, { id: offer.id === 'east-store' ? 'east' : 'south', ...offer.entry, opensAfter }] };
  if (!activeEntries(candidate, Number.MAX_SAFE_INTEGER).every(entry => findGridPath({ start: entry, goal: boxPoint(candidate), rows, cols, isPassable: p => candidate.tiles[p.row][p.col].kind !== 'rock' && !candidate.doors[p.row][p.col] }).length > 0)) return { ok: false, message: 'Expansion would not leave an ordinary route from every entrance. Nothing was spent.' };
  if (paid) { candidate.resources.materials -= offer.cost; candidate.resources.rumor += offer.rumor; }
  candidate.survival!.sectors.push(offer.id);
  // Commit only validated domain state; preserve scene-owned metadata outside this operation.
  Object.assign(state, { tiles: candidate.tiles, rooms: candidate.rooms, traps: candidate.traps, doors: candidate.doors, guardZones: candidate.guardZones, board: candidate.board, resources: candidate.resources, survival: candidate.survival });
  return { ok: true, message: `${offer.label} uncovered. ${offer.description}` };
}
