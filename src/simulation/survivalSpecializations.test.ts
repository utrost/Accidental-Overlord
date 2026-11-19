import { describe, expect, it } from 'vitest';
import { createSurvivalRun } from './survivalRun';
import { applyGameCommand } from './commands';
import { effectiveCreature, effectiveFungusBudget, effectiveTrap, isolatedGuardDamageBonus } from './effectiveRules';
import { fungusCanReach, updateFungusTender } from './fungusTender';
import { updateSimulation } from './updateSimulation';
import { prepareSurvivalChoice } from './survivalUpgrades';
import { survivalUpgradeStyle } from '../content/survivalUpgrades';
import { beginBattleReport } from './battleReport';
import type { SimEvent } from './events';

describe('layout-shaped upgrade specializations', () => {
  it('reclaims only a fired trap, with the same reduced damage as the effective query', () => {
    const trial = (kind: 'fighter' | 'scout') => {
      const s = createSurvivalRun('turnips'); s.survival!.upgrades = ['reclamation-club'];
      applyGameCommand(s, { type: 'place-trap', row: 0, col: 1, trap: 'spike-trap' });
      const before = s.resources.materials;
      s.wave = 1; s.phase = 'wave-active'; s.heroesScheduled = 2; s.heroesSpawnedThisWave = 1;
      s.heroes = [{ id: 'hero', kind, row: 0, col: 0, hp: 20, progress: 0, objective: { row: 0, col: 1 } }];
      const events = updateSimulation(s, 1);
      expect(s.traps[0][1]?.usesRemaining).toBe(0);
      return { s, before, events };
    };
    const fired = trial('fighter'), disarmed = trial('scout');
    expect(effectiveTrap(fired.s).damage).toBe(1);
    expect(fired.events).toContainEqual(expect.objectContaining({ type: 'trap-triggered', damage: 1, recoveredMaterials: 1 }));
    expect(fired.s.resources.materials).toBe(fired.before + 1);
    expect(disarmed.events.some(e => e.type === 'trap-triggered')).toBe(false);
    expect(disarmed.s.resources.materials).toBe(disarmed.before);
  });
  it('requires an isolated defender inside its assigned Guard Zone', () => {
    const s = createSurvivalRun('turnips'); s.survival!.upgrades = ['lone-watch'];
    const home = { row: 0, col: 3, radius: 3, capacity: 1 }; s.guardZones[0][3] = home;
    const c = { id: 'rat', kind: 'rat' as const, row: 0, col: 3, hp: 8, cooldown: 0, home };
    s.creatures = [c]; expect(isolatedGuardDamageBonus(s, c)).toBe(2);
    s.creatures.push({ id: 'support', kind: 'fungus', row: 0, col: 4, hp: 6, cooldown: 0 });
    expect(isolatedGuardDamageBonus(s, c)).toBe(0);
    s.creatures.pop(); c.col = 2; expect(isolatedGuardDamageBonus(s, c)).toBe(2); c.col = 7; expect(isolatedGuardDamageBonus(s, c)).toBe(0);
    c.col = 3; s.guardZones[0][3] = null; expect(isolatedGuardDamageBonus(s, c)).toBe(0);
  });
  it.each([20, 2])('credits only used spatial damage in an actual isolated guard attack against %i HP', hp => {
    const s = createSurvivalRun('turnips'); s.survival!.upgrades = ['lone-watch'];
    const home = { row: 0, col: 3, radius: 3, capacity: 1 }; s.guardZones[0][3] = home;
    s.creatures = [{ id: 'rat', kind: 'rat', row: 0, col: 3, hp: 8, cooldown: 0, home }];
    s.heroes = [{ id: 'hero', kind: 'fighter', row: 0, col: 2, hp, progress: 0, objective: { row: 10, col: 10 } }];
    beginBattleReport(s, { row: 0, col: 0 }); s.phase = 'wave-active'; s.wave = 1; s.heroesScheduled = 2; s.heroesSpawnedThisWave = 1;
    const events = updateSimulation(s, 1 / 60);
    expect(events).toContainEqual(expect.objectContaining({ type: 'hero-damaged', amount: 5 }));
    expect(s.battleLedger!.report.defenses[0]).toMatchObject({ damage: Math.min(hp, 5), upgradeDamage: hp > 3 ? 2 : 0 });
  });
  it('extends finite Fungus support through an unbroken Lair network, not plain floor or Doors', () => {
    const s = createSurvivalRun('turnips'); s.survival!.upgrades = ['spore-network'];
    for (const col of [2, 3, 4, 5]) s.rooms[0][col] = 'lair';
    expect(effectiveFungusBudget(s)).toBe(8); expect(effectiveCreature(s, 'rat').cost.loot).toBe(3);
    expect(fungusCanReach(s, { row: 0, col: 2 }, { row: 0, col: 5 })).toBe(true);
    s.rooms[0][4] = null; expect(fungusCanReach(s, { row: 0, col: 2 }, { row: 0, col: 5 })).toBe(false);
    s.rooms[0][4] = 'lair'; s.doors[0][4] = { state: 'closed' };
    expect(fungusCanReach(s, { row: 0, col: 2 }, { row: 0, col: 5 })).toBe(false);
    s.doors[0][4] = null; s.phase = 'wave-active';
    const f = { id: 'f', kind: 'fungus' as const, row: 0, col: 2, hp: 6, cooldown: 0, supportRemaining: 8 };
    const r = { id: 'r', kind: 'rat' as const, row: 0, col: 5, hp: 1, cooldown: 0 }; s.creatures = [f, r];
    const events: SimEvent[] = []; updateFungusTender(s, f, 1, events);
    expect(r.hp).toBe(3); expect(f.supportRemaining).toBe(6); expect(events[0]).toMatchObject({ type: 'creature-healed', networkSteps: 3 });
  });
  it('offers distinct styles while at least three styles remain and never rerolls inspection', () => {
    for (let seed = 0; seed < 24; seed++) {
      const s = createSurvivalRun(`seed-${seed}`); s.wave = 3; s.phase = 'wave-complete';
      const offers = prepareSurvivalChoice(s); expect(new Set(offers.map(survivalUpgradeStyle)).size).toBe(3);
      expect(prepareSurvivalChoice(s)).toEqual(offers);
    }
  });
});
