import { creatureDefinitions } from '../content/creatures';
import { getGuardZoneForPoint, getRatCapacity, type GridPoint, type RoomGrid, type RoomKind } from '../gameLogic';
import { chooseAssignableGuardZone } from './guardZoneAssignment';
import type { SimEvent } from './events';
import type { CreatureKind, CreatureState, GameState } from './state';

const ATTRACTION_PER_RAT = 4;
const GOBLIN_INTEREST_THRESHOLD = 5;
const GOBLIN_MIN_WAVE = 2;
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

type AttractionFactors = {
  lairHabitat: number;
  connectedLairBonus: number;
  treasuryBait: number;
  guardSafety: number;
  guardedLairTiles: number;
  goblinInterest: number;
};

export function createMonsterAttractionView(state: GameState): MonsterAttractionView {
  const factors = calculateAttractionFactors(state);
  const score = visibleAttractionScore(factors);
  const terminal = state.phase === 'run-won' || state.phase === 'game-over';
  const forecastState = state.phase === 'preparing' || state.phase === 'wave-complete' ? { ...state, wave: state.wave + 1 } : state;
  const potentialKinds = terminal ? [] : createAvailablePotentialArrivalKinds(forecastState, factors, score);
  const arrivalText = terminal ? 'run complete; no further passive arrivals' : potentialKinds.length > 0
    ? `can attract ${formatCreatureCounts(potentialKinds)} after a wave if capacity and Lair space are open`
    : score >= ATTRACTION_PER_RAT
      ? 'no passive arrivals available; open Lair beds, capacity, or guarded Lair space first'
      : `no passive creatures yet. Need ${ATTRACTION_PER_RAT} attraction and open Lair capacity`;

  return {
    score,
    potentialArrivals: potentialKinds.length,
    summary: `Attraction: ${score} — ${arrivalText}.`,
    detail: `Lair habitat ${factors.lairHabitat}, connected Lair bonus ${factors.connectedLairBonus}, Treasury bait ${factors.treasuryBait}, Guard safety ${factors.guardSafety}. Goblin interest ${factors.goblinInterest}.`,
  };
}

export function attractMonstersAfterWave(state: GameState, options: MonsterAttractionOptions = {}): MonsterAttractionResult {
  if (state.phase === 'run-won' || state.phase === 'game-over') return { attracted: 0, message: 'Run complete; no further passive arrivals.', events: [] };
  const factors = calculateAttractionFactors(state);
  const score = visibleAttractionScore(factors);
  const arrivalKinds = createPotentialArrivalKinds(state, factors, score);
  const freeLairTiles = getFreeLairTiles(state);
  const openCapacity = Math.max(0, getRatCapacity(state.rooms) - state.creatures.length);
  const events: SimEvent[] = [];
  const arrivedKinds: CreatureKind[] = [];

  for (const kind of arrivalKinds) {
    if (arrivedKinds.length >= openCapacity) break;
    const at = claimLairTileFor(kind, state, freeLairTiles);
    if (!at) continue;
    const creature = createAttractedCreature(state, kind, at, options.idPrefix ?? `attracted-${kind}-${state.wave}`);
    state.creatures.push(creature);
    arrivedKinds.push(kind);
    events.push({ type: 'creature-attracted', creatureId: creature.id, creature: creature.kind, at });
  }

  if (arrivedKinds.length <= 0) {
    return {
      attracted: 0,
      message: score > 0
        ? `Attraction ${score}: no creature arrived; open Lair beds or capacity first.`
        : 'Attraction 0: build Lairs, guarded territory, and tempting rooms to draw monsters.',
      events,
    };
  }

  return {
    attracted: arrivedKinds.length,
    message: `Attraction ${score}: ${formatCreatureCounts(arrivedKinds)} joined the dungeon for free.`,
    events,
  };
}

function createPotentialArrivalKinds(state: GameState, factors: AttractionFactors, score: number): CreatureKind[] {
  const arrivals: CreatureKind[] = [];
  if (canAttractGoblin(state, factors)) arrivals.push('goblin');

  const ratCount = Math.min(Math.floor(score / ATTRACTION_PER_RAT), MAX_ATTRACTED_PER_WAVE);
  for (let index = 0; index < ratCount; index += 1) arrivals.push('rat');

  return arrivals.slice(0, MAX_ATTRACTED_PER_WAVE);
}

