import type { HeroKind } from '../gameLogic';
import type { GameState } from './state';
import { effectiveWaveRumor } from './effectiveRules';
import { seededNumber } from './seededRandom';
import { createWaveTargetPressure } from './waveTargetPressure';
import type { SurvivalRaidPlan } from './survivalTypes';

export function createSurvivalRaidPlan(state: GameState): SurvivalRaidPlan {
  const run = state.survival!;
  const wave = state.wave + 1,
    targets = createWaveTargetPressure(state);
  const effectiveRumor = Math.max(0, state.resources.rumor + effectiveWaveRumor(state));
  const budget = Math.min(
    5,
    1 +
      Math.floor((wave - 1) / 3) +
      (wave > 3 && seededNumber(run.streams.parties, wave * 16 + 15) < 0.4 ? 1 : 0) +
      (wave > 3 && effectiveRumor >= 60 ? 1 : 0),
  );
  const pool: HeroKind[] = ['fighter'];
  if (wave >= 2 && targets.reachableTreasuryCount > 0) pool.push('thief');
  if (wave >= 3 && targets.reachableArmedTrapCount > 0) pool.push('scout');
  if (wave >= 5 && targets.reachableEvidenceCount > 0) pool.push('inspector');
  const heroKinds: HeroKind[] = ['fighter'];
  for (let index = 1; index < budget; index++)
    heroKinds.push(pool[Math.floor(seededNumber(run.streams.parties, wave * 16 + index) * pool.length)]);
  // From raid two, seeds also vary the lead specialist when an eligible objective exists.
  if (budget === 1 && wave > 1 && pool.length > 1)
    heroKinds[0] = pool[Math.floor(seededNumber(run.streams.parties, wave * 16) * pool.length)];
  return { wave, heroKinds, heroesToSpawn: heroKinds.length, budget, effectiveRumor };
}
