import { expect, it } from 'vitest';
import { creatureDefinitions } from '../content/creatures';
import { storybookAssets } from '../phaser/storybookAssets';
import { effectiveCreature, effectiveFungusBudget, effectiveGooseBudget } from '../simulation/effectiveRules';
import { continueSurvival } from '../simulation/extendedSurvival';
import { createGameStateForMission, getMission, playableMissionDefinitions } from '../simulation/missions';
import { createSurvivalRun, survivalMission } from '../simulation/survivalRun';
import { createRoleGuideView } from './roleGuideView';

it('explains specialist counterplay and distinguishes the guide from the announced party', () => {
  const state = createSurvivalRun('turnips'), before = structuredClone(state);
  const view = createRoleGuideView(state, survivalMission, 'intruders');
  expect(view.body.join(' ')).toContain('not a party forecast');
  expect(view.sections!.filter(s => s.portrait)).toHaveLength(5);
  expect(view.sections!.find(s => s.title === 'Scout')!.lines.join(' ')).toContain('living defender');
  expect(view.sections!.find(s => s.title === 'Priest')!.lines.join(' ')).toContain('adjacent living defender interrupts');
  expect(view.sections!.find(s => s.title === 'Inspector')!.lines.join(' ')).toContain('Box is the fallback');
  expect(state).toEqual(before);
});

it('uses effective recruit costs, maximum health and support budgets without advertising a Goblin purchase', () => {
  const state = createSurvivalRun('turnips');
  state.survival!.upgrades = ['stout-defenders', 'spore-network'];
  const view = createRoleGuideView(state, survivalMission, 'defenders');
  for (const kind of ['rat', 'goblin', 'fungus', 'goose'] as const) {
    const section = view.sections!.find(s => s.title === creatureDefinitions[kind].label)!;
    expect(section.portrait!.path).toBe(storybookAssets[kind].path);
    expect(section.lines.join(' ')).toContain(`${effectiveCreature(state, kind).hp} HP`);
    if (kind !== 'goblin') expect(section.lines.join(' ')).toContain(`${effectiveCreature(state, kind).cost.loot} Loot`);
  }
  const fungus = view.sections!.find(s => s.title === 'Fungus Tender')!.lines.join(' ');
  expect(fungus).toContain(`${effectiveFungusBudget(state)} healing HP`);
  expect(fungus).toContain('3 through connected Lairs');
  const goblin = view.sections!.find(s => s.title === 'Goblin Stabber')!.lines.join(' ');
  expect(goblin).toContain('passive attraction only');
  expect(goblin).not.toContain('Recruitment unlocked');
});

it('honors active cold-cellar budgets and waived terms without changing the run', () => {
  const state = createSurvivalRun('turnips'); state.wave = 12; state.phase = 'run-won';
  continueSurvival(state, true); state.survival!.ordinance!.id = 'cold-cellar';
  const before = structuredClone(state);
  const view = createRoleGuideView(state, survivalMission, 'defenders');
  expect(view.sections!.find(s => s.title === 'Fungus Tender')!.lines.join(' ')).toContain(`${effectiveFungusBudget(state)} healing HP`);
  expect(view.sections!.find(s => s.title === 'Angry Goose')!.lines.join(' ')).toContain(`${effectiveGooseBudget(state)} honks`);
  expect(state).toEqual(before);
  state.survival!.ordinance!.waived = true;
  expect(createRoleGuideView(state, survivalMission, 'defenders').sections!.find(s => s.title === 'Angry Goose')!.lines.join(' ')).toContain('4 honks');
});

it('labels support as mode-locked and never suggests locked habitat recruitment in any campaign mission', () => {
  for (const mission of playableMissionDefinitions().filter(m => m.id !== survivalMission.id)) {
    const state = createGameStateForMission(mission.id)!;
    const view = createRoleGuideView(state, mission, 'defenders');
    for (const title of ['Fungus Tender', 'Angry Goose']) expect(view.sections!.find(s => s.title === title)!.lines[0]).toContain('only in Rumor Economy');
    expect(createRoleGuideView(state, mission, 'intruders').sections!.find(s => s.title === 'Priest')!.lines[0]).toContain('do not appear in this mission');
  }
  const mission = getMission('suspicious-floor-technology')!, state = createGameStateForMission(mission.id)!;
  const goblin = createRoleGuideView(state, mission, 'defenders').sections!.find(s => s.title === 'Goblin Stabber')!;
  expect(goblin.lines.join(' ')).toContain('tools are locked');
  expect(goblin.lines.join(' ')).not.toContain('arrival is not guaranteed');
});

it('updates progressive teaching unlocks and safely fails closed for missing mission metadata', () => {
  const mission = getMission('root-cellar-allegedly')!, state = createGameStateForMission(mission.id)!;
  expect(createRoleGuideView(state, mission, 'defenders').sections!.find(s => s.title === 'Goblin Stabber')!.lines.join(' ')).toContain('tools are locked');
  state.stats.wavesSurvived = 7;
  expect(createRoleGuideView(state, mission, 'defenders').sections!.find(s => s.title === 'Goblin Stabber')!.lines.join(' ')).toContain('open bed and shared capacity');
  expect(createRoleGuideView(state, null, 'defenders').sections!.find(s => s.title === 'Rat')!.lines[0]).toContain('Recruitment locked');
});

it('keeps paused and terminal returns explicit without exposing recruit or placement actions', () => {
  const state = createSurvivalRun('turnips'); state.phase = 'wave-active';
  const active = createRoleGuideView(state, survivalMission, 'intruders');
  expect(active.buttonLabel).toContain('KEEP PAUSED');
  expect(active.body.join(' ')).toContain('Back and the live roster keep it paused');
  expect(active.navigation).toContainEqual({ id: 'roster:open', label: 'LIVE UNITS' });
  expect(active.actions!.every(a => a.id.startsWith('battle:'))).toBe(true);
  state.phase = 'game-over';
  expect(createRoleGuideView(state, survivalMission, 'defenders').actions).toEqual([{ id: 'battle:results', label: 'BACK TO RESULTS' }]);
});
