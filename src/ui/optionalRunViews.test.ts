import { expect, it } from 'vitest';
import { createSurvivalRun, survivalMission } from '../simulation/survivalRun';
import { continueSurvival } from '../simulation/extendedSurvival';
import { createSurvivalSetupView, survivalPlanningLines } from './survivalView';
import { createTitleOverlayView } from './titleView';
import { createObjectivesView } from './objectivesView';
import { supportBudgetLabel } from './supportBudgetView';
import { createWaveConfirmationPrompt } from './waveConfirmationView';
import { createDefenseGuidanceView } from './defenseGuidanceView';
import { createSurvivalRoleLesson } from './survivalRoleLesson';
import { applyGameCommand } from '../simulation/commands';

it('exposes contract selection and each fixed constraint before starting', () => {
  const v = createSurvivalSetupView('test-seed', 'small-crew');
  expect(v.selects?.[0]).toMatchObject({ value: 'small-crew' });
  expect(v.selects?.[0].options).toHaveLength(4);
  expect(v.selects?.[0].options.map(o=>o.description).join(' ')).toContain('At most 6 defenders');
  expect(v.selects?.[0].options.map(o=>o.description).join(' ')).toContain('eastern store');
});
it('offers a separate opt-in continuation and previews its levy and waiver', () => {
  const s = createSurvivalRun('turnips'); s.wave = 12; s.phase = 'run-won';
  const v = createTitleOverlayView({ phase: s.phase, started: true, compact: true, mission: survivalMission, state: s });
  expect(v.actions).toContainEqual(expect.objectContaining({ id: 'survival:continue-restless' }));
  continueSurvival(s, true);
  expect(survivalPlanningLines(s).join(' ')).toContain('Current levy');
  expect(createObjectivesView(s, survivalMission, true).actions).toContainEqual(expect.objectContaining({ id: 'survival:exemption' }));
});
it('never offers continuation or retirement for a finished short contract', () => {
  const s = createSurvivalRun('turnips', 'small-crew'); s.wave = s.stats.wavesSurvived = 15; s.phase = 'run-won';
  const v = createTitleOverlayView({ phase: s.phase, started: true, compact: false, mission: survivalMission, state: s });
  expect(v.actions?.some(a => a.id === 'survival:continue' || a.id === 'survival:continue-restless' || a.id === 'survival:retire')).toBe(false);
  expect(v.body.join(' ')).toContain('15 raids');
});
it('labels the next support refill instead of showing a stale amount above its new budget', () => {
  const s = createSurvivalRun('turnips'); s.wave = 12; s.phase = 'run-won'; continueSurvival(s, true); s.survival!.ordinance!.id = 'cold-cellar';
  const fungus = { id: 'f', kind: 'fungus' as const, row: 0, col: 2, hp: 6, cooldown: 0, supportRemaining: 6 };
  expect(supportBudgetLabel(s, fungus)).toBe('Next raid: 3 healing HP');
  expect(supportBudgetLabel(s, fungus, true)).toBe('NEXT 3 MEND');
  s.phase = 'wave-active'; s.wave = 13; fungus.supportRemaining = 2;
  expect(supportBudgetLabel(s, fungus)).toBe('2/3 healing left this raid');
});
it('keeps the confirmation action and exact charge/condition in two compact logical lines', () => {
  const s=createSurvivalRun('turnips');s.wave=12;s.phase='run-won';continueSurvival(s,true);s.survival!.ordinance!.id='drilled-party';
  const before=structuredClone(s), prompt=createWaveConfirmationPrompt({compact:true,state:s});
  expect(prompt.split('\n')).toHaveLength(2);expect(prompt).toContain('Tap WAVE again to confirm');expect(prompt).toContain('enemy HP +3');expect(prompt).toContain('charge');
  expect(s).toEqual(before);
});
it('teaches the selected contract rather than prologue unlock lessons', () => {
  for (const contract of ['standard','scrap-shortage','small-crew','split-cellar'] as const) {
    const s=createSurvivalRun('turnips',contract);s.wave=1;s.phase='wave-complete';
    const hint=createDefenseGuidanceView(s,survivalMission);
    expect(hint).not.toMatch(/Lesson|unlock/);expect(hint).toContain('actual next approach');
    if(contract==='small-crew')expect(hint).toContain('Every bed matters');
  }
});
it('uses actual next-raid support budgets in introductions and successful placement feedback', () => {
  const s=createSurvivalRun('turnips');s.survival!.upgrades=['spore-network'];s.rooms[0][3]='lair';
  expect(applyGameCommand(s,{type:'place-creature',creature:'fungus',row:0,col:3}).message).toContain('up to 8 healing HP');
  s.wave=12;s.phase='run-won';continueSurvival(s,true);s.survival!.ordinance!.id='cold-cellar';
  expect(createSurvivalRoleLesson('goose',s).body.join(' ')).toContain('Next raid: 2 honks');
  expect(applyGameCommand(s,{type:'place-creature',creature:'goose',row:0,col:5}).message).toContain('Next raid: 2 honks');
});
