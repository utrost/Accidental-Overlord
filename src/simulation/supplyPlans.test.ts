import { describe, expect, it } from 'vitest';
import { createGameStateForMission, getMission } from './missions';
import { applySupplyPlan, supplyPlansForMission } from './supplyPlans';
import { createNextWavePlan } from './wavePlanning';

describe('one-run supply choices', () => {
  it('trades actual finite resources once, without changing the ordinary starting budget', () => {
    const state = createGameStateForMission('known-nuisance')!;
    expect(state.resources).toEqual({ loot: 24, materials: 12, rumor: 14 });
    expect(applySupplyPlan(state, 'known-nuisance', 'supply-cart').ok).toBe(true);
    expect(state.resources).toEqual({ loot: 23, materials: 16, rumor: 22 });
    const snapshot = structuredClone(state);
    expect(applySupplyPlan(state, 'known-nuisance', 'quiet-cellar').ok).toBe(false);
    expect(state).toEqual(snapshot);
  });
  it('rejects forged plans, unsupported missions, insufficient payment and late choices atomically', () => {
    for (const [mission, plan, setup] of [
      ['root-cellar-allegedly', 'supply-cart', () => {}],
      ['municipal-dungeon-rating', 'supply-cart', () => {}],
      ['known-nuisance', 'supply-cart', (s: ReturnType<typeof createGameStateForMission>) => { s!.resources.loot = 0; }],
      ['known-nuisance', 'quiet-cellar', (s: ReturnType<typeof createGameStateForMission>) => { s!.wave = 1; }],
    ] as const) {
      const state = createGameStateForMission(mission)!; setup(state);
      const before = structuredClone(state);
      expect(applySupplyPlan(state, mission, plan).ok).toBe(false);
      expect(state).toEqual(before);
    }
  });
  it('offers two competing preparations for each later mission and keeps existing stores valid', () => {
    for (const id of ['municipal-dungeon-rating', 'door-with-aspirations', 'known-nuisance']) {
      expect(supplyPlansForMission(id)).toHaveLength(2);
      const state = createGameStateForMission(id)!;
      expect(applySupplyPlan(state, id, 'keep-stores').ok).toBe(true);
      expect(state.resources).toEqual(getMission(id)!.startingResources);
    }
    expect(supplyPlansForMission('root-cellar-allegedly')).toEqual([]);
  });
  it('the finale cart exposes its Rumor cost in the shared pressure preview', () => {
    const mission = getMission('known-nuisance')!, state = createGameStateForMission(mission.id)!;
    state.resources.rumor = 33;
    expect(applySupplyPlan(state, mission.id, 'supply-cart').ok).toBe(true);
    state.wave = 2;
    expect(createNextWavePlan(state, mission).heroKinds.length).toBeGreaterThan(createNextWavePlan({ ...state, resources: { ...state.resources, rumor: 33 } }, mission).heroKinds.length);
  });
  it('keeps supply dilemmas meaningful at the normal dig exchange rate', () => {
    for(const plan of supplyPlansForMission('municipal-dungeon-rating'))expect(plan.delta.loot+plan.delta.materials/2).toBe(0);
    const [cart,quiet]=supplyPlansForMission('known-nuisance');
    expect(-cart.delta.loot).toBeLessThan(cart.delta.materials/2);
    expect(cart.delta.rumor).toBeGreaterThan(0);
    expect(quiet.delta.loot).toBeLessThan(-quiet.delta.materials/2);
    expect(quiet.delta.rumor).toBeLessThan(0);
  });
});
