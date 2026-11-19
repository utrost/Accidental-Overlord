import { expect, it } from 'vitest';
import { heroDefinitions } from '../content/heroes';
import { creatureDefinitions } from '../content/creatures';
import { storybookAssets } from '../phaser/storybookAssets';
import { createSurvivalRun } from '../simulation/survivalRun';
import { createGameStateForMission } from '../simulation/missions';
import { boxPoint } from '../simulation/board';
import { effectiveCreature } from '../simulation/effectiveRules';
import type { CreatureState, HeroState } from '../simulation/state';
import { heroHealthMaximum } from './entityInspectionView';
import { createUnitRosterView, resolveRosterTarget } from './unitRosterView';

it('shows all intruder portraits, actual HP and intent without changing the run', () => {
  const state = createSurvivalRun('turnips'); state.phase = 'wave-active'; state.wave = 9;
  state.heroes = Object.keys(heroDefinitions).map((kind, index) => ({ id: `visitor-${index}`, kind,
    row: 0, col: index, hp: 2, progress: 0, objective: boxPoint(state),
    ...(kind === 'priest' ? { supportRemaining: 3 } : {}),
  } as HeroState));
  const before = structuredClone(state);
  const view = createUnitRosterView(state, 'intruders', { paused: true });
  expect(view.units).toHaveLength(5);
  for (const unit of view.units!) {
    const hero = state.heroes.find(h => unit.action.id.endsWith(h.id))!;
    expect(unit.image.path).toBe(storybookAssets[hero.kind].path);
    expect(unit.health).toEqual({ value: hero.hp, maximum: heroHealthMaximum(state, hero) });
  }
  expect(view.body.join(' ')).toContain('Combat is paused');
  expect(view.units!.find(u => u.title === 'Priest')!.detail).toContain('3/6 healing left');
  expect(state).toEqual(before);
});

it('sorts wounded defenders by actual health fraction and shares modified support budgets', () => {
  const state = createSurvivalRun('turnips'); state.wave = 9;
  state.survival!.upgrades.push('spore-network', 'stout-defenders');
  state.creatures = Object.keys(creatureDefinitions).map((kind, index) => ({ id: `inhabitant-${index}`, kind,
    row: 0, col: index + 1, hp: index + 1, cooldown: 0, supportRemaining: 2,
  } as CreatureState));
  const before = structuredClone(state);
  const units = createUnitRosterView(state, 'defenders').units!;
  const ratios = units.map(u => u.health.value / u.health.maximum);
  expect(ratios).toEqual([...ratios].sort((a, b) => a - b));
  for (const unit of units) {
    const creature = state.creatures.find(c => unit.action.id.endsWith(c.id))!;
    expect(unit.health.maximum).toBe(effectiveCreature(state, creature.kind).hp);
  }
  expect(units.find(u => u.title === 'Fungus Tender')!.detail).toContain('Next raid: 8 healing HP');
  state.phase = 'wave-active';
  expect(createUnitRosterView(state, 'defenders').units!.find(u => u.title === 'Fungus Tender')!.detail).toContain('2/8 healing left');
  state.phase = before.phase;
  expect(state).toEqual(before);
});

it('resolves find actions by current identity after movement and refuses departed or wrong-group units', () => {
  const state = createSurvivalRun('turnips');
  const hero: HeroState = { id: 'visitor:with:colons', kind: 'fighter', row: 0, col: 2, hp: 3, progress: 0, objective: boxPoint(state) };
  state.heroes.push(hero);
  expect(createUnitRosterView(state, 'intruders').units![0].action.id).toBe('roster:focus:intruders:visitor:with:colons');
  hero.row = 1; hero.col = 3;
  expect(resolveRosterTarget(state, 'intruders', hero.id)).toEqual({ row: 1, col: 3 });
  expect(resolveRosterTarget(state, 'defenders', hero.id)).toBeNull();
  state.heroes = [];
  expect(resolveRosterTarget(state, 'intruders', hero.id)).toBeNull();
});

it('bounds long lists, discloses omissions, and keeps empty/terminal guidance mission-safe', () => {
  const state = createGameStateForMission('suspicious-floor-technology')!;
  const empty = createUnitRosterView(state, 'defenders');
  expect(empty.units).toHaveLength(0);
  expect(empty.body.join(' ')).not.toContain('Treasury');
  expect(empty.body.join(' ')).not.toContain('Lair');
  state.creatures = Array.from({ length: 80 }, (_, index) => ({ id: `fixture-${index}`, kind: 'rat', row: 0, col: 1, hp: 4, cooldown: 0 }));
  state.phase = 'game-over';
  const terminal = createUnitRosterView(state, 'defenders');
  expect(terminal.units).toHaveLength(64);
  expect(terminal.body.join(' ')).toContain('16 additional');
  expect(terminal.actions).toContainEqual({ id: 'battle:results', label: 'BACK TO RESULTS' });
});
