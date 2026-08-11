import { describe, expect, it } from 'vitest';
import { createPlaytestMarkdownReport, runDefaultPlaytestRecipes } from './playtestReport';

describe('playtest balance report', () => {
  it('runs named recipes and records deterministic wave summaries', () => {
    const runs = runDefaultPlaytestRecipes();

    expect(runs.map(run => run.recipe.id)).toEqual(['undefended', 'first-wave-recipe', 'staged-defense']);
    expect(runs[0].summaries[0]).toMatchObject({ wave: 1, phase: 'game-over', spawned: 3 });
    expect(runs[1].summaries[0]).toMatchObject({ wave: 1, phase: 'wave-complete', heartHp: 20 });
    expect(runs[2].afterWaveResults[1].map(result => result.ok)).toEqual([true, true, true, true, true, true, true]);
  });

  it('formats a Markdown table that can be checked into playtest notes', () => {
    const report = createPlaytestMarkdownReport(runDefaultPlaytestRecipes());

    expect(report).toContain('# Playtest Balance Report');
    expect(report).toContain('| Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |');
    expect(report).toContain('| Undefended baseline | 1 | F3 | game-over |');
    expect(report).toContain('| First-wave recipe only | 1 | F3 | wave-complete | 20 |');
    expect(report).toContain('heart-damaged×');
    expect(report).toContain('Staged defense');
  });
});
