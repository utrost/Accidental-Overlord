import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../simulation/state';
import { getMission } from '../simulation/missions';
import { createCellarHudView } from './cellarHudView';
import { createSurvivalRun, survivalMission } from '../simulation/survivalRun';

describe('cellar HUD', () => {
  it('keeps named resources, real mission progress, capacity and audio visible', () => {
    const state = createInitialGameState();
    Object.assign(state.resources, { loot: 7, materials: 0, rumor: 81 });
    state.rooms[0][1] = 'lair';
    state.rooms[0][2] = 'lair';
    state.heartHp = 3;
    state.wave = 12;
    const view = createCellarHudView(state, getMission('hold-20'), 'trap', false);
    expect(view.progress).toBe('Planning · 12/20');
    expect(view.resources.map(({ label, value }) => [label, value])).toEqual([['Loot', '7'], ['Materials', '0'], ['Rumor', '81'], ['Box HP', '3']]);
    expect(view.detail).toBe('TRAP · Defenders 0/5 · Audio OFF');
    expect(view.mission).toBe('Hold Twenty, Unfortunately'); // Counts/objectives now live in the accessible portrait strip.
    expect(view.goal).toContain('Hold all 20 challenge waves');
  });

  it('reflects actual combat and terminal states without changing the run', () => {
    const state = createInitialGameState();
    for (const [phase, word] of [['wave-active', 'Defending'], ['run-won', 'Held!'], ['game-over', 'Overrun']] as const) {
      state.phase = phase;
      const before = structuredClone(state);
      expect(createCellarHudView(state, null, 'inspect', true).progress).toContain(word);
      expect(state).toEqual(before);
    }
  });
  it('makes the selected next-battle speed visible without describing accelerated preparation',()=>{
    const state=createInitialGameState();
    const view=createCellarHudView(state,null,'inspect',false,{paused:false,battleSpeed:2});
    expect(view.progress).toBe('Planning · 0/7');
    expect(view.detail).toContain('BATTLE 2×');
  });
  it.each([['scrap-shortage',12],['small-crew',15],['split-cellar',18]] as const)('shows the actual %s contract goal everywhere', (contract, raids) => {
    const s=createSurvivalRun('turnips',contract), view=createCellarHudView(s,survivalMission,'inspect',true);
    expect(view.progress).toBe(`Planning · 0/${raids}`); expect(view.goal).toContain(`Hold ${raids} raids`);
    if(contract!=='scrap-shortage')expect(view.title).not.toBe('Rumor Economy');
  });
});
