import { HEART, HERO_ENTRY, type GridPoint, type Tile } from '../gameLogic';
import { createInitialGameState, type GameState, type HeroState } from './state';
export type Entry = GridPoint & { id: string; opensAfter: number };
export type Board = { rows: number; cols: number; box: GridPoint; entries: Entry[] };
export type BoardState = Pick<GameState, 'tiles'> & Partial<Pick<GameState, 'board'>>;
/** Compatibility adapter: historical scenarios retain byte-for-byte authored terrain. */
export function boardForState(state: BoardState): Board {
  if (state.board) return state.board;
  const heart = state.tiles[HEART.row]?.[HEART.col]?.kind === 'heart' ? state.tiles[HEART.row][HEART.col] : state.tiles.flat().find(t => t.kind === 'heart');
  return { rows: state.tiles.length, cols: state.tiles[0]?.length ?? 0, box: heart ? { row: heart.row, col: heart.col } : { ...HEART }, entries: [{ id: 'front', ...HERO_ENTRY, opensAfter: 0 }] };
}
export function boxPoint(state: BoardState): GridPoint { return boardForState(state).box; }
export function activeEntries(state: BoardState & Partial<Pick<GameState, 'wave'>>, raid = (state.wave ?? 0) + 1): Entry[] { return boardForState(state).entries.filter(e => e.opensAfter < raid); }
export function primaryEntry(state: BoardState): Entry { return boardForState(state).entries[0]; }
/** Specialists and fleeing fighters return to their own spawn entrance, never a newly opened shortcut. */
export function escapeEntry(state: BoardState, hero: Pick<HeroState, 'entryId'>): GridPoint { const entry = boardForState(state).entries.find(e => e.id === hero.entryId) ?? primaryEntry(state); return { row: entry.row, col: entry.col }; }
export function gridContains(tiles: Tile[][], row: number, col: number): boolean { return Number.isInteger(row) && Number.isInteger(col) && row >= 0 && col >= 0 && row < tiles.length && col < (tiles[row]?.length ?? 0); }
export function createBoardFixture(rows: number, cols: number): GameState {
  const state = createInitialGameState(); const box = { row: Math.floor(rows / 2), col: Math.floor(cols / 2) };
  state.tiles = Array.from({ length: rows }, (_, row) => Array.from({ length: cols }, (_, col) => ({ row, col, kind: row === 0 && col <= box.col || col === box.col && row <= box.row ? 'dug' : 'rock' } as Tile)));
  state.tiles[box.row][box.col].kind = 'heart';
  const empty = () => Array.from({ length: rows }, () => Array.from({ length: cols }, () => null));
  state.rooms = empty(); state.traps = empty(); state.doors = empty(); state.guardZones = empty();
  state.board = { rows, cols, box, entries: [{ id: 'front', row: 0, col: 0, opensAfter: 0 }] }; return state;
}
