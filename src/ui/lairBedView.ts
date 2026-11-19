import { creatureDefinitions } from '../content/creatures';
import { getGuardZoneForPoint, type GridPoint } from '../gameLogic';
import type { CreatureState, GameState } from '../simulation/state';
import type { PrepRiskTileLabel } from './prepRiskView';

export type LairBedAssignmentView = {
  summary: string;
  labels: PrepRiskTileLabel[];
};

export type LairBedFocusView = {
  message: string;
};

type LairBedStatus =
  | { kind: 'occupied'; creature: CreatureState; guarded: boolean }
  | { kind: 'open'; guarded: boolean };

export function createLairBedAssignmentView(state: GameState): LairBedAssignmentView {
  const beds = getLairBeds(state);
  const occupied = beds.filter(bed => bed.status.kind === 'occupied').length;
  const openGuarded = beds.filter(bed => bed.status.kind === 'open' && bed.status.guarded).length;
  const openUnguarded = beds.filter(bed => bed.status.kind === 'open' && !bed.status.guarded).length;
  const open = openGuarded + openUnguarded;

  return {
    summary: `Lair beds: ${occupied} occupied / ${open} open — ${openGuarded} guarded, ${openUnguarded} unguarded. Goblins prefer guarded open beds; rats use any open Lair.`,
    labels: beds.map(bed => createBedLabel(bed.point, bed.status)),
  };
}

export function createLairBedFocusView(state: GameState, point: GridPoint): LairBedFocusView {
  if (state.rooms[point.row]?.[point.col] !== 'lair') return { message: 'No Lair bed on this tile.' };
  const status = getLairBedStatus(state, point);
  if (status.kind === 'occupied') {
    const definition = creatureDefinitions[status.creature.kind];
    return { message: `Bed: occupied by ${definition.label} ${status.creature.id}. Passive arrivals need a free Lair tile.` };
  }
  if (status.guarded) {
    return { message: 'Bed: open and guarded — Goblin Stabbers prefer this bed; rats can also arrive here.' };
  }
  return { message: 'Bed: open and unguarded — rats can arrive here; goblins prefer guarded Lair beds.' };
}

function getLairBeds(state: GameState): Array<{ point: GridPoint; status: LairBedStatus }> {
  const beds: Array<{ point: GridPoint; status: LairBedStatus }> = [];
  for (let row = 0; row < state.rooms.length; row += 1) {
    for (let col = 0; col < (state.rooms[row]?.length ?? 0); col += 1) {
      if (state.rooms[row][col] !== 'lair') continue;
      const point = { row, col };
      beds.push({ point, status: getLairBedStatus(state, point) });
    }
  }
  return beds;
}

function getLairBedStatus(state: GameState, point: GridPoint): LairBedStatus {
  const creature = state.creatures.find(item => item.row === point.row && item.col === point.col);
  const guarded = getGuardZoneForPoint(state.guardZones, point) !== null;
  return creature ? { kind: 'occupied', creature, guarded } : { kind: 'open', guarded };
}

function createBedLabel(point: GridPoint, status: LairBedStatus): PrepRiskTileLabel {
  if (status.kind === 'occupied') {
    const prefix = ({ goblin: 'GOB', rat: 'RAT', fungus: 'FUNGUS', goose: 'GOOSE' })[status.creature.kind];
    return { ...point, text: `${prefix} BED`, color: '#d7c1a3' };
  }
  if (status.guarded) return { ...point, text: 'GOB BED', color: '#9bd78e' };
  return { ...point, text: 'BED', color: '#c6d1dd' };
}
