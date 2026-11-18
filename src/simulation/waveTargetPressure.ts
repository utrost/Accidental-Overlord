import { primaryEntry } from './board';
import { getTreasuryTargets, type GridPoint, type HeroKind } from '../gameLogic';
import { countReachableInspectorEvidenceTargets } from './objectives';
import { findHeroPath, type HeroNavigationState } from './entityRules';
import type { GameState } from './state';

export type WaveTargetPressure = {
  reachableTreasuryCount: number;
  totalTreasuryCount: number;
  reachableArmedTrapCount: number;
  totalArmedTrapCount: number;
  reachableEvidenceCount: number;
  totalEvidenceCount: number;
};

export function createWaveTargetPressure(state: Pick<GameState, 'tiles' | 'rooms' | 'traps' | 'guardZones'> & HeroNavigationState): WaveTargetPressure {
  const treasuryTargets = getTreasuryTargets(state.rooms);
  const armedTrapTargets = getArmedTrapTargets(state);
  const evidence = countReachableInspectorEvidenceTargets(state);
  return {
    reachableTreasuryCount: treasuryTargets.filter(target => isReachable(state, target, 'thief')).length,
    totalTreasuryCount: treasuryTargets.length,
    reachableArmedTrapCount: armedTrapTargets.filter(target => isReachable(state, target, 'scout')).length,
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

function isReachable(state: HeroNavigationState, target: GridPoint, kind: HeroKind): boolean {
  return findHeroPath(state, { kind }, primaryEntry(state), target).length > 0;
}
