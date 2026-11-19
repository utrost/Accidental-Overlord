import { describe, expect, it } from 'vitest';
import { applyUnlockedGameCommand } from './commands';
import { createGameStateForMission, getMission, resolveRunUnlockedActions } from './missions';
import { quoteTrapMaintenance, rearmAllTraps } from './maintenance';
import { createSurvivalRun } from './survivalRun';

function fixture() {
  const state = createGameStateForMission('known-nuisance')!;
  const unlocked = resolveRunUnlockedActions(getMission('known-nuisance')!, state);
  for (const col of [1, 2, 3]) {
    expect(applyUnlockedGameCommand(state, { type: 'place-trap', trap: 'spike-trap', row: 0, col }, unlocked).ok).toBe(true);
    if (col !== 3) state.traps[0][col]!.usesRemaining = 0;
  }
  return { state, unlocked };
}

describe('deliberate batch maintenance', () => {
  it('matches the cost, uses and lesson credit of the same individual commands', () => {
    const { state, unlocked } = fixture();
    const individual = structuredClone(state), identity = state;
    const quote = quoteTrapMaintenance(state);
    expect(quote.tiles).toEqual([{ row: 0, col: 1 }, { row: 0, col: 2 }]);
    for (const tile of quote.tiles) expect(applyUnlockedGameCommand(individual, { type: 'rearm-trap', ...tile }, unlocked).ok).toBe(true);
    expect(rearmAllTraps(state, quote.key, unlocked).ok).toBe(true);
    expect(state).toBe(identity);
    expect(state).toEqual(individual);
  });
  it('rejects a changed quote without a partial charge', () => {
    const { state, unlocked } = fixture(), quote = quoteTrapMaintenance(state);
    state.traps[0][1]!.usesRemaining = 1;
    const before = structuredClone(state);
    expect(rearmAllTraps(state, quote.key, unlocked).ok).toBe(false);
    expect(state).toEqual(before);
  });
  it('charges nothing when the whole job cannot be afforded', () => {
    const { state, unlocked } = fixture();state.resources.materials=1;
    const before = structuredClone(state);
    expect(rearmAllTraps(state, quoteTrapMaintenance(state).key, unlocked).ok).toBe(false);
    expect(state).toEqual(before);
  });
  it.each(['wave-active', 'game-over', 'run-won'] as const)('cannot batch rearm during %s', phase => {
    const { state, unlocked } = fixture();state.phase=phase;
    const before = structuredClone(state);
    expect(rearmAllTraps(state, quoteTrapMaintenance(state).key, unlocked).ok).toBe(false);
    expect(state).toEqual(before);
  });
  it('enforces current mission locks and rejects repeated confirmation', () => {
    const { state, unlocked } = fixture(), quote=quoteTrapMaintenance(state);
    expect(rearmAllTraps(state, quote.key, []).ok).toBe(false);
    expect(rearmAllTraps(state, quote.key, unlocked).ok).toBe(true);
    const before=structuredClone(state);
    expect(rearmAllTraps(state, quote.key, unlocked).ok).toBe(false);
    expect(state).toEqual(before);
  });
  it('requotes upgraded rearm costs and rejects a late constituent failure atomically',()=>{
    const state=createSurvivalRun('turnips');
    const unlocked=getMission('known-nuisance')!.initialUnlockedActions;
    state.traps[0][1]={kind:'spike-trap',usesRemaining:0};state.traps[0][2]={kind:'spike-trap',usesRemaining:0};
    const old=quoteTrapMaintenance(state);expect(old.materials).toBe(2);
    state.survival!.upgrades.push('salvaged-springs');
    expect(rearmAllTraps(state,old.key,unlocked).ok).toBe(false);
    expect(quoteTrapMaintenance(state).materials).toBe(4);
    // A malformed extra grid row exercises a late bounds failure. It is an
    // isolated corruption fixture, not legal construction or balance evidence.
    state.traps.push(state.traps[0].map((_,col)=>col===1?{kind:'spike-trap',usesRemaining:0}:null));
    const before=structuredClone(state);
    expect(rearmAllTraps(state,quoteTrapMaintenance(state).key,unlocked).ok).toBe(false);
    expect(state).toEqual(before);
    state.traps.pop();state.resources.materials=4;
    expect(rearmAllTraps(state,quoteTrapMaintenance(state).key,unlocked).ok).toBe(true);
    expect(state.resources.materials).toBe(0);
  });
});
