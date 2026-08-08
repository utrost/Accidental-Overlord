import { creatureDefinitions } from '../content/creatures';
import { getGuardZoneForPoint, getNearestGuardZone, getRatCapacity, type GridPoint, type RoomGrid, type RoomKind } from '../gameLogic';
import type { SimEvent } from './events';
import type { CreatureState, GameState } from './state';

const ATTRACTION_PER_RAT = 4;
const MAX_ATTRACTED_PER_WAVE = 2;

export type MonsterAttractionView = {
  score: number;
  potentialArrivals: number;
  summary: string;
  detail: string;
};

export type MonsterAttractionResult = {
  attracted: number;
  message: string;
  events: SimEvent[];
};

export type MonsterAttractionOptions = {
  idPrefix?: string;
};

export function createMonsterAttractionView(state: GameState): MonsterAttractionView {
  const factors = calculateAttractionFactors(state);
  const score = factors.lairHabitat + factors.connectedLairBonus + factors.treasuryBait + factors.guardSafety;
  const potentialArrivals = Math.min(Math.floor(score / ATTRACTION_PER_RAT), MAX_ATTRACTED_PER_WAVE);
  const arrivalText = potentialArrivals > 0
    ? `can attract ${potentialArrivals} ${pluralize('rat', potentialArrivals)} after a wave if capacity and Lair space are open`
    : `no passive rats yet. Need ${ATTRACTION_PER_RAT} attraction and open Lair capacity`;

  return {
    score,
    potentialArrivals,
    summary: `Attraction: ${score} — ${arrivalText}.`,
    detail: `Lair habitat ${factors.lairHabitat}, connected Lair bonus ${factors.connectedLairBonus}, Treasury bait ${factors.treasuryBait}, Guard safety ${factors.guardSafety}.`,
  };
}

export function attractMonstersAfterWave(state: GameState, options: MonsterAttractionOptions = {}): MonsterAttractionResult {
  const view = createMonsterAttractionView(state);
  const freeLairTiles = getFreeLairTiles(state);
  const openCapacity = Math.max(0, getRatCapacity(state.rooms) - state.creatures.length);
  const arrivalCount = Math.min(view.potentialArrivals, openCapacity, freeLairTiles.length);
  const events: SimEvent[] = [];

  for (let index = 0; index < arrivalCount; index += 1) {
    const at = freeLairTiles[index];
    const creature = createAttractedRat(state, at, options.idPrefix ?? `attracted-rat-${state.wave}`);
    state.creatures.push(creature);
    events.push({ type: 'creature-attracted', creatureId: creature.id, creature: creature.kind, at });
  }

  if (arrivalCount <= 0) {
    return {
      attracted: 0,
      message: view.score > 0
        ? `Attraction ${view.score}: no rat arrived; open Lair beds or capacity first.`
        : 'Attraction 0: build Lairs, guarded territory, and tempting rooms to draw monsters.',
      events,
    };
  }

  return {
    attracted: arrivalCount,
    message: `Attraction ${view.score}: ${arrivalCount} ${pluralize('rat', arrivalCount)} joined the dungeon for free.`,
    events,
  };
}

function calculateAttractionFactors(state: GameState) {
  const lairTiles = state.rooms.flat().filter(room => room === 'lair').length;
  return {
    lairHabitat: lairTiles * 2,
    connectedLairBonus: getConnectedRoomFootprintBonus(state.rooms, 'lair'),
    treasuryBait: state.rooms.flat().filter(room => room === 'treasury').length,
    guardSafety: state.guardZones.flat().filter(Boolean).length,
  };
}

function createAttractedRat(state: GameState, at: GridPoint, idPrefix: string): CreatureState {
  const ratDefinition = creatureDefinitions.rat;
  const home = getGuardZoneForPoint(state.guardZones, at) ?? getNearestGuardZone(state.guardZones, at) ?? undefined;
  return {
    id: `${idPrefix}-${state.creatures.length + 1}`,
    kind: 'rat',
    row: at.row,
    col: at.col,
    hp: ratDefinition.hp,
    cooldown: 0,
    home,
  };
}

function getFreeLairTiles(state: GameState): GridPoint[] {
  const occupied = new Set(state.creatures.map(creature => `${creature.row},${creature.col}`));
  const tiles: GridPoint[] = [];
  for (let row = 0; row < state.rooms.length; row += 1) {
    for (let col = 0; col < (state.rooms[row]?.length ?? 0); col += 1) {
      if (state.rooms[row][col] === 'lair' && !occupied.has(`${row},${col}`)) tiles.push({ row, col });
    }
  }
  return tiles.sort((a, b) => guardPreference(state, b) - guardPreference(state, a) || a.row - b.row || a.col - b.col);
}

function guardPreference(state: GameState, point: GridPoint): number {
  return getGuardZoneForPoint(state.guardZones, point) ? 1 : 0;
}

function getConnectedRoomFootprintBonus(rooms: RoomGrid, room: RoomKind): number {
  return getConnectedRoomFootprints(rooms, room).filter(size => size >= 2).length;
}

function getConnectedRoomFootprints(rooms: RoomGrid, room: RoomKind): number[] {
  const visited = new Set<string>();
  const footprints: number[] = [];

  for (let row = 0; row < rooms.length; row += 1) {
    for (let col = 0; col < (rooms[row]?.length ?? 0); col += 1) {
      if (rooms[row][col] !== room) continue;
      const startKey = `${row},${col}`;
      if (visited.has(startKey)) continue;
      footprints.push(floodRoomFootprint(rooms, room, row, col, visited));
    }
  }

  return footprints;
}

function floodRoomFootprint(rooms: RoomGrid, room: RoomKind, row: number, col: number, visited: Set<string>): number {
  const pending = [{ row, col }];
  let size = 0;

  while (pending.length > 0) {
    const current = pending.pop()!;
    const key = `${current.row},${current.col}`;
    if (visited.has(key)) continue;
    visited.add(key);
    if (rooms[current.row]?.[current.col] !== room) continue;
    size += 1;
    pending.push(
      { row: current.row - 1, col: current.col },
      { row: current.row + 1, col: current.col },
      { row: current.row, col: current.col - 1 },
      { row: current.row, col: current.col + 1 },
    );
  }

  return size;
}

function pluralize(word: string, count: number): string {
  return count === 1 ? word : `${word}s`;
}
