import {describe,it,expect} from 'vitest';
import {runSurvivalRecipe} from './survivalRecipes';
describe('legal optional-cellar choice policies',()=>{
 it('steers both threat directions through paid player actions while a no-choice control keeps the same early parties',()=>{
  const base=runSurvivalRecipe('turnips','supported-defenders',1/60,true,'normal',{maxRaids:24,goose:'near'});
  for(const gossip of ['treasure','safety'] as const){
   const run=runSurvivalRecipe('turnips','supported-defenders',1/60,true,'normal',{maxRaids:24,goose:'near',gossip});
   expect(run.finalPhase).toBe('run-won');expect(run.actions.some(a=>'gossip' in a)).toBe(true);expect(run.raids.slice(0,6)).toEqual(base.raids.slice(0,6));
   expect(run.finalCheckpoint).not.toBeNull();
  }
 },15000);
 it('finishes three costly projects legally while the reserve control retains its stores and can keep defending',()=>{
  const base=runSurvivalRecipe('turnips','supported-defenders',1/60,true,'normal',{maxRaids:30,goose:'near'});
  const invested=runSurvivalRecipe('turnips','supported-defenders',1/60,true,'normal',{maxRaids:30,goose:'near',farm:'invest'});
  const finished=runSurvivalRecipe('turnips','supported-defenders',1/60,true,'normal',{maxRaids:30,goose:'near',farm:'finish'});
  expect(invested.actions.filter(a=>'project' in a&&a.project==='invest')).toHaveLength(3);expect(invested.resources.materials).toBeLessThan(base.resources.materials);expect(invested.finalPhase).toBe('run-won');
  expect(finished.actions.some(a=>'project' in a&&a.project==='finish')).toBe(true);expect(finished.raids.length).toBeLessThan(30);
 },15000);
 it('matches paid choice transcripts at 30/60/120 FPS, long frames and every-third-raid restoration',()=>{
  const options={maxRaids:24,goose:'near' as const,gossip:'treasure' as const,farm:'invest' as const};
  const base=runSurvivalRecipe('turnips','supported-defenders',1/60,true,'normal',options);
  for(const frame of [1/30,1/120,5])expect(runSurvivalRecipe('turnips','supported-defenders',frame,true,'normal',options)).toEqual(base);
  const restored=runSurvivalRecipe('turnips','supported-defenders',1/60,true,'normal',{...options,restoreEvery:3});expect({...restored,recoveries:[]}).toEqual(base);
 },15000);
});
