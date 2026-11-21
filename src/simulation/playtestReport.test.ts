import { describe, expect, it } from 'vitest';
import { balance } from '../content/balance';
import { createPlaytestMarkdownReport, runDefaultPlaytestRecipes, runPlaytestRecipe } from './playtestReport';
import { playtestRecipes } from './playtestRecipes';
import { playableMissionDefinitions } from './missions';

const runs = runDefaultPlaytestRecipes();
const find = (id: string) => runs.find(run => run.recipe.id === id)!;

describe('legal player balance replays', () => {
  it('completes a legal success replay for every mission without rejected commands or stuck waves', () => {
    for (const mission of playableMissionDefinitions()) {
      const successes = runs.filter(run => run.mission.id === mission.id && run.recipe.expected === 'win');
      expect(successes.length, mission.id).toBeGreaterThan(0);
      expect(successes.some(run => run.lesson?.achieved), mission.id + ' lesson mastery').toBe(true);
      for (const run of successes) {
        expect(run.finalPhase, run.recipe.id).toBe('run-won');
        expect(run.summaries.at(-1)?.wave).toBe(mission.winCondition.wavesRequired);
        expect(run.summaries.at(-1)?.heartHp).toBeGreaterThan(0);
      }
    }
    for (const run of runs) {
      expect(run.recipe.evidenceKind).toBe('player-replay');
      expect(run.commands.filter(command => !command.result.ok), run.recipe.id).toEqual([]);
      expect(run.summaries.some(summary => summary.phase === 'wave-active'), run.recipe.id).toBe(false);
      expect(run.summaries.map(summary => summary.wave)).toEqual(Array.from({ length: run.summaries.length }, (_, index) => index + 1));
    }
  });

  it('keeps failure controls meaningful and records specialist consequences', () => {
    expect(find('undefended').summaries[0]).toMatchObject({ wave: 1, phase: 'game-over', heartHp: 0 });
    expect(find('hold-20-neglected-control').summaries[0].phase).toBe('game-over');
    expect(find('door-delay-no-door-control').finalPhase).toBe('game-over');
    expect(find('known-nuisance-neglected-paperwork').finalPhase).toBe('game-over');
    expect(find('visible-wealth-undefended').summaries.flatMap(summary => summary.eventTypes)).toContain('loot-stolen');
    expect(find('suspicious-floor-ignored-rearm').summaries.flatMap(summary => summary.eventTypes)).toContain('trap-disarmed');
    expect(find('municipal-rating-paperwork-escaped').summaries.flatMap(summary => summary.eventTypes)).toEqual(expect.arrayContaining(['evidence-inspected', 'hero-escaped']));
  });

  it('exercises trap maintenance, Door opening, passive arrivals, and exact victory transitions', () => {
    const challenge = find('hold-20-staged-proof');
    expect(challenge.summaries).toHaveLength(20);
    expect(challenge.summaries.at(-1)).toMatchObject({ wave: 20, phase: 'run-won', heartHp: balance.heartHp });
    expect(challenge.commands.some(command => command.command.type === 'rearm-trap')).toBe(true);
    const events = challenge.summaries.flatMap(summary => summary.eventTypes);
    expect(events).toEqual(expect.arrayContaining(['trap-triggered', 'door-opened', 'creature-attracted', 'evidence-inspected', 'run-won']));
    expect(events.filter(type => type === 'run-won')).toHaveLength(1);
  });

  it.each([30, 60, 120])('matches complete mission and challenge outcomes at %s FPS', fps => {
    for (const recipe of playtestRecipes) {
      const replay = runPlaytestRecipe(recipe, recipe.maxWaves ?? 7, 1 / fps);
      const baseline = find(recipe.id);
      expect(replay.summaries, `${recipe.id}/${fps}`).toEqual(baseline.summaries);
      expect(replay.commands, `${recipe.id}/${fps}`).toEqual(baseline.commands);
    }
  });

  it.each([3.07, 3.3])('keeps recipe outcomes stable with %s-second preparation waits', seconds => {
    for (const recipe of playtestRecipes) {
      const replay = runPlaytestRecipe(recipe, recipe.maxWaves ?? 7, 1 / 60, seconds);
      const baseline = find(recipe.id);
      const outcomes = (run: typeof replay) => run.summaries.map(({ eventTypes: _events, ...summary }) => summary);
      expect(outcomes(replay), recipe.id).toEqual(outcomes(baseline));
      expect(replay.commands, recipe.id).toEqual(baseline.commands);
    }
  });

  it('records the simulation contract and command transcripts in the generated report', () => {
    const report = createPlaytestMarkdownReport(runs);
    expect(report).toContain('1/60');
    expect(report).toContain('650 ms');
    expect(report).toContain('player-replay');
    expect(report).toContain('Command transcript');
    expect(report).toContain('| Hold Twenty, Unfortunately | Hold 20 staged proof | 20 |');
    expect(report).not.toContain('Setup failures:');
  });
});

describe('legal delivery defense and wet travel',()=>{
 it('keeps both objectives alive with distinct defenses, measures friendly wet recovery, and loses the second objective in the unattended control',()=>{
  for(const id of ['delivery-front-posts','delivery-split-posts','delivery-wet-reinforcements'])expect(find(id).summaries.at(-1)).toMatchObject({phase:'run-won',deliveryHp:8,heartHp:20});
  expect(find('delivery-split-posts').summaries.reduce((n,s)=>n+(s.wetTravel?.intruderSteps??0),0)).toBeGreaterThan(0);
  expect(find('delivery-wet-reinforcements').summaries.reduce((n,s)=>n+(s.wetTravel?.defenderSteps??0),0)).toBeGreaterThan(0);
  expect(find('delivery-front-posts').summaries.reduce((n,s)=>n+(s.wetTravel?.defenderSteps??0),0)).toBe(0);
  expect(find('delivery-neglected-control').summaries.at(-1)).toMatchObject({phase:'game-over',heartHp:20,deliveryHp:0});
 });
});
