import { describe, expect, it } from 'vitest';
import { balance } from '../content/balance';
import { createPlaytestMarkdownReport, runDefaultPlaytestRecipes } from './playtestReport';

describe('playtest balance report', () => {
  it('runs named recipes and records deterministic wave summaries', () => {
    const runs = runDefaultPlaytestRecipes();

    expect(runs.map(run => run.recipe.id)).toEqual([
      'undefended',
      'first-wave-recipe',
      'staged-defense',
      'trap-heavy',
      'treasury-heavy',
      'visible-wealth-undefended',
      'visible-wealth-guarded',
    ]);
    expect(runs[0].summaries[0]).toMatchObject({ wave: 1, phase: 'game-over', spawned: 1 });
    expect(runs[1].summaries[0]).toMatchObject({ wave: 1, phase: 'wave-complete', heartHp: balance.heartHp });
    expect(runs[2].afterWaveResults[1].map(result => result.ok)).toEqual([true, true, true, true, true, true, true, true, true]);
    expect(runs[2].afterWaveResults[4].some(result => !result.ok)).toBe(true);
    expect(runs[2].summaries.at(-1)).toMatchObject({ wave: 7, phase: 'run-won', heartHp: balance.heartHp });
    expect(runs.find(run => run.recipe.id === 'trap-heavy')?.afterWaveResults[1].every(result => result.ok)).toBe(true);
    expect(runs.find(run => run.recipe.id === 'treasury-heavy')?.summaries[2]?.heroKinds).toContain('thief');
    expect(runs.find(run => run.recipe.id === 'visible-wealth-undefended')?.summaries[0]).toMatchObject({ wave: 2, heroKinds: ['thief'], escaped: 1 });
    expect(runs.find(run => run.recipe.id === 'visible-wealth-guarded')?.summaries.at(-1)).toMatchObject({ wave: 4, phase: 'run-won', heartHp: balance.heartHp });
  });

  it('formats a Markdown table that can be checked into playtest notes', () => {
    const report = createPlaytestMarkdownReport(runDefaultPlaytestRecipes());

    expect(report).toContain('# Playtest Balance Report');
    expect(report).toContain('| Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |');
    expect(report).toContain('| Undefended baseline | 1 | F1 | game-over |');
    expect(report).toContain(`| First-wave recipe only | 1 | F1 | wave-complete | ${balance.heartHp} |`);
    expect(report).toContain('heart-damaged×');
    expect(report).toContain('Staged defense');
    expect(report).toContain('| Staged defense | 7 | I1 | run-won |');
    expect(report).toContain('Post-wave guidance now follows the seven-lesson prologue order');
    expect(report).toContain('Inspector citations appear as `evidence-inspected×n`; escaping Inspectors remain separate `hero-escaped×n` aftermath events.');
    expect(report).toContain('Trap-heavy baseline');
    expect(report).toContain('Treasury-heavy baseline');
    expect(report).toContain('Mission 2 undefended Treasury');
    expect(report).toContain('Mission 2 guarded Treasury');
    expect(report).toContain('| Mission 2 guarded Treasury | 4 | F1 T2 | run-won |');
    expect(report).toContain('Mission 2 proves visible wealth can become bait: the undefended Treasury recipe should show a thief escape, while the guarded Treasury recipe should survive the four-wave incident.');
  });
});
