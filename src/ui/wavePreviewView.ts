import { calculateRoomWaveRumor, createWavePlan } from '../gameLogic';
import type { GameState } from '../simulation/state';
import { createWaveTargetPressure } from '../simulation/waveTargetPressure';

export type WavePreviewView = {
  summary: string;
  reason: string;
};

export function createWavePreviewView(state: GameState): WavePreviewView {
  if (state.phase !== 'preparing' && state.phase !== 'wave-complete') return { summary: '', reason: '' };

  const pressure = createWaveTargetPressure(state);
  const nextWave = state.wave + 1;
  const roomRumor = calculateRoomWaveRumor(state.rooms);
  const effectiveRumor = state.resources.rumor + roomRumor;
  const plan = createWavePlan(nextWave, effectiveRumor, pressure.reachableTreasuryCount, pressure.reachableArmedTrapCount);
  const fighterCount = plan.heroKinds.filter(kind => kind === 'fighter').length;
  const thiefCount = plan.heroKinds.filter(kind => kind === 'thief').length;
  const scoutCount = plan.heroKinds.filter(kind => kind === 'scout').length;
  const composition = [
    formatCount(fighterCount, 'fighter', 'fighters'),
    formatCount(thiefCount, 'thief', 'thieves'),
    formatCount(scoutCount, 'scout', 'scouts'),
  ].filter(Boolean).join(', ');
  const rumorText = roomRumor > 0
    ? `effective Rumor ${effectiveRumor} after Treasury pressure`
    : `Rumor ${effectiveRumor}`;

  return {
    summary: `Next wave: ${plan.heroesToSpawn} ${pluralize('hero', plan.heroesToSpawn)} — ${composition}.`,
    reason: `Why: Wave ${nextWave}, ${rumorText}, ${formatReachableTargetCount(pressure.reachableTreasuryCount, pressure.totalTreasuryCount, 'Treasury', 'Treasuries')}, ${formatReachableTargetCount(pressure.reachableArmedTrapCount, pressure.totalArmedTrapCount, 'armed trap', 'armed traps')}.`,
  };
}

function formatCount(count: number, singular: string, plural: string): string {
  if (count <= 0) return '';
  return `${count} ${count === 1 ? singular : plural}`;
}

function formatReachableTargetCount(reachable: number, total: number, singular: string, plural: string): string {
  if (reachable <= 0 && total > 0) return `no reachable ${singular === 'Treasury' ? singular : plural} (${total} total)`;
  if (reachable <= 0) return singular === 'Treasury' ? 'no Treasury' : `no ${plural}`;
  return `${reachable} ${reachable === 1 ? singular : plural}`;
}

function pluralize(word: string, count: number): string {
  if (count === 1) return word;
  if (word === 'hero') return 'heroes';
  return `${word}s`;
}
