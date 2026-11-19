import type { GameState } from './state';
import { prepareSurvivalChoice } from './survivalUpgrades';
import { prepareWorldEvent } from './worldEvents';
import { prepareVillageOrdinance } from './villagePressure';
import { survivalContracts } from '../content/survivalContracts';
/** A bounded extended session, not a claim of unlimited content or balanced endless play. */
export const SURVIVAL_LIMIT = 240;
export const SURVIVAL_DEFENDER_CAP = 24;
export function heroWaveLevel(state: Pick<GameState, 'survival' | 'wave'>): number { return state.survival ? Math.min(18, state.wave) : state.wave; }
export function survivalGoal(state: GameState): number { return state.survival?.extended ? SURVIVAL_LIMIT : survivalContracts[state.survival?.contract ?? 'standard'].raids; }
export function canContinueSurvival(state: GameState): boolean { const run = state.survival; return Boolean(run && run.contract === 'standard' && state.phase === 'run-won' && state.wave === 12 && !run.extended && !run.retired); }
export function continueSurvival(state: GameState, restless = false): { ok: boolean; message: string } {
  const run = state.survival;
  if (!run || !canContinueSurvival(state)) return { ok: false, message: 'Continuation is offered once after holding the standard twelve-raid run.' };
  run.extended = true; run.restless = restless; state.phase = 'wave-complete'; prepareSurvivalChoice(state); prepareWorldEvent(state); prepareVillageOrdinance(state);
  return { ok: true, message: `${restless ? 'Restless village' : 'Ordinary extended survival'} chosen. Prepare and choose an improvement before raid 13. ${restless ? 'PLAN previews the surplus levy and changing three-raid ordinances; exemptions are optional. ' : ''}Retire safely from PLAN after any completed raid; this session is capped at 240 raids.` };
}
export function retireSurvival(state: GameState): { ok: boolean; message: string } {
  const run = state.survival;
  if (!run || run.contract !== 'standard' || state.wave < 12 || !['run-won', 'wave-complete'].includes(state.phase) || run.retired) return { ok: false, message: 'Retirement is available in the standard run after raid 12 between raids.' };
  run.retired = true; state.phase = 'run-won'; run.pendingOffers = [];
  return { ok: true, message: `Jan retired with the turnips intact after ${state.stats.wavesSurvived} raids. No further rewards were applied.` };
}
