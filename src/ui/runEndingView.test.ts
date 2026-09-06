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

  it('uses active mission success copy instead of seven-lesson prologue copy', () => {
    const state = createInitialGameState();
    state.phase = 'run-won';
    state.wave = 4;
    state.stats.wavesSurvived = 4;
    state.stats.heroesDefeated = 6;
    state.stats.ratsLost = 1;
    state.resources.rumor = 9;
    state.heartHp = 8;

    expect(createRunEndingView(state, visibleWealthWasAMistakeMission)).toEqual({
      title: 'Mission survived: Visible Wealth Was A Mistake',
      summary: 'The Turnip Box survived mission wave 4/4 with 8 HP. 6 heroes defeated, 1 defenders lost, Rumor 9.',
      prompt: 'Jan has learned that a Treasury is both budget and bait. Reset to try another cellar incident.',
    });
  });

  it('uses active mission failure copy instead of prologue failure copy', () => {
    const state = createInitialGameState();
    state.phase = 'game-over';
    state.wave = 2;
    state.stats.wavesSurvived = 1;
    state.heartHp = 0;

    expect(createRunEndingView(state, visibleWealthWasAMistakeMission)).toEqual({
      title: 'Mission lost: Visible Wealth Was A Mistake',
      summary: 'Jan\'s Treasury lesson ended after 1/4 survived waves; the Turnip Box is now a cautionary receipt.',
      prompt: 'Try again with the visible wealth guarded before the thieves treat it as public infrastructure.',
    });
  });

  it('uses explicit challenge ending copy for hold-20 runtime wins', () => {
    const state = createInitialGameState();
    state.phase = 'run-won';
    state.wave = 20;
    state.stats.wavesSurvived = 20;
    state.stats.heroesDefeated = 33;
    state.stats.ratsLost = 8;
    state.resources.rumor = 62;
    state.heartHp = 20;

    expect(createRunEndingView(state, holdTwentyUnfortunatelyMission)).toEqual({
      title: 'Challenge survived: Hold Twenty, Unfortunately',
      summary: 'The Turnip Box survived challenge wave 20/20 with 20 HP. 33 heroes defeated, 8 defenders lost, Rumor 62.',
      prompt: 'Twenty waves held. This is a proven challenge envelope, not a 100-wave chronicle. Reset to try another incident.',
    });
  });
});
