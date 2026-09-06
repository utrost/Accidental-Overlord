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
      'suspicious-floor-success',
      'suspicious-floor-ignored-rearm',
      'municipal-rating-intercepted',
      'municipal-rating-paperwork-escaped',
      'door-delay-success',
      'door-delay-no-door-control',
      'known-nuisance-success',
      'known-nuisance-neglected-paperwork',
      'hold-20-staged-proof',
      'hold-20-neglected-control',
    ]);
    expect(runs.map(run => `${run.mission.id}:${run.recipe.id}`)).toEqual([
      'root-cellar-allegedly:undefended',
      'root-cellar-allegedly:first-wave-recipe',
      'root-cellar-allegedly:staged-defense',
      'root-cellar-allegedly:trap-heavy',
      'root-cellar-allegedly:treasury-heavy',
      'visible-wealth-was-a-mistake:visible-wealth-undefended',
      'visible-wealth-was-a-mistake:visible-wealth-guarded',
      'suspicious-floor-technology:suspicious-floor-success',
      'suspicious-floor-technology:suspicious-floor-ignored-rearm',
      'municipal-dungeon-rating:municipal-rating-intercepted',
      'municipal-dungeon-rating:municipal-rating-paperwork-escaped',
      'door-with-aspirations:door-delay-success',
      'door-with-aspirations:door-delay-no-door-control',
      'known-nuisance:known-nuisance-success',
      'known-nuisance:known-nuisance-neglected-paperwork',
      'hold-20:hold-20-staged-proof',
      'hold-20:hold-20-neglected-control',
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
    expect(runs.find(run => run.recipe.id === 'suspicious-floor-success')?.summaries.at(-1)).toMatchObject({ wave: 4, phase: 'run-won', heartHp: balance.heartHp });
    expect(runs.find(run => run.recipe.id === 'suspicious-floor-success')?.summaries.some(summary => summary.eventTypes.includes('trap-triggered'))).toBe(true);
    expect(runs.find(run => run.recipe.id === 'suspicious-floor-ignored-rearm')?.summaries.some(summary => summary.eventTypes.includes('trap-disarmed'))).toBe(true);
    expect(runs.find(run => run.recipe.id === 'municipal-rating-intercepted')?.summaries.at(-1)).toMatchObject({ wave: 4, phase: 'run-won', heartHp: balance.heartHp });
    expect(runs.find(run => run.recipe.id === 'municipal-rating-intercepted')?.summaries.some(summary => summary.eventTypes.includes('evidence-inspected'))).toBe(true);
    expect(runs.find(run => run.recipe.id === 'municipal-rating-paperwork-escaped')?.summaries.some(summary => summary.heroKinds.includes('inspector') && summary.eventTypes.includes('hero-escaped'))).toBe(true);
    expect(runs.find(run => run.recipe.id === 'door-delay-success')?.summaries.at(-1)).toMatchObject({ wave: 4, phase: 'run-won', heartHp: balance.heartHp });
    expect(runs.find(run => run.recipe.id === 'door-delay-success')?.summaries.some(summary => summary.eventTypes.includes('door-opened'))).toBe(true);
    expect(runs.find(run => run.recipe.id === 'door-delay-no-door-control')?.summaries.some(summary => summary.phase === 'game-over' || summary.eventTypes.includes('heart-damaged'))).toBe(true);
    expect(runs.find(run => run.recipe.id === 'known-nuisance-success')?.summaries.at(-1)).toMatchObject({ wave: 5, phase: 'run-won', heartHp: balance.heartHp });
    expect(runs.find(run => run.recipe.id === 'known-nuisance-success')?.summaries.flatMap(summary => summary.eventTypes)).toEqual(expect.arrayContaining(['trap-triggered', 'door-opened', 'evidence-inspected', 'run-won']));
    expect(runs.find(run => run.recipe.id === 'known-nuisance-neglected-paperwork')?.summaries.some(summary => summary.phase === 'game-over' || summary.eventTypes.includes('hero-escaped'))).toBe(true);
    const holdTwentyStaged = runs.find(run => run.recipe.id === 'hold-20-staged-proof');
    const holdTwentyControl = runs.find(run => run.recipe.id === 'hold-20-neglected-control');
    expect(holdTwentyStaged?.skippedReason).toBeUndefined();
    expect(holdTwentyStaged?.summaries.length).toBeGreaterThan(0);
    expect(holdTwentyStaged?.summaries[0]).toMatchObject({ wave: 1, phase: 'wave-complete', heartHp: balance.heartHp });
    expect(holdTwentyStaged?.afterWaveResults).toBeDefined();
    expect(Object.values(holdTwentyStaged?.afterWaveResults ?? {}).flat().every(result => result.ok)).toBe(true);
    expect(holdTwentyStaged?.summaries.at(-2)).toMatchObject({ wave: 15, phase: 'wave-complete', heartHp: balance.heartHp });
    expect(holdTwentyStaged?.summaries.at(-1)).toMatchObject({ wave: 16, phase: 'game-over', heartHp: 0 });
    expect(holdTwentyControl?.skippedReason).toBeUndefined();
    expect(holdTwentyControl?.summaries[0]).toMatchObject({ wave: 1, phase: 'game-over' });
  });

  it('formats a Markdown table that can be checked into playtest notes', () => {
    const report = createPlaytestMarkdownReport(runDefaultPlaytestRecipes());

    expect(report).toContain('# Playtest Balance Report');
    expect(report).toContain('## Mission 1 — Root Cellar, Allegedly (`root-cellar-allegedly`)');
    expect(report).toContain('Status: playable · Planned waves: 7 · Recipes: 5');
    expect(report).toContain('## Mission 2 — Visible Wealth Was A Mistake (`visible-wealth-was-a-mistake`)');
    expect(report).toContain('Status: playable · Planned waves: 4 · Recipes: 2');
    expect(report).toContain('| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |');
    expect(report).toContain('| Root Cellar, Allegedly | Undefended baseline | 1 | F1 | game-over |');
    expect(report).toContain(`| First-wave recipe only | 1 | F1 | wave-complete | ${balance.heartHp} |`);
    expect(report).toContain('heart-damaged×');
    expect(report).toContain('Staged defense');
    expect(report).toContain('| Root Cellar, Allegedly | Staged defense | 7 | I1 | run-won |');
    expect(report).toContain('Post-wave guidance now follows the seven-lesson prologue order');
    expect(report).toContain('Inspector citations appear as `evidence-inspected×n`; escaping Inspectors remain separate `hero-escaped×n` aftermath events.');
    expect(report).toContain('Trap-heavy baseline');
    expect(report).toContain('Treasury-heavy baseline');
    expect(report).toContain('Mission 2 undefended Treasury');
    expect(report).toContain('Mission 2 guarded Treasury');
    expect(report).toContain('| Visible Wealth Was A Mistake | Mission 2 guarded Treasury | 4 | F1 T2 | run-won |');
    expect(report).toContain('## Mission 3 — Suspicious Floor Technology (`suspicious-floor-technology`)');
    expect(report).toContain('Status: playable · Planned waves: 4 · Recipes: 2');
    expect(report).toContain('| Suspicious Floor Technology | Mission 3 trap-and-rearm success | 4 | F1 S2 | run-won |');
    expect(report).toContain('## Mission 4 — Municipal Dungeon Rating (`municipal-dungeon-rating`)');
    expect(report).toContain('| Municipal Dungeon Rating | Mission 4 inspector-intercept success | 4 | F1 I2 | run-won |');
    expect(report).toContain('Mission 4 proves Inspector pressure separately: the success recipe should show evidence citations while surviving the incident, while the control recipe should show an Inspector escape.');
    expect(report).toContain('## Mission 5 — Door With Aspirations (`door-with-aspirations`)');
    expect(report).toContain('| Door With Aspirations | Mission 5 Door delay success | 4 | F2 T1 | run-won |');
    expect(report).toContain('Mission 5 proves Doors as delay valves: the success recipe should show a Door opening event while still surviving, while the no-Door control should expose raw route pressure.');
    expect(report).toContain('## Mission 6 — Known Nuisance (`known-nuisance`)');
    expect(report).toContain('Status: playable · Planned waves: 5 · Recipes: 2');
    expect(report).toContain('| Known Nuisance | Mission 6 finale success | 5 | F1 T1 S1 I1 | run-won |');
    expect(report).toContain('Mission 6 proves the Chapter 1 finale separately: the success recipe should survive mixed economy, trap, Door, and paperwork pressure, while the neglected-paperwork control should show an understandable failure.');
    expect(report).toContain('## Challenge — Hold Twenty, Unfortunately (`hold-20`)');
    expect(report).toContain('Status: planned · Planned waves: 20 · Recipes: 2');
    expect(report).toContain('Hold 20 staged proof');
    expect(report).toContain('Hold 20 neglected control');
    expect(report).toContain('| Hold Twenty, Unfortunately | Hold 20 staged proof | 1 | F1 T1 | wave-complete | 20 |');
    expect(report).toContain('| Hold Twenty, Unfortunately | Hold 20 neglected control | 1 | F1 T1 | game-over |');
    expect(report).toContain('| Hold Twenty, Unfortunately | Hold 20 staged proof | 15 | F1 T1 S1 I2 | wave-complete | 20 |');
    expect(report).toContain('| Hold Twenty, Unfortunately | Hold 20 staged proof | 16 | F2 T1 S1 I1 | game-over | 0 |');
    expect(report).toContain('The staged proof now reaches the wave-15 milestone before failing on wave 16, while the neglected control fails immediately; keep the challenge hidden until the wave-20 finale band is proven and readable.');
    expect(report).not.toContain('planned — hold-20 remains planned/non-playable until deterministic recipes are proven');
    expect(report).toContain('Mission 3 proves Spike Trap lessons separately: the success recipe should fire and rearm traps, while the ignored-rearm recipe should expose Scout disarm pressure.');
    expect(report).toContain('Mission 2 proves visible wealth can become bait: the undefended Treasury recipe should show a thief escape, while the guarded Treasury recipe should survive the four-wave incident.');
  });
});
