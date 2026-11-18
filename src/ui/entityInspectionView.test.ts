import { describe, expect, it } from 'vitest';
import { createSurvivalRun } from '../simulation/survivalRun';
import { HEART } from '../gameLogic';
import { createInitialGameState } from '../simulation/state';
import { createEntityInspectionLines, creatureActivity } from './entityInspectionView';
describe('inspectable entities', () => {
  it('reports actual fallback intent, current/max HP, and escape state', () => {
    const state = createInitialGameState(); state.wave = 2;
    const hero = { id: 'thief', kind: 'thief' as const, row: 0, col: 3, hp: 3, progress: 0, objective: HEART, escaping: false, stolenLoot: 2 };
    state.heroes.push(hero);
    expect(createEntityInspectionLines(state, hero).join(' ')).toContain('3/6 HP · Heading for Turnip Box');
    hero.escaping = true;
    expect(createEntityInspectionLines(state, hero).join(' ')).toContain('Escaping with 2 Loot');
  });
  it('distinguishes current melee engagement from the next objective', () => {
    const state = createInitialGameState(); state.wave = 1;
    const hero = { id: 'fighter', kind: 'fighter' as const, row: 0, col: 2, hp: 5, progress: 0, objective: HEART };
    state.heroes.push(hero);
    state.creatures.push({ id: 'rat', kind: 'rat', row: 0, col: 3, hp: 7, cooldown: 0 });
    expect(createEntityInspectionLines(state, hero).join(' ')).toContain('Fighting a defender; next Turnip Box');
  });
  it('distinguishes idle, returning and combat defender activity', () => {
    const state = createInitialGameState();
    const rat = { id: 'rat', kind: 'rat' as const, row: 0, col: 3, hp: 6, cooldown: 0, home: { row: 0, col: 5, radius: 3, capacity: 1 } };
    state.creatures.push(rat);
    expect(creatureActivity(state, rat)).toBe('returning');
    expect(createEntityInspectionLines(state, rat).join(' ')).toContain('6/8 HP');
    rat.col = 5; expect(creatureActivity(state, rat)).toBe('idle');
    state.heroes.push({ id: 'fighter', kind: 'fighter', row: 0, col: 6, hp: 7, progress: 0, objective: HEART });
    expect(creatureActivity(state, rat)).toBe('engaged');
    expect(createEntityInspectionLines(state, { row: 9, col: 9 })).toEqual([]);
  });
  it('explains a blocked home route instead of claiming the defender is moving', () => {
    const state = createInitialGameState();
    const rat = { id: 'home-rat', kind: 'rat' as const, row: 0, col: 1, hp: 8, cooldown: 0, home: { row: 0, col: 3, radius: 3, capacity: 1 } };
    state.creatures.push(rat, { id: 'blocker', kind: 'rat', row: 0, col: 2, hp: 8, cooldown: 0 });
    expect(creatureActivity(state, rat)).toBe('blocked');
    expect(createEntityInspectionLines(state, rat).join(' ')).toContain('Home route blocked; ready to defend here');
  });

  it('shows actual support intent and finite depletion without a melee claim',()=>{
    const s=createSurvivalRun('inspect-support');s.phase='wave-active';s.tiles[1][2].kind='dug';
    const f={id:'f',kind:'fungus' as const,row:1,col:2,hp:6,cooldown:0,supportRemaining:4};
    s.creatures=[f,{id:'r',kind:'rat',row:0,col:2,hp:3,cooldown:0}];
    expect(createEntityInspectionLines(s,f)[0]).toContain('4/6 healing left this raid · Tending Rat at 0,2');
    f.supportRemaining=0;expect(createEntityInspectionLines(s,f)[0]).toContain('Depleted until next raid');
    s.phase='wave-complete';expect(createEntityInspectionLines(s,f)[0]).toContain('Resting; refills at raid start');
  });
});
