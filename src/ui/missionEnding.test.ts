import { describe, expect, it } from 'vitest';
import { createGameStateForMission, playableMissionDefinitions } from '../simulation/missions';
import { createRunEndingView } from './runEndingView';
import { createTitleOverlayView } from './titleView';

describe('every selected mission ending', () => {
  for (const mission of playableMissionDefinitions()) for (const phase of ['run-won', 'game-over'] as const) {
    it(`${mission.id}: ${phase} includes actual incident, target, and results`, () => {
      const state = createGameStateForMission(mission.id)!;
      state.phase = phase;
      state.wave = phase === 'run-won' ? mission.winCondition.wavesRequired : 2;
      state.stats.wavesSurvived = phase === 'run-won' ? state.wave : 1;
      const ending = createRunEndingView(state, mission);
      expect(ending.title).toContain(mission.title);
      expect(ending.summary).toContain(`/${mission.winCondition.wavesRequired}`);
      const card = createTitleOverlayView({ phase, mission, state, started: true, compact: true });
      expect(card.title).toContain(mission.title);
      expect(card.body.join(' ')).toContain(ending.summary);
      expect(card.action).toBe('reset');
    });
  }
});
