import { describe, expect, it } from 'vitest';
import { createGameStateForMission, getMission } from '../simulation/missions';
import { createObjectivesView } from './objectivesView';

describe('objectives and maintenance card', () => {
  it('keeps focused mission guidance, completion, and optional mastery accessible without locked tools', () => {
    const mission = getMission('suspicious-floor-technology')!;
    const state = createGameStateForMission(mission.id)!;
    state.phase = 'wave-complete'; state.wave = state.stats.wavesSurvived = 2;
    const view = createObjectivesView(state, mission, false);
    expect(view.body.join(' ')).toContain('optional');
    expect(view.body.join(' ').toLowerCase()).toContain('rearm');
    expect(view.body.join(' ')).not.toContain('Attraction:');
    expect(view.body.join(' ')).not.toContain('press T');
    expect(view.buttonLabel).toBe('RETURN TO THE CELLAR');
  });
  it('does not present preparation advice as an active combat action', () => {
    const mission = getMission('hold-20')!, state = createGameStateForMission(mission.id)!;
    state.phase = 'wave-active'; state.wave = 6;
    const body = createObjectivesView(state, mission, true).body.join(' ');
    expect(body).toContain('hold 20 waves');
    expect(body).not.toContain('Next wave:');
    expect(body).not.toContain('Attraction:');
  });
});
