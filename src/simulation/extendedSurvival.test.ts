import { describe, it, expect } from 'vitest';
import { createSurvivalRun } from './survivalRun';
import { continueSurvival, retireSurvival, SURVIVAL_LIMIT, heroWaveLevel } from './extendedSurvival';
import { needsSurvivalChoice, prepareSurvivalChoice, chooseSurvivalUpgrade } from './survivalUpgrades';
import { createRuntimeClock, startRuntimeWave } from './runtime';
import { updateSimulation } from './updateSimulation';
describe('deliberate extended survival', () => {
  const boundary = () => { const s = createSurvivalRun('turnips'); s.wave = 12; s.phase = 'run-won'; s.stats.wavesSurvived = 12; s.stats.lastRewardedWave = 12; return s; };
  it('continues once without duplicate rewards and requires the raid-12 improvement', () => { const s = boundary(), before = { ...s.resources }; expect(continueSurvival(s).ok).toBe(true); expect(s.resources).toEqual(before); expect(s.phase).toBe('wave-complete'); expect(needsSurvivalChoice(s)).toBe(true); expect(startRuntimeWave(s, createRuntimeClock())).toBeNull(); const offers = prepareSurvivalChoice(s); expect(offers).toHaveLength(3); expect(chooseSurvivalUpgrade(s, offers[0]).ok).toBe(true); expect(startRuntimeWave(s, createRuntimeClock())?.wave).toBe(13); expect(continueSurvival(s).ok).toBe(false); });
  it('allows voluntary retirement only at a safe post-12 boundary', () => { const s = boundary(); continueSurvival(s); expect(retireSurvival(s).ok).toBe(true); expect(s.phase).toBe('run-won'); expect(s.survival!.retired).toBe(true); expect(continueSurvival(s).ok).toBe(false); const t = createSurvivalRun('turnips'); expect(retireSurvival(t).ok).toBe(false); });
  it('continues milestone choices while bounding stats and final session length', () => { const s = boundary(); continueSurvival(s); s.wave = 198; expect(needsSurvivalChoice(s)).toBe(true); expect(heroWaveLevel(s)).toBe(18); s.phase = 'wave-active'; s.wave = SURVIVAL_LIMIT; s.heroesScheduled = 0; s.heroesSpawnedThisWave = 0; s.heroes = []; updateSimulation(s, 1 / 60); expect(s.phase).toBe('run-won'); expect(continueSurvival(s).ok).toBe(false); });
});
