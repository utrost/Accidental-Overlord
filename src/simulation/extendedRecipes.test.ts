import { describe, it, expect } from 'vitest';
import { runSurvivalRecipe } from './survivalRecipes';

describe('legal extended survival and role counterplay', () => {
  it('continues, adapts, retires and restores the same subsequent transcript', () => {
    const options = { maxRaids: 24, goose: 'near' as const };
    const normal = runSurvivalRecipe('turnips', 'supported-defenders', 1 / 60, true, 'normal', options);
    const resumed = runSurvivalRecipe('turnips', 'supported-defenders', 1 / 60, true, 'normal', { ...options, restoreEvery: 3 });
    expect(normal.raids).toHaveLength(24); expect(normal.retired).toBe(true); expect(normal.extended).toBe(true);
    expect(resumed.recoveries.length).toBeGreaterThan(0); expect({ ...resumed, recoveries: [] }).toEqual(normal);
  },30000);
  it('gives useful Goose control on a defended route with a legal distant-post comparison', () => {
    const near = runSurvivalRecipe('seed-0', 'supported-defenders', 1 / 60, true, 'normal', { maxRaids: 12, goose: 'near', reposition: false });
    const far = runSurvivalRecipe('seed-0', 'supported-defenders', 1 / 60, true, 'normal', { maxRaids: 12, goose: 'far', reposition: false });
    expect(near.gooseSlows.length).toBeGreaterThan(0); expect(far.gooseSlows).toEqual([]); expect(near.stats.heroesDefeated).toBeGreaterThan(far.stats.heroesDefeated); expect(near.resources.loot).toBeGreaterThan(far.resources.loot);
  });
  it('makes early Priest interception prevent healing instead of granting another stat bonus', () => {
    const near = runSurvivalRecipe('seed-14', 'supported-defenders', 1 / 60, true, 'normal', { maxRaids: 12, interceptor: 'near', reposition: false });
    const far = runSurvivalRecipe('seed-14', 'supported-defenders', 1 / 60, true, 'normal', { maxRaids: 12, interceptor: 'far', reposition: false });
    expect(near.priestHeals).toEqual([]); expect(far.priestHeals.length).toBeGreaterThan(0); expect(near.stats.heroesDefeated).toBeGreaterThan(far.stats.heroesDefeated);
  });
  it('matches two-entry parties, support and events at 30/60/120 FPS and long frames', () => {
    const options = { maxRaids: 18, sectors: ['south-burrow' as const], goose: 'near' as const };
    const baseline = runSurvivalRecipe('seed-13', 'guard-investment', 1 / 60, true, 'normal', options);
    for (const frame of [1 / 30, 1 / 120, 5]) expect(runSurvivalRecipe('seed-13', 'guard-investment', frame, true, 'normal', options)).toEqual(baseline);
  }, 30000);
});

it('allocates exactly the same creature IDs as the scene for the same legal commands',()=>{
 const run=runSurvivalRecipe('turnips','supported-defenders');
 const hires=run.actions.filter(a=>'command' in a&&a.command.type==='place-creature');
 const checkpoint=JSON.parse(run.finalCheckpoint!);
 expect(checkpoint.nextCreatureId).toBe(hires.length+1);
 expect(hires.map(a=>'createdId' in a?a.createdId:undefined)).toEqual(hires.map((_,i)=>`rat-${i+1}`));
});
