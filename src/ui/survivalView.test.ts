import { describe, expect, it } from 'vitest';
import { createSurvivalRun } from '../simulation/survivalRun';
import { prepareSurvivalChoice } from '../simulation/survivalUpgrades';
import { createSurvivalChoiceView, createSurvivalSetupView, survivalPlanningLines, survivalUpgradePreview } from './survivalView';

describe('survival planning and offers', () => {
  it('names seed, version, costs and both sides of offered tradeoffs without mutating the run', () => {
    const state = createSurvivalRun('turnips');
    state.wave = 3;
    state.phase = 'wave-complete';
    prepareSurvivalChoice(state);
    const before = structuredClone(state),
      view = createSurvivalChoiceView(state)!;
    expect(view.actions).toHaveLength(3);
    expect(view.actions.every((a) => a.description.length > 30)).toBe(true);
    expect(survivalPlanningLines(state).join(' ')).toContain('turnips');
    expect(survivalPlanningLines(state).join(' ')).toContain('rumor-economy-v4');
    expect(state).toEqual(before);
  });
  it('shows effective healer hiring and durability after both modifiers', () => {
    const s = createSurvivalRun('healer-ui');
    s.survival!.upgrades = ['dry-bedding', 'stout-defenders'];
    expect(survivalPlanningLines(s).join(' ')).toContain('Fungus Tender: 5 Loot / 9 maximum HP');
  });
  it('makes seed entry explicit and never offers a final upgrade', () => {
    expect(createSurvivalSetupView('abc').primaryAction).toBe('survival:start');
    expect(createSurvivalSetupView('abc').inputs?.[0]).toMatchObject({
      id: 'survival-seed',
      value: 'abc',
      maxLength: 32,
    });
    const state = createSurvivalRun('abc');
    state.wave = 12;
    state.phase = 'run-won';
    expect(createSurvivalChoiceView(state)).toBeNull();
  });
  it('previews combined next-raid rules without applying the upgrade or healing actors', () => {
    const s = createSurvivalRun('preview'); s.survival!.upgrades = ['sharp-scrap'];
    const before = structuredClone(s), preview = survivalUpgradePreview(s, 'reclamation-club');
    expect(preview).toContain('trap 3 damage'); expect(preview).toContain('rearm 1 Materials');
    expect(s).toEqual(before);
  });
});
