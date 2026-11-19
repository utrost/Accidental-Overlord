import { describe, expect, it } from 'vitest';
import { createInitialGameState } from './state';
import { beginBattleReport, recordBattleEvents, registerBattleIntruder } from './battleReport';
import { startRuntimeWave, advanceRuntime, createRuntimeClock } from './runtime';
import { createSurvivalRun, survivalMission } from './survivalRun';
import { createCheckpoint, restoreCheckpoint } from './survivalCheckpoint';
import { updateSimulation } from './updateSimulation';

describe('explanatory battle ledger', () => {
  it('attributes actual HP damage and finishing blows without counting overkill', () => {
    const s = createInitialGameState();
    s.creatures = [{ id: 'rat-1', kind: 'rat', row: 0, col: 2, hp: 8, cooldown: 0 }];
    beginBattleReport(s, { row: 0, col: 0 });
    registerBattleIntruder(s, { id: 'hero-1', kind: 'fighter', row: 0, col: 1, hp: 3, progress: 0, objective: { row: 10, col: 10 } });
    recordBattleEvents(s, [
      { type: 'trap-triggered', heroId: 'hero-1', at: { row: 0, col: 1 }, trap: 'spike-trap', damage: 2 },
      { type: 'hero-damaged', heroId: 'hero-1', at: { row: 0, col: 1 }, amount: 2, hp: 1 },
      { type: 'hero-damaged', heroId: 'hero-1', at: { row: 0, col: 1 }, amount: 8, hp: 0, attackerId: 'rat-1' },
      { type: 'hero-defeated', heroId: 'hero-1', cause: 'rat swarm' },
    ]);
    const r = s.battleLedger!.report;
    expect(r.defenses.find(d => d.kind === 'trap')).toMatchObject({ damage: 2, kills: 0 });
    expect(r.defenses.find(d => d.kind === 'rat')).toMatchObject({ damage: 1, kills: 1 });
    expect(r.intruders[0]).toMatchObject({ damageTaken: 3, status: 'defeated' });
  });
  it('identifies the intruder that hit the Box and clamps the final hit', () => {
    const s = createInitialGameState();
    s.heartHp = 1;
    beginBattleReport(s, { row: 0, col: 0 });
    const hero = { id: 'hero-1', kind: 'fighter' as const, row: 10, col: 10, hp: 8, progress: 0, objective: { row: 10, col: 10 } };
    s.heroes = [hero]; s.phase = 'wave-active'; s.wave = 1; s.heroesScheduled = s.heroesSpawnedThisWave = 1;
    registerBattleIntruder(s, hero);
    updateSimulation(s, 2);
    expect(s.phase).toBe('game-over');
    expect(s.battleLedger!.report).toMatchObject({ outcome: 'lost', boxBefore: 1, boxAfter: 0, intruders: [{ boxDamage: 1, status: 'active' }] });
    expect(s.battleLedger!.recent).toHaveLength(1);
    updateSimulation(s, 2);
    expect(s.battleLedger!.recent).toHaveLength(1);
  });
  it('retains bounded, identical reports across frame rates and safe checkpoint recovery', () => {
    const run = (fps: number) => {
      const s = createSurvivalRun('turnips'), c = createRuntimeClock();
      s.creatures = [{ id: 'rat-1', kind: 'rat', row: 0, col: 1, hp: 8, cooldown: 0 }];
      startRuntimeWave(s, c, survivalMission);
      for (let n = 0; n < fps * 150 && s.phase === 'wave-active'; n++) advanceRuntime(s, c, 1 / fps);
      expect(s.phase).toBe('wave-complete');
      const text = createCheckpoint(s, c, 2);
      expect(text).not.toBeNull();
      const restored = restoreCheckpoint(text!);
      expect(restored.ok).toBe(true);
      if (restored.ok) expect(restored.state.battleLedger).toEqual(s.battleLedger);
      const bad = JSON.parse(text!); bad.state.battleLedger.report.defenses[0].damage = -1;
      expect(restoreCheckpoint(JSON.stringify(bad)).ok).toBe(false);
      return s.battleLedger;
    };
    expect(run(30)).toEqual(run(60));
    expect(run(120)).toEqual(run(60));
  });
});
