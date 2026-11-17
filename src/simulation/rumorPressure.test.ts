import { describe, expect, it } from 'vitest';
import { createRumorPressure } from './rumorPressure';
import { createGameStateForMission, getMission } from './missions';
import { createNextWavePlan } from './wavePlanning';
import { createWavePreviewView } from '../ui/wavePreviewView';

const finale = getMission('known-nuisance')!;
const challenge = getMission('hold-20')!;

describe('explicit bounded Rumor consequences', () => {
  it.each([
    [39, 1, null], [40, 1, 'fighter'], [79, 1, 'fighter'], [80, 1, 'inspector'],
    [80, 0, 'fighter'], [10000, 1, 'inspector'], [10000, 0, 'fighter'],
  ] as const)('resolves Rumor %s with %s reachable evidence as %s', (rumor, evidence, addedRole) => {
    expect(createRumorPressure(finale, 3, rumor, evidence).addedRole).toBe(addedRole);
    expect(createRumorPressure(challenge, 6, rumor, evidence).addedRole).toBe(addedRole);
  });

  it.each([[finale, 2], [challenge, 5]] as const)('preserves the last teaching party in $0.id', (mission, wave) => {
    expect(createRumorPressure(mission, wave, 10000, 10)).toMatchObject({ active: false, addedRole: null });
  });

  it('includes connected Treasury pressure before showing the threshold visitor', () => {
    const state = createGameStateForMission(finale.id)!;
    state.wave = 2; state.resources.rumor = 37;
    state.rooms[0][3] = state.rooms[0][4] = 'treasury'; // two tiles plus connected-vault bonus = 3
    const plan = createNextWavePlan(state, finale);
    expect(plan.pressure?.addedRole).toBe('fighter');
    expect(plan.pressure?.summary).toContain('Rumor 40');
    expect(createWavePreviewView(state, finale).compactSummary).toContain('Rumor +1');
    expect(state.resources.rumor).toBe(37); // preview does not collect pressure
  });

  it('does not attract the extra Inspector to evidence behind a closed Door', () => {
    const state = createGameStateForMission(finale.id)!;
    state.wave = 4; state.resources.rumor = 80;
    state.tiles[1][3].kind = state.tiles[2][3].kind = 'dug';
    state.doors[1][3] = { state: 'closed' };
    state.rooms[2][3] = 'treasury';
    expect(createNextWavePlan(state, finale).pressure?.addedRole).toBe('fighter');
    state.doors[1][3]!.state = 'open';
    expect(createNextWavePlan(state, finale).pressure?.addedRole).toBe('inspector');
  });
});
