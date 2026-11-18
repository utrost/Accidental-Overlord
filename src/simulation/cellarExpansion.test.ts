import { describe, it, expect } from 'vitest';
import { createSurvivalRun } from './survivalRun';
import { expandCellar, expansionOffers } from './cellarExpansion';
import { activeEntries, boxPoint } from './board';
import { applyGameCommand } from './commands';
import { findHeroPath } from './entityRules';
import { createSurvivalRaidPlan } from './survivalPlanner';
import { createRuntimeClock, startRuntimeWave, spawnRuntimeHero } from './runtime';
describe('authored cellar pockets and announced entrances', () => {
  it('offers stable seeded tradeoffs without mutating previews', () => { const s = createSurvivalRun('turnips'); s.wave = 3; s.phase = 'wave-complete'; const before = structuredClone(s); expect(expansionOffers(s).map(o => o.id).sort()).toEqual(['east-store', 'south-burrow']); expect(expansionOffers(s)).toEqual(expansionOffers(s)); expect(s).toEqual(before); });
  it('applies expansion atomically without overwriting existing rooms or occupants', () => {
    const s = createSurvivalRun('turnips'); s.wave = 4; s.phase = 'wave-complete'; s.rooms[0][2] = 'lair'; const creature = { id: 'rat', kind: 'rat' as const, row: 0, col: 2, hp: 8, cooldown: 0 }; s.creatures.push(creature); const hp = s.heartHp;
    expect(expandCellar(s, 'east-store').ok).toBe(true); expect(s.tiles[0]).toHaveLength(24); expect(s.rooms[0][2]).toBe('lair'); expect(s.creatures).toContainEqual(creature); expect(s.heartHp).toBe(hp);
    expect(activeEntries(s, 5).map(e => e.id)).toEqual(['front', 'east']); for (const e of activeEntries(s)) expect(findHeroPath(s, { kind: 'fighter' }, e, boxPoint(s)).length).toBeGreaterThan(0);
    const before = structuredClone(s); expect(expandCellar(s, 'east-store').ok).toBe(false); expect(s).toEqual(before);
  });
  it('rejects insufficient resources, blocked attachments, early and active-wave expansion without spending', () => {
    for (const setup of [(s: ReturnType<typeof createSurvivalRun>) => { s.resources.materials = 0; }, (s: ReturnType<typeof createSurvivalRun>) => { s.tiles[0][10].kind = 'rock'; }, (s: ReturnType<typeof createSurvivalRun>) => { s.phase = 'wave-active'; }]) { const s = createSurvivalRun('turnips'); s.wave = 4; s.phase = 'wave-complete'; setup(s); const before = structuredClone(s); expect(expandCellar(s, 'east-store').ok).toBe(false); expect(s).toEqual(before); }
  });
  it('preserves an ordinary route from every entrance with closed Door/Seal combinations', () => {
    const s = createSurvivalRun('turnips'); s.wave = 4; s.phase = 'wave-complete'; expandCellar(s, 'east-store'); const resources = { ...s.resources }; expect(applyGameCommand(s, { type: 'seal', row: 0, col: 21 }).ok).toBe(false); expect(applyGameCommand(s, { type: 'place-door', row: 0, col: 22 }).ok).toBe(false); expect(s.resources).toEqual(resources);
  });
  it('commits the previewed entry at wave start and escape uses the spawn entry', () => {
    const s = createSurvivalRun('turnips'); s.wave = 4; s.phase = 'wave-complete'; expandCellar(s, 'south-burrow'); let plan = createSurvivalRaidPlan(s); for (let n = 0; n < 10 && plan.entryId === 'front'; n++) { s.wave++; plan = createSurvivalRaidPlan(s); }
    const clock = createRuntimeClock(); expect(startRuntimeWave(s, clock)?.heroKinds).toEqual(plan.heroKinds); const h = s.heroes[0]; expect(h.entryId).toBe(plan.entryId); const extra = spawnRuntimeHero(s, clock, 'thief'); expect(extra.entryId).toBe(plan.entryId); expect(extra.row).toBe(plan.entry.row); expect(extra.col).toBe(plan.entry.col);
  });
});

describe('survival entrance reservation', () => {
  it('reserves entry floors and queues a party until the previous intruder leaves', async () => {
    const { advanceRuntime } = await import('./runtime'); const s = createSurvivalRun('turnips');
    expect(applyGameCommand(s, { type: 'place-creature', creature: 'rat', row: 0, col: 0 }).ok).toBe(false);
    expect(applyGameCommand(s, { type: 'place-room', room: 'lair', row: 0, col: 0 }).ok).toBe(false);
    s.wave = 7; const c = createRuntimeClock(); startRuntimeWave(s, c); const first = s.heroes[0]; first.progress = 0; s.creatures.push({ id: 'blocking-rat', kind: 'rat', row: 0, col: 1, hp: 100, cooldown: 20 });
    advanceRuntime(s, c, .8); expect(s.heroesSpawnedThisWave).toBe(1); expect(s.heroes.every(h => h.id === first.id)).toBe(true);
  });
});

it('keeps moving defenders off reserved entries and finds an open route around other defenders', async () => {
  const { getNextCreatureStepToward } = await import('./entityRules'); const s = createSurvivalRun('turnips');
  s.tiles[1][0].kind = 'dug'; s.tiles[1][1].kind = 'dug'; s.tiles[1][2].kind = 'dug';
  const c = { id: 'a', kind: 'rat' as const, row: 1, col: 0, hp: 8, cooldown: 0 }; s.creatures = [c, { id: 'b', kind: 'rat', row: 0, col: 1, hp: 8, cooldown: 0 }];
  expect(getNextCreatureStepToward(s, c, { row: 0, col: 2 })).toEqual({ row: 1, col: 1 });
});
