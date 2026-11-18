import { describe, it, expect } from 'vitest';
import { createInitialGameState } from './state';
import { createSurvivalRun } from './survivalRun';
import { boardForState, createBoardFixture } from './board';
import { applyGameCommand } from './commands';
import { createRuntimeClock, spawnRuntimeHero } from './runtime';
import { resolveSpawnObjective } from './objectives';
import { findHeroPath } from './entityRules';

describe('scenario-owned bounds and objectives', () => {
  it('adapts the original board without changing it', () => { const s = createInitialGameState(); expect(boardForState(s)).toEqual({ rows: 20, cols: 20, box: { row: 10, col: 10 }, entries: [{ id: 'front', row: 0, col: 0, opensAfter: 0 }] }); });
  for (const [rows, cols] of [[8, 12], [24, 28]]) it(`uses ${rows}x${cols} supplied grid for commands, routes and spawning`, () => {
    const s = createBoardFixture(rows, cols); const before = structuredClone(s.resources);
    expect(applyGameCommand(s, { type: 'dig', row: rows, col: 1 }).ok).toBe(false); expect(s.resources).toEqual(before);
    const box = boardForState(s).box; expect(resolveSpawnObjective(s, 'fighter')).toEqual(box);
    const hero = spawnRuntimeHero(s, createRuntimeClock(), 'fighter'); expect(findHeroPath(s, hero, hero, box).length).toBeGreaterThan(0);
    const rock = s.tiles[rows - 1][cols - 1]; expect(applyGameCommand(s, { type: 'dig', row: rock.row, col: rock.col }).ok).toBe(false);
  });
  it('rejects non-integer and non-finite coordinates without spending', () => { const s = createSurvivalRun('turnips'), before = structuredClone(s); for (const row of [NaN, Infinity, 0.5]) expect(applyGameCommand(s, { type: 'dig', row, col: 0 }).ok).toBe(false); expect(s).toEqual(before); });
});
