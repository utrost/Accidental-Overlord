import { getGuardZoneForPoint, manhattanDistance, type GridPoint, type GuardZone, type GuardZoneGrid } from '../gameLogic';
import type { CreatureState, GameState } from './state';

export type GuardZoneAssignment = {
  zone: GuardZone | null;
  reason: 'covered-open' | 'nearest-open' | 'rerouted-open' | 'all-full' | 'none';
  blockedZone?: GuardZone;
};

export function countGuardZoneAssignments(creatures: CreatureState[], zone: GuardZone): number {
  return creatures.filter(creature => creature.home?.row === zone.row && creature.home?.col === zone.col).length;
}

export function hasGuardZoneCapacity(creatures: CreatureState[], zone: GuardZone): boolean {
  return countGuardZoneAssignments(creatures, zone) < zone.capacity;
}

export function chooseAssignableGuardZone(state: GameState, point: GridPoint): GuardZoneAssignment {
  const zones = getAllGuardZones(state.guardZones);
  if (zones.length === 0) return { zone: null, reason: 'none' };

  const coveringZone = getGuardZoneForPoint(state.guardZones, point);
  if (coveringZone && hasGuardZoneCapacity(state.creatures, coveringZone)) {
    return { zone: coveringZone, reason: 'covered-open' };
  }

  const openZone = zones
    .filter(zone => hasGuardZoneCapacity(state.creatures, zone))
    .sort((a, b) => manhattanDistance(a, point) - manhattanDistance(b, point) || a.row - b.row || a.col - b.col)[0];

  if (openZone) return { zone: openZone, reason: coveringZone ? 'rerouted-open' : 'nearest-open', blockedZone: coveringZone ?? undefined };

  return { zone: null, reason: 'all-full', blockedZone: coveringZone ?? undefined };
}

function getAllGuardZones(guardZones: GuardZoneGrid): GuardZone[] {
  return guardZones.flat().filter((zone): zone is GuardZone => zone !== null);
}
