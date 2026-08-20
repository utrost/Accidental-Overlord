import { describe, expect, it } from 'vitest';
import { HEART, HERO_ENTRY } from '../gameLogic';
import type { SimEvent } from '../simulation/events';
import type { HeroState } from '../simulation/state';
import { createEscapeAftermathView, createHeroIntentView, createThreatSummary } from './heroIntentView';

function hero(overrides: Partial<HeroState> = {}): HeroState {
  return {
    id: 'hero-1',
    kind: 'fighter',
    row: 0,
    col: 0,
    hp: 6,
    progress: 0,
    objective: HEART,
    ...overrides,
  };
}

describe('hero intent view model', () => {
  it('labels hero roles with compact readable markers', () => {
    expect(createHeroIntentView(hero({ kind: 'fighter' })).label).toBe('F');
    expect(createHeroIntentView(hero({ kind: 'thief' })).label).toBe('T');
    expect(createHeroIntentView(hero({ kind: 'scout' })).label).toBe('S');
    expect(createHeroIntentView(hero({ kind: 'inspector' })).label).toBe('I');
  });

  it('describes active hero intent from kind and state', () => {
    expect(createHeroIntentView(hero({ kind: 'fighter' })).intent).toBe('Turnip Box');
    expect(createHeroIntentView(hero({ kind: 'thief', objective: { row: 0, col: 3 } })).intent).toBe('Treasury');
    expect(createHeroIntentView(hero({ kind: 'scout', objective: { row: 0, col: 4 } })).intent).toBe('Trap');
    expect(createHeroIntentView(hero({ kind: 'inspector', objective: { row: 0, col: 5 } })).intent).toBe('Evidence');
    expect(createHeroIntentView(hero({ kind: 'scout', escaping: true, objective: HERO_ENTRY })).intent).toBe('Escape');
  });

  it('summarizes active threats by role and escaping count', () => {
    const summary = createThreatSummary([
      hero({ id: 'fighter-1', kind: 'fighter' }),
      hero({ id: 'fighter-2', kind: 'fighter' }),
      hero({ id: 'thief-1', kind: 'thief' }),
      hero({ id: 'scout-1', kind: 'scout', escaping: true, objective: HERO_ENTRY }),
      hero({ id: 'inspector-1', kind: 'inspector' }),
    ]);

    expect(summary).toBe('Threats: F:2 T:1 S:1 I:1 Esc:1');
  });

  it('returns a quiet threat summary when no heroes are active', () => {
    expect(createThreatSummary([])).toBe('Threats: none');
  });

  it('formats thief escape aftermath with stolen Loot and Rumor delta', () => {
    const event: Extract<SimEvent, { type: 'hero-escaped' }> = {
      type: 'hero-escaped',
      heroId: 'thief-1',
      heroKind: 'thief',
      stolenLoot: 3,
      rumorDelta: 1,
    };

    expect(createEscapeAftermathView(event).message).toBe('Thief escaped with 3 Loot. Rumor +1: greed spreads, and future parties expect treasure.');
  });

  it('formats scout escape aftermath with the trap reason and Rumor delta', () => {
    const event: Extract<SimEvent, { type: 'hero-escaped' }> = {
      type: 'hero-escaped',
      heroId: 'scout-1',
      heroKind: 'scout',
      stolenLoot: 0,
      rumorDelta: 1,
    };

    expect(createEscapeAftermathView(event).message).toBe('Scout escaped after mapping the traps. Rumor +1: the village learns which floor spikes are real.');
  });

  it('formats fighter morale escape aftermath with the panic reason and Rumor delta', () => {
    const event: Extract<SimEvent, { type: 'hero-escaped' }> = {
      type: 'hero-escaped',
      heroId: 'fighter-1',
      heroKind: 'fighter',
      stolenLoot: 0,
      rumorDelta: 1,
    };

    expect(createEscapeAftermathView(event).message).toBe('Fighter fled at low morale. Rumor +1: surviving heroes now know the cellar fights back.');
  });

  it('formats inspector escape aftermath with the evidence reason and bigger Rumor delta', () => {
    const event: Extract<SimEvent, { type: 'hero-escaped' }> = {
      type: 'hero-escaped',
      heroId: 'inspector-1',
      heroKind: 'inspector',
      stolenLoot: 0,
      rumorDelta: 2,
    };

    expect(createEscapeAftermathView(event).message).toBe('Inspector escaped with evidence. Rumor +2: the village now suspects zoning violations under the turnips.');
  });
});
