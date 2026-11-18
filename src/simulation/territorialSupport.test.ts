import { describe, expect, it } from 'vitest';
import { createSurvivalRun } from './survivalRun';
import { applyGameCommand } from './commands';
import { updateGoose, updatePriest, GOOSE_CONTROL, PRIEST_SUPPORT } from './territorialSupport';
import type { HeroState } from './state';
import type { SimEvent } from './events';
const hero = (id: string, kind: HeroState['kind'] = 'fighter', row = 0, col = 2): HeroState => ({ id, kind, row, col, hp: 4, progress: 0, objective: { row: 10, col: 10 } });
describe('bounded territorial and party support', () => {
  it('stations Goose only in optional preparation and counts shared beds', () => {
    const s = createSurvivalRun('turnips');
    expect(applyGameCommand(s, { type: 'place-creature', creature: 'goose', row: 0, col: 1 }).ok).toBe(true);
    expect(s.creatures[0].home).toEqual({ row: 0, col: 1, radius: 2, capacity: 1 });
    s.phase = 'wave-active'; const before = { ...s.resources };
    expect(applyGameCommand(s, { type: 'place-creature', creature: 'goose', row: 0, col: 3 }).ok).toBe(false);
    expect(s.resources).toEqual(before);
  });
  it('honk has finite charges and cannot refresh or stack an existing slow', () => {
    const s = createSurvivalRun('turnips'); s.phase = 'wave-active';
    const goose = { id: 'g', kind: 'goose' as const, row: 0, col: 1, hp: 7, cooldown: 0, supportRemaining: 4 }; s.creatures = [goose]; s.heroes = [hero('h')]; const events: SimEvent[] = [];
    updateGoose(s, goose, 1 / 60, events); expect(s.heroes[0].slowRemaining).toBe(GOOSE_CONTROL.duration); expect(goose.supportRemaining).toBe(3);
    goose.cooldown = 0; updateGoose(s, goose, 1 / 60, events); expect(goose.supportRemaining).toBe(3);
    s.heroes[0].slowRemaining = 0; s.heroes[0].slowImmunity = 1; updateGoose(s, goose, 2, events); expect(goose.supportRemaining).toBe(3);
    s.heroes[0].slowImmunity = 0; goose.supportRemaining = 0; updateGoose(s, goose, 2, events); expect(events).toHaveLength(1);
  });
  it('closed Doors and walls block a honk even inside the distance radius', () => {
    const s = createSurvivalRun('turnips'); s.phase = 'wave-active'; const g = { id: 'g', kind: 'goose' as const, row: 0, col: 1, hp: 7, cooldown: 0, supportRemaining: 4 }; s.creatures = [g]; s.heroes = [hero('h', 'fighter', 0, 3)]; s.doors[0][2] = { state: 'closed' };
    updateGoose(s, g, 1, []); expect(g.supportRemaining).toBe(4);
  });
  it('Priest heals a living non-supporter by lowest ratio then stable ID with a finite budget', () => {
    const s = createSurvivalRun('turnips'); s.phase = 'wave-active'; s.wave = 7; const p = hero('p', 'priest', 0, 1); p.supportRemaining = 3; p.supportCooldown = 0; const a = hero('a'), b = hero('b'); s.heroes = [p, b, a]; const events: SimEvent[] = [];
    updatePriest(s, p, 1 / 60, events); expect(a.hp).toBe(6); expect(b.hp).toBe(4); expect(p.supportRemaining).toBe(1);
    updatePriest(s, p, PRIEST_SUPPORT.cooldown, events); expect(b.hp).toBe(5); expect(p.supportRemaining).toBe(0);
    updatePriest(s, p, 10, events); expect(events).toHaveLength(2);
  });
  it('adjacent defenders interrupt healing and priests cannot heal each other or dead targets', () => {
    const s = createSurvivalRun('turnips'); s.phase = 'wave-active'; s.wave = 7; const p = hero('p', 'priest', 0, 1); p.supportRemaining = 6; const target = hero('a'); s.heroes = [p, target]; s.creatures = [{ id: 'rat', kind: 'rat', row: 0, col: 0, hp: 8, cooldown: 0 }];
    updatePriest(s, p, 10, []); expect(target.hp).toBe(4); s.creatures = []; target.hp = 0; const other = hero('p2', 'priest'); s.heroes.push(other); updatePriest(s, p, 10, []); expect(other.hp).toBe(4); expect(p.supportRemaining).toBe(6);
  });
});
