import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../simulation/state';
import { holdTwentyUnfortunatelyMission, visibleWealthWasAMistakeMission } from '../simulation/missions';
import { createRunEndingView } from './runEndingView';

describe('run ending view model', () => {
  it('summarizes a survived seven-lesson prologue with farmer-overlord tone and concrete stats', () => {
    const state = createInitialGameState();
    state.phase = 'run-won';
    state.wave = 7;
    state.stats.wavesSurvived = 7;
    state.stats.heroesDefeated = 14;
    state.stats.ratsLost = 3;
    state.resources.rumor = 22;
    state.heartHp = 9;

    expect(createRunEndingView(state)).toEqual({
      title: 'Run survived: seven lessons held',
      summary: 'The Turnip Box survived wave 7 with 9 HP. 14 heroes defeated, 3 defenders lost, Rumor 22.',
      prompt: 'Jan calls this normal cellar maintenance. Everyone else is updating the maps. Press C or RESET to start over.',
    });
  });

  it('summarizes Turnip Box loss separately from a survived run', () => {
    const state = createInitialGameState();
    state.phase = 'game-over';
    state.wave = 3;
    state.stats.wavesSurvived = 2;
    state.heartHp = 0;

    expect(createRunEndingView(state)).toEqual({
      title: 'Run lost: Turnip Box smashed',
      summary: 'Jan\'s cellar held for 2 waves before the heroes reached the turnips.',
      prompt: 'The heroes are confused but victorious. Jan is mostly annoyed about the smashed vegetables. Press C or RESET to try a better floor plan.',
    });
  });

  it('reports concrete selected-mission results', () => {
    const state = createInitialGameState(); state.phase = 'run-won'; state.stats.wavesSurvived = 4;
    const view = createRunEndingView(state, visibleWealthWasAMistakeMission);
    expect(view.title).toContain(visibleWealthWasAMistakeMission.title);
    expect(view.summary).toContain('4/4 waves held');
    expect(view.summary).toContain('Box 20 HP');
    expect(view.prompt).toContain('Treasury');
    expect(createRunEndingView(state, holdTwentyUnfortunatelyMission).summary).toContain('/20');
  });
});
