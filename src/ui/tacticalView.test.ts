import { expect,it } from 'vitest';
import { createGameStateForMission,getMission } from '../simulation/missions';
import { createTacticalView } from './tacticalView';
import { createPreparationPlan } from './preparationPlan';

it('filters actual next-wave routes and links their real uncovered tile and objective',()=>{
  const state=createGameStateForMission('suspicious-floor-technology')!,mission=getMission('suspicious-floor-technology')!;
  state.wave=1;state.traps[0][3]={kind:'spike-trap',usesRemaining:1};
  const route=createPreparationPlan(state,mission).routes.find(r=>r.kind==='scout')!;
  const view=createTacticalView(state,mission,'scout');
  expect(view.navigation?.find(n=>n.id==='tactical:scout')?.selected).toBe(true);
  expect(view.sections?.filter(s=>s.title.includes('→'))).toHaveLength(1);
  expect(view.actions).toContainEqual(expect.objectContaining({id:`cellar:focus:${route.target.row}:${route.target.col}`}));
  expect(view.actions).toContainEqual(expect.objectContaining({id:`cellar:focus:${route.firstGap!.row}:${route.firstGap!.col}`}));
  expect(createTacticalView(state,mission,'off').actions?.some(a=>a.id.startsWith('cellar:focus:'))).toBe(false);
});

it('does not describe another future wave during combat or after the run ends',()=>{
  const state=createGameStateForMission('known-nuisance')!,mission=getMission('known-nuisance')!;
  for(const phase of ['wave-active','run-won','game-over'] as const){
    state.phase=phase;
    const view=createTacticalView(state,mission,'all');
    expect(view.navigation).toHaveLength(2);
    expect(view.actions?.some(a=>a.id.startsWith('cellar:focus:'))).toBe(false);
    expect(view.body.join(' ')).toContain('between waves');
  }
});

it('explains a retained role filter when that role is absent from the next party',()=>{
  const state=createGameStateForMission('known-nuisance')!,mission=getMission('known-nuisance')!;
  const view=createTacticalView(state,mission,'scout');
  expect(view.navigation?.find(n=>n.id==='tactical:scout')).toMatchObject({selected:true,label:'SCOUT · 0'});
  expect(view.body.join(' ')).toContain('No Scout is announced');
  expect(view.actions?.some(a=>a.id.startsWith('cellar:focus:'))).toBe(false);
});
