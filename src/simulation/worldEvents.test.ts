import { describe, it, expect } from 'vitest';
import { createSurvivalRun } from './survivalRun';
import { prepareWorldEvent, respondToWorldEvent, applyWorldEvent, eventDescription } from './worldEvents';
import { createSurvivalRaidPlan } from './survivalPlanner';
import { expandCellar } from './cellarExpansion';
describe('bounded seeded world responses', () => {
  it('quiet cellars have no event and previews cannot consume randomness', () => { const s = createSurvivalRun('turnips'); s.wave = 4; s.phase = 'wave-complete'; prepareWorldEvent(s); expect(s.survival!.nextEvent?.id).toBe('quiet'); const before = structuredClone(s); for (let i = 0; i < 10; i++)createSurvivalRaidPlan(s); expect(s).toEqual(before); });
  it('commits stable eligible events and enforces a three-raid cooldown', () => { const s = createSurvivalRun('turnips'); s.wave = 4; s.resources.rumor = 80; s.phase = 'wave-complete'; s.rooms[0][3] = 'lair'; expandCellar(s, 'south-burrow'); const e = prepareWorldEvent(s); expect(e?.id).not.toBe('quiet'); const before = structuredClone(e); s.resources.rumor = 0; expect(prepareWorldEvent(s)).toEqual(before); applyWorldEvent(s); s.wave = 5; expect(prepareWorldEvent(s)?.id).toBe('quiet'); });
  it('a complaint has a bounded announced levy or a paid response, applied once', () => {
    const s = createSurvivalRun('turnips'); s.wave = 4; s.phase = 'wave-complete'; s.resources.rumor = 30; s.survival!.nextEvent = { raid: 5, id: 'complaint', tier: 2 }; const loot = s.resources.loot; expect(eventDescription(s)).toContain('1 Loot'); applyWorldEvent(s); applyWorldEvent(s); expect(s.resources.loot).toBe(loot - 1);
    const t = createSurvivalRun('turnips'); t.wave = 4; t.phase = 'wave-complete'; t.survival!.nextEvent = { raid: 5, id: 'complaint', tier: 2 }; expect(respondToWorldEvent(t).ok).toBe(true); const current = t.resources.loot; applyWorldEvent(t); expect(t.resources.loot).toBe(current);
  });
  it('inspection composition and organized entry preview exactly match the committed event', () => {
    const s = createSurvivalRun('turnips'); s.wave = 7; s.phase = 'wave-complete'; s.rooms[0][3] = 'lair'; expandCellar(s, 'south-burrow'); s.survival!.nextEvent = { raid: 8, id: 'inspection', tier: 2 }; expect(createSurvivalRaidPlan(s).heroKinds).toContain('inspector'); expect(createSurvivalRaidPlan(s).heroesToSpawn).toBeLessThanOrEqual(5);
    s.survival!.nextEvent = { raid: 8, id: 'organized-raid', tier: 3, entryId: 'south' }; expect(createSurvivalRaidPlan(s).entryId).toBe('south');
  });
});
