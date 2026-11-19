import { describe, expect, it } from 'vitest';
import { survivalContracts } from '../content/survivalContracts';
import { createSurvivalRun, survivalMission } from './survivalRun';
import { activeEntries, boxPoint } from './board';
import { findHeroPath } from './entityRules';
import { effectiveCapacity, effectiveDigMaterials } from './effectiveRules';
import { applyGameCommand } from './commands';
import { attractMonstersAfterWave } from './monsterAttraction';
import { createCheckpoint, restoreCheckpoint } from './survivalCheckpoint';
import { createRuntimeClock } from './runtime';
import { continueSurvival, survivalGoal } from './extendedSurvival';
import { updateSimulation } from './updateSimulation';
import { needsSurvivalChoice } from './survivalUpgrades';
import { createPlacementAffordanceView } from '../ui/placementAffordanceView';
import { createRunEndingView } from '../ui/runEndingView';

describe('short seeded contracts', () => {
  it('uses the same scarce digging yield in preview and actual spending', () => {
    const s = createSurvivalRun('turnips', 'scrap-shortage');
    expect(s.resources.materials).toBe(8);
    const command = { type: 'dig' as const, row: 1, col: 3 };
    expect(createPlacementAffordanceView(s, command).message).toContain('+1 Material');
    expect(applyGameCommand(s, command).ok).toBe(true);
    expect(s.resources).toEqual({ loot: 25, materials: 9, rumor: 1 });
    expect(effectiveDigMaterials(createSurvivalRun('turnips'))).toBe(2);
  });
  it('caps paid hires and passive arrivals at six including support', () => {
    const s = createSurvivalRun('turnips', 'small-crew');
    for (const col of [1, 2, 3, 4, 5, 6]) { s.rooms[0][col] = 'lair'; expect(applyGameCommand(s, { type: 'place-creature', creature: 'rat', row: 0, col }).ok).toBe(true); }
    expect(effectiveCapacity(s)).toBe(6); s.rooms[0][7]='lair';
    expect(applyGameCommand(s, { type: 'place-creature', creature: 'fungus', row: 0, col: 7 }).ok).toBe(false);
    s.wave = 5;
    expect(attractMonstersAfterWave(s).attracted).toBe(0);
    expect(s.creatures).toHaveLength(6);
  });
  it('authors two ordinary routes from the start without charging a player expansion', () => {
    const s = createSurvivalRun('turnips', 'split-cellar');
    expect(s.board?.cols).toBe(24);
    expect(s.survival?.sectors).toEqual(['east-store']);
    expect(s.resources).toEqual({ loot: 26, materials: 22, rumor: 0 });
    expect(activeEntries(s, 1).map(e => e.id)).toEqual(['front', 'east']);
    for (const entry of activeEntries(s, 1)) expect(findHeroPath(s, { kind: 'fighter' }, entry, boxPoint(s)).length).toBeGreaterThan(1);
  });
  it.each(Object.keys(survivalContracts) as (keyof typeof survivalContracts)[])('restores %s with the same contract, seed and board', contract => {
    const s = createSurvivalRun('turnips', contract), c = createRuntimeClock();
    const saved = createCheckpoint(s, c, 1);
    expect(saved).not.toBeNull();
    const r = restoreCheckpoint(saved!);
    expect(r.ok).toBe(true); if (r.ok) expect(r.state).toEqual(s);
  });
  it.each(['small-crew', 'split-cellar'] as const)('offers later upgrades and ends %s at its actual goal once', contract => {
    const s = createSurvivalRun('turnips', contract);
    s.wave = 12; s.phase = 'wave-complete';
    expect(needsSurvivalChoice(s)).toBe(true);
    s.wave = survivalGoal(s); s.phase = 'wave-active';
    s.stats.lastRewardedWave = s.wave - 1; s.stats.wavesSurvived = s.wave - 1;
    const events=updateSimulation(s, 1 / 60);
    expect(s.phase).toBe('run-won'); expect(needsSurvivalChoice(s)).toBe(false);
    expect(events).toContainEqual(expect.objectContaining({type:'message',text:expect.stringContaining(`${survivalGoal(s)} raids held`)}));
    expect(continueSurvival(s).ok).toBe(false);
    expect(createRunEndingView(s, survivalMission).title).toContain(`${survivalGoal(s)} raids held`);
    const ended = structuredClone(s); updateSimulation(s, 3); expect(s).toEqual(ended);
  });
});
