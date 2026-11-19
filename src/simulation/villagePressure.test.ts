import { describe, expect, it } from 'vitest';
import { createSurvivalRun } from './survivalRun';
import { continueSurvival } from './extendedSurvival';
import { activeOrdinance, prepareVillageOrdinance, payOrdinanceExemption, villageLevy, villagePressureLines } from './villagePressure';
import { chooseSurvivalUpgrade } from './survivalUpgrades';
import { createCheckpoint, restoreCheckpoint } from './survivalCheckpoint';
import { createRuntimeClock, startRuntimeWave } from './runtime';
import { effectiveFungusBudget, effectiveGooseBudget, effectiveHeroHpBonus, effectiveTrap } from './effectiveRules';
import { heroMaximum } from './territorialSupport';

const boundary = () => {
  const s = createSurvivalRun('turnips'); s.wave = 12; s.phase = 'run-won'; s.stats.wavesSurvived = s.stats.lastRewardedWave = 12;
  s.resources = { loot: 140, materials: 104, rumor: 90 };
  return s;
};
describe('opt-in Restless village continuation', () => {
  it('keeps ordinary continuation free of levy and conditions', () => {
    const s = boundary(); continueSurvival(s);
    expect(villageLevy(s)).toEqual({ loot: 0, materials: 0 });
    expect(prepareVillageOrdinance(s)).toBeUndefined(); expect(villagePressureLines(s)).toEqual([]);
  });
  it('announces and prices one deterministic condition per three-raid block without rerolls', () => {
    const s = boundary(); continueSurvival(s, true);
    const first = structuredClone(s.survival!.ordinance!);
    s.resources.loot++; expect(prepareVillageOrdinance(s)).toEqual(first);
    s.wave = 14; expect(prepareVillageOrdinance(s)).toEqual(first);
    s.wave = 15; const second = prepareVillageOrdinance(s)!;
    s.wave = 18; const third = prepareVillageOrdinance(s)!;
    expect(new Set([first.id, second.id, third.id]).size).toBe(3);
    expect(second.fromRaid).toBe(16); expect(third.throughRaid).toBe(21);
  });
  it('deducts a surplus-only levy exactly once at accepted WAVE and never incurs debt', () => {
    const s = boundary(); continueSurvival(s, true);
    expect(villageLevy(s)).toEqual({ loot: 10, materials: 10 });
    chooseSurvivalUpgrade(s, s.survival!.pendingOffers[0]);
    if(s.survival!.nextEvent)s.survival!.nextEvent.resolved=true;
    const before = { ...s.resources }, levy = villageLevy(s), clock = createRuntimeClock();
    expect(startRuntimeWave(s, clock)).not.toBeNull();
    expect(s.resources.loot).toBe(before.loot - levy.loot);
    expect(s.resources.materials).toBe(before.materials - levy.materials);
    const active = structuredClone(s); expect(startRuntimeWave(s, clock)).toBeNull(); expect(s).toEqual(active);
    s.resources.loot = 40; s.resources.materials = 24; expect(villageLevy(s)).toEqual({ loot: 0, materials: 0 });
  });
  it('makes a paid exemption optional, atomic and valid for the remaining block only', () => {
    const s = boundary(); continueSurvival(s, true);
    const price = { ...s.survival!.ordinance!.price }, before = { ...s.resources };
    expect(payOrdinanceExemption(s).ok).toBe(true);
    expect(s.resources.loot).toBe(before.loot - price.loot); expect(s.resources.materials).toBe(before.materials - price.materials);
    expect(activeOrdinance(s)).toBeUndefined();
    const paid = structuredClone(s); expect(payOrdinanceExemption(s).ok).toBe(false); expect(s).toEqual(paid);
    s.wave = 15; prepareVillageOrdinance(s); s.resources.materials = 0;
    const poor = structuredClone(s); expect(payOrdinanceExemption(s).ok).toBe(false); expect(s).toEqual(poor);
    expect(activeOrdinance(s)).toBeDefined();
  });
  it('reports the surplus and complaint charges separately without hiding their combined cost', () => {
    const s = boundary(); continueSurvival(s, true); chooseSurvivalUpgrade(s, s.survival!.pendingOffers[0]);
    expect(s.survival!.nextEvent?.id).toBe('complaint');
    const before = s.resources.loot, levy = villageLevy(s); startRuntimeWave(s, createRuntimeClock());
    expect(s.resources.loot).toBe(before - levy.loot - 1);
    expect(s.battleLedger!.report.levy).toEqual(levy);
    expect(s.battleLedger!.report.complaintLevy).toBe(1);
  });
  it.each(['heavy-boots', 'cold-cellar', 'drilled-party'] as const)('applies and waives %s through effective queries and actual raid initialization', id => {
    const s = boundary(); continueSurvival(s, true); s.survival!.ordinance!.id = id;
    chooseSurvivalUpgrade(s, s.survival!.pendingOffers[0]);
    const base = createSurvivalRun('turnips'); base.survival!.upgrades = [...s.survival!.upgrades];
    expect(effectiveTrap(s).damage).toBe(id === 'heavy-boots' ? Math.max(1, effectiveTrap(base).damage - 2) : effectiveTrap(base).damage);
    expect(effectiveFungusBudget(s)).toBe(effectiveFungusBudget(base) - (id === 'cold-cellar' ? 3 : 0));
    expect(effectiveGooseBudget(s)).toBe(id === 'cold-cellar' ? 2 : 4);
    expect(effectiveHeroHpBonus(s)).toBe(id === 'drilled-party' ? 3 : 0);
    const clock = createRuntimeClock(); startRuntimeWave(s, clock);
    expect(s.heroes[0].hp).toBe(heroMaximum(s, s.heroes[0]));
    expect(s.heroes[0].hp).toBe(6 + 13 + (id === 'drilled-party' ? 3 : 0));
  });
  it('round-trips a pending notice and exemption price before choices or combat', () => {
    const s = boundary(); continueSurvival(s, true);
    const text = createCheckpoint(s, createRuntimeClock(), 1);
    expect(text).not.toBeNull(); const r = restoreCheckpoint(text!); expect(r.ok).toBe(true);
    if (r.ok) expect(r.state).toEqual(s);
    for (const mutate of [
      (p: any) => { p.state.survival.contract = 'unlisted'; },
      (p: any) => { p.state.survival.ordinance.price.loot = -1; },
      (p: any) => { p.state.survival.ordinance.fromRaid = 99; },
      (p: any) => { p.state.survival.extended = false; },
    ]) { const p = JSON.parse(text!); mutate(p); expect(restoreCheckpoint(JSON.stringify(p)).ok).toBe(false); }
  });
});
