import type { GameState } from './state';
import { prepareSurvivalChoice } from './survivalUpgrades';
import { prepareWorldEvent } from './worldEvents';
/** A bounded extended session, not a claim of unlimited content or balanced endless play. */
export const SURVIVAL_LIMIT = 240;
export const SURVIVAL_DEFENDER_CAP = 24;
export function heroWaveLevel(state: Pick<GameState, 'survival' | 'wave'>): number { return state.survival ? Math.min(18, state.wave) : state.wave; }
export function continueSurvival(state: GameState): { ok: boolean; message: string } {
  const run = state.survival;
  if (!run || state.phase !== 'run-won' || state.wave !== 12 || run.extended || run.retired) return { ok: false, message: 'Continuation is offered once after holding raid 12.' };
  run.extended = true; state.phase = 'wave-complete'; prepareSurvivalChoice(state); prepareWorldEvent(state);
  return { ok: true, message: 'Extended survival chosen. Prepare and choose an improvement before raid 13. Retire safely from PLAN after any completed raid; this session is capped at 240 raids.' };
}
export function retireSurvival(state: GameState): { ok: boolean; message: string } {
  const run = state.survival;
  if (!run || state.wave < 12 || !['run-won', 'wave-complete'].includes(state.phase) || run.retired) return { ok: false, message: 'Retirement is available after raid 12 between raids.' };
  run.retired = true; state.phase = 'run-won'; run.pendingOffers = [];
  return { ok: true, message: `Jan retired with the turnips intact after ${state.stats.wavesSurvived} raids. No further rewards were applied.` };
}
