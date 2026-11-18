import { expect, it } from 'vitest';
import { createInitialGameState } from './state';
import { updateSimulation } from './updateSimulation';

it('attributes damage to the actual attacker so crowded animation does not guess', () => {
  const state=createInitialGameState();
  state.heroes=[{id:'h',kind:'fighter',row:0,col:3,hp:10,progress:0,objective:{row:10,col:10}}];
  state.creatures=[{id:'r',kind:'rat',row:0,col:4,hp:8,cooldown:0}];
  const events=updateSimulation(state,1);
  expect(events).toContainEqual(expect.objectContaining({type:'hero-damaged',heroId:'h',attackerId:'r'}));
  expect(events).toContainEqual(expect.objectContaining({type:'creature-damaged',creatureId:'r',attackerId:'h'}));
});
