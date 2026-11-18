import { describe, expect, it } from 'vitest';
import { createGameStateForMission, getMission } from '../simulation/missions';
import { createPreparationPlan } from './preparationPlan';

describe('actionable preparation board', () => {
  it('uses real next-wave roles and reachable specialist objectives', () => {
    const state = createGameStateForMission('suspicious-floor-technology')!;
    state.wave = 1; state.traps[0][3] = { kind: 'spike-trap', usesRemaining: 1 };
    const plan = createPreparationPlan(state, getMission('suspicious-floor-technology')!);
    const scout = plan.routes.find(route => route.kind === 'scout')!;
    expect(scout.target).toEqual({ row: 0, col: 3 });
    expect(scout.path.at(-1)).toEqual(scout.target);
    expect(scout.covered).toBe(0); // A Scout disarms the trap; it is not coverage against that role.
  });
  it('shows affordable maintenance and changes coverage after a legal defender placement', async () => {
    const { applyGameCommand } = await import('../simulation/commands');
    const state = createGameStateForMission('known-nuisance')!, mission = getMission('known-nuisance')!;
    state.traps[0][2] = { kind: 'spike-trap', usesRemaining: 0 }; state.resources.materials = 0;
    const before = createPreparationPlan(state, mission);
    expect(before.maintenanceCost).toBe(1); expect(before.maintenanceShortfall).toBe(1);
    expect(applyGameCommand(state, { type: 'place-creature', creature: 'rat', row: 0, col: 4 }).ok).toBe(true);
    expect(createPreparationPlan(state, mission).routes[0].covered).toBeGreaterThan(before.routes[0].covered);
    expect(before.lines.join(' ')).toContain('1 Materials short');
  });
});