function createAvailablePotentialArrivalKinds(state: GameState, factors: AttractionFactors, score: number): CreatureKind[] {
  const openCapacity = Math.max(0, getRatCapacity(state.rooms) - state.creatures.length);
  const freeLairTiles = getFreeLairTiles(state);
  const available: CreatureKind[] = [];
  const previewState = { ...state, creatures: [...state.creatures] };

  for (const kind of createPotentialArrivalKinds(state, factors, score)) {
    if (available.length >= openCapacity) break;
    const claimed = claimLairTileFor(kind, state, freeLairTiles);
    if (claimed) {
      previewState.creatures.push(createAttractedCreature(previewState, kind, claimed, 'preview'));
      available.push(kind);
    }
  }

  return available;
}

function canAttractGoblin(state: GameState, factors: AttractionFactors): boolean {
  return state.wave >= GOBLIN_MIN_WAVE
    && factors.guardedLairTiles > 0
    && factors.goblinInterest >= GOBLIN_INTEREST_THRESHOLD;
}

function visibleAttractionScore(factors: AttractionFactors): number {
  return factors.lairHabitat + factors.connectedLairBonus + factors.treasuryBait + factors.guardSafety;
}

function calculateAttractionFactors(state: GameState): AttractionFactors {
  const lairTiles = state.rooms.flat().filter(room => room === 'lair').length;
  const treasuryTiles = state.rooms.flat().filter(room => room === 'treasury').length;
  const guardZones = state.guardZones.flat().filter(Boolean).length;
  const guardedLairTiles = countGuardedLairTiles(state);
  return {
    lairHabitat: lairTiles * 2,
    connectedLairBonus: getConnectedRoomFootprintBonus(state.rooms, 'lair'),
    treasuryBait: treasuryTiles,
    guardSafety: guardZones,
    guardedLairTiles,
    goblinInterest: Math.min(guardedLairTiles, 1) * 3 + treasuryTiles + guardZones,
  };
}

function createAttractedCreature(state: GameState, kind: CreatureKind, at: GridPoint, idPrefix: string): CreatureState {
  const definition = creatureDefinitions[kind];
  const home = chooseAssignableGuardZone(state, at).zone ?? undefined;
  return {
    id: `${idPrefix}-${state.creatures.length + 1}`,
    kind,
    row: at.row,
    col: at.col,
    hp: definition.hp,
    cooldown: 0,
    home,
  };
}

function claimLairTileFor(kind: CreatureKind, state: GameState, freeLairTiles: GridPoint[]): GridPoint | null {
  const index = kind === 'goblin'
    ? freeLairTiles.findIndex(tile => getGuardZoneForPoint(state.guardZones, tile))
    : 0;
  if (index < 0) return null;
  return freeLairTiles.splice(index, 1)[0] ?? null;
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

function countGuardedLairTiles(state: GameState): number {
  let count = 0;
  for (let row = 0; row < state.rooms.length; row += 1) {
    for (let col = 0; col < (state.rooms[row]?.length ?? 0); col += 1) {
      if (state.rooms[row][col] === 'lair' && getGuardZoneForPoint(state.guardZones, { row, col })) count += 1;
    }
  }
  return count;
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

function formatCreatureCounts(kinds: CreatureKind[]): string {
  const counts = kinds.reduce<Record<CreatureKind, number>>((result, kind) => {
    result[kind] += 1;
    return result;
  }, { goblin: 0, rat: 0 });
  const parts = [
    counts.goblin > 0 ? `${counts.goblin} ${pluralize('goblin', counts.goblin)}` : '',
    counts.rat > 0 ? `${counts.rat} ${pluralize('rat', counts.rat)}` : '',
  ].filter(Boolean);
  return parts.length === 2 ? `${parts[0]} and ${parts[1]}` : parts[0] ?? '';
}

function pluralize(word: string, count: number): string {
  return count === 1 ? word : `${word}s`;
}
