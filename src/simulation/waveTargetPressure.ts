import { HERO_ENTRY, findPath, getTreasuryTargets, type GridPoint } from '../gameLogic';
import { countReachableInspectorEvidenceTargets } from './objectives';
import type { GameState } from './state';

export type WaveTargetPressure = {
  reachableTreasuryCount: number;
  totalTreasuryCount: number;
  reachableArmedTrapCount: number;
  totalArmedTrapCount: number;
  reachableEvidenceCount: number;
  totalEvidenceCount: number;
};

export function createWaveTargetPressure(state: Pick<GameState, 'tiles' | 'rooms' | 'traps' | 'guardZones'>): WaveTargetPressure {
  const treasuryTargets = getTreasuryTargets(state.rooms);
  const armedTrapTargets = getArmedTrapTargets(state);
  const evidence = countReachableInspectorEvidenceTargets(state);
  return {
    reachableTreasuryCount: treasuryTargets.filter(target => isReachable(state, target)).length,
    totalTreasuryCount: treasuryTargets.length,
    reachableArmedTrapCount: armedTrapTargets.filter(target => isReachable(state, target)).length,
    totalArmedTrapCount: armedTrapTargets.length,
    reachableEvidenceCount: evidence.reachable,
    totalEvidenceCount: evidence.total,
  };
}

function getArmedTrapTargets(state: Pick<GameState, 'traps'>): GridPoint[] {
  const targets: GridPoint[] = [];
  for (let row = 0; row < state.traps.length; row += 1) {
    for (let col = 0; col < (state.traps[row]?.length ?? 0); col += 1) {
      const trap = state.traps[row][col];
      if (trap && trap.usesRemaining > 0) targets.push({ row, col });
    }
  }
  return targets;
}

function isReachable(state: Pick<GameState, 'tiles'>, target: GridPoint): boolean {
  return findPath(state.tiles, HERO_ENTRY.row, HERO_ENTRY.col, target.row, target.col).length > 0;
}
