import { primaryEntry } from '../simulation/board';
import { effectiveTrap } from '../simulation/effectiveRules';
import { findPath, getGuardZoneForPoint, getRoomCounts, type GridPoint } from '../gameLogic';
import { findHeroPath } from '../simulation/entityRules';
import { createNextWavePlan } from '../simulation/wavePlanning';
import type { MissionDefinition } from '../simulation/missions';
import type { HeroKind } from '../gameLogic';
import type { GameState } from '../simulation/state';
import { createWaveTargetPressure } from '../simulation/waveTargetPressure';
import { createLairBedAssignmentView } from './lairBedView';

export type PrepRiskTileLabel = {
  row: number;
  col: number;
  text: string;
  color: string;
};

export type PrepRiskView = {
  summary: string;
  tileLabels: PrepRiskTileLabel[];
};

export type PrepRiskViewOptions = {
  compact?: boolean;
  mission?: MissionDefinition | null;
};

export function createPrepRiskView(state: GameState, options: PrepRiskViewOptions = {}): PrepRiskView {
  const roster = createNextWavePlan(state, options.mission).heroKinds;
  const rooms = getRoomCounts(state.rooms);
  const pressure = createWaveTargetPressure(state);
  const armedTrapCount = state.traps.flat().filter(trap => trap && trap.usesRemaining > 0).length;
  const firedTraps = state.traps.flat().filter(trap => trap && trap.usesRemaining <= 0);
  const firedTrapCount = firedTraps.length;
  const materialsToRearm = firedTraps.reduce((total, trap) => {
    if (!trap) return total;
    return total + (effectiveTrap(state).resetCost.materials);
  }, 0);

  const parts: string[] = [];
  if (rooms.treasury > 0) parts.push(`Risk: ${state.resources.loot} Loot in ${rooms.treasury} ${pluralize('Treasury', rooms.treasury)}`);
  else parts.push('no Treasury risk');

  if (armedTrapCount > 0 || firedTrapCount > 0) {
    parts.push(`Traps: ${armedTrapCount} armed / ${firedTrapCount} fired — need ${materialsToRearm} ${pluralize('Material', materialsToRearm)} to fully rearm`);
  } else {
    parts.push('no trap maintenance');
  }

  if (roster.includes('scout') && pressure.reachableArmedTrapCount > 0) {
    parts.push('Scout risk: Scouts target reachable armed traps next wave');
  }

  const nextWave = state.wave + 1;
  if (roster.includes('inspector') && pressure.reachableEvidenceCount > 0) {
    parts.push(`Inspector risk: ${pressure.reachableEvidenceCount} reachable ${pluralize('evidence tile', pressure.reachableEvidenceCount)} can file Rumor +1 citations; guard the evidence and exit routes before wave ${nextWave}`);
  }

  const breachableDoorCount = countReachableClosedDoors(state);
  if (doorOpeners(state, roster) && breachableDoorCount > 0) {
    parts.push(`Door risk: ${breachableDoorCount} closed ${pluralize('Door', breachableDoorCount)} can be opened by Thieves or veteran Fighters next wave`);
  }

  const lairBeds = rooms.lair > 0 ? createLairBedAssignmentView(state) : null;
  if (lairBeds) parts.push(options.compact ? createCompactLairBedSummary(state) : lairBeds.summary);

  return {
    summary: `Prep: ${parts.join('; ')}.`,
    tileLabels: createTileLabels(state, roster),
  };
}

function createCompactLairBedSummary(state: GameState): string {
  let total = 0;
  let occupied = 0;
  let openGuarded = 0;
  let openUnguarded = 0;

  for (let row = 0; row < state.rooms.length; row += 1) {
    for (let col = 0; col < (state.rooms[row]?.length ?? 0); col += 1) {
      if (state.rooms[row][col] !== 'lair') continue;
      total += 1;
      const hasCreature = state.creatures.some(creature => creature.row === row && creature.col === col);
      if (hasCreature) {
        occupied += 1;
      } else if (getGuardZoneForPoint(state.guardZones, { row, col })) {
        openGuarded += 1;
      } else {
        openUnguarded += 1;
      }
    }
  }

  const open = openGuarded + openUnguarded;
  const openType = open === 0
    ? 'none open'
    : openGuarded > 0 && openUnguarded > 0
      ? `${open} open, mixed guard`
      : openGuarded > 0
        ? `${open} open, guarded`
        : `${open} open, unguarded`;
  return `Lair: ${occupied}/${total} beds used; ${openType}`;
}

function createTileLabels(state: GameState, roster: HeroKind[]): PrepRiskTileLabel[] {
  const labels: PrepRiskTileLabel[] = [];
  if (state.rooms.flat().some(room => room === 'lair')) {
    labels.push(...createLairBedAssignmentView(state).labels);
  }
  for (let row = 0; row < state.tiles.length; row += 1) {
    for (let col = 0; col < (state.tiles[row]?.length ?? 0); col += 1) {
      if (state.rooms[row]?.[col] === 'treasury') {
        labels.push({ row, col, text: `RISK ${state.resources.loot}`, color: '#ffd86b' });
      }
      const door = state.doors[row]?.[col];
      if (door?.state === 'closed' && doorOpeners(state, roster) && isReachable(state, { row, col })) {
        labels.push({ row, col, text: 'CAN OPEN', color: '#d2b6ff' });
      }
      const trap = state.traps[row]?.[col];
      if (trap && trap.usesRemaining <= 0) {
        const resetCost = effectiveTrap(state).resetCost.materials;
        labels.push({ row, col, text: `REARM ${resetCost}M`, color: '#b8b1ff' });
      } else if (trap && trap.usesRemaining > 0 && roster.some(kind => (kind === 'thief' || kind === 'scout') && findHeroPath({ ...state, wave: state.wave + 1 }, { kind }, primaryEntry(state), { row, col }).length > 0)) {
        labels.push({ row, col, text: 'PATH +', color: '#ff8f70' });
      }
    }
  }
  return labels;
}

function countReachableClosedDoors(state: GameState): number {
  let total = 0;
  for (let row = 0; row < state.doors.length; row += 1) {
    for (let col = 0; col < (state.doors[row]?.length ?? 0); col += 1) {
      const door = state.doors[row][col];
      if (door?.state === 'closed' && isReachable(state, { row, col })) total += 1;
    }
  }
  return total;
}

function doorOpeners(state: GameState, roster: HeroKind[]): boolean {
  return roster.includes('thief') || (state.wave + 1 >= 4 && roster.includes('fighter'));
}

function isReachable(state: GameState, point: GridPoint): boolean {
  return findPath(state.tiles, primaryEntry(state).row, primaryEntry(state).col, point.row, point.col).length > 0;
}

function pluralize(word: string, count: number): string {
  return count === 1 ? word : `${word}s`;
}
