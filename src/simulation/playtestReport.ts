import type { HeroContentId } from '../content/heroes';
import type { CommandResult } from './commands';
import { createGameStateForMission, getMission, rootCellarAllegedlyMission, type MissionDefinition } from './missions';
import { runPlaytestWave, type PlaytestWaveSummary } from './playtestHarness';
import { playtestRecipes, type PlaytestRecipe } from './playtestRecipes';
import { createInitialGameState, type GameState } from './state';

export type PlaytestRecipeRun = {
  recipe: PlaytestRecipe;
  mission: MissionDefinition;
  setupResults: CommandResult[];
  afterWaveResults: Record<number, CommandResult[]>;
  summaries: PlaytestWaveSummary[];
  finalPhase: GameState['phase'] | 'planned';
  skippedReason?: string;
};

export function runPlaytestRecipe(recipe: PlaytestRecipe, maxWaves = recipe.maxWaves ?? 7): PlaytestRecipeRun {
  const mission = recipe.missionId ? getMission(recipe.missionId) : rootCellarAllegedlyMission;
  if (!mission) throw new Error(`Unknown playtest mission ${recipe.missionId}`);
  const state = createPlaytestState(recipe, mission);
  if (!state) {
    return {
      recipe,
      mission,
      setupResults: [],
      afterWaveResults: {},
      summaries: [],
      finalPhase: 'planned',
      skippedReason: `${mission.id} remains planned/non-playable until deterministic recipes are proven`,
    };
  }
  const setupResults = recipe.setup(state);
  const afterWaveResults: Record<number, CommandResult[]> = {};
  const summaries: PlaytestWaveSummary[] = [];

  for (let index = 0; index < maxWaves && state.phase !== 'game-over' && state.phase !== 'run-won'; index += 1) {
    const summary = runPlaytestWave(state, 160, mission ?? undefined);
    summaries.push(summary);
    if (isTerminalPhase(summary.phase)) break;
    const results = recipe.afterWave?.(state, summary.wave) ?? [];
    if (results.length > 0) afterWaveResults[summary.wave] = results;
  }

  return { recipe, mission, setupResults, afterWaveResults, summaries, finalPhase: state.phase };
}

export function runDefaultPlaytestRecipes(maxWaves?: number): PlaytestRecipeRun[] {
  return playtestRecipes.map(recipe => runPlaytestRecipe(recipe, maxWaves ?? recipe.maxWaves));
}

export function createPlaytestMarkdownReport(runs = runDefaultPlaytestRecipes()): string {
  const generated = new Date().toISOString().slice(0, 10);
  const lines = [
    '# Playtest Balance Report',
    '',
    `Generated: ${generated}`,
    '',
    'This report is deterministic simulation output, not a substitute for human feel. Use it to compare recipe envelopes before spending time on manual tuning.',
    '',
  ];

  for (const [missionIndex, missionRuns] of groupRunsByMission(runs).entries()) {
    const mission = missionRuns[0].mission;
    lines.push(
      reportSectionHeading(mission, missionIndex),
      '',
      `Status: ${mission.status} · Planned waves: ${mission.winCondition.wavesRequired} · Recipes: ${missionRuns.length}`,
      '',
      '### Recipe purposes',
      '',
      ...missionRuns.flatMap(run => [`- **${run.recipe.label}** (` + '`' + `${run.recipe.id}` + '`' + `): ${run.recipe.purpose}`, setupFailureLine(run), ...afterWaveFailureLines(run)].filter(Boolean) as string[]),
      '',
      '### Wave summaries',
      '',
      '| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Rats lost | Notable events |',
      '|---|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|',
    );

    for (const run of missionRuns) {
      for (const summary of run.summaries) {
        lines.push([
          escapeCell(run.mission.title),
          escapeCell(run.recipe.label),
          String(summary.wave),
          escapeCell(formatHeroMix(summary.heroKinds)),
          escapeCell(summary.phase),
          String(summary.heartHp),
          String(summary.loot),
          String(summary.materials),
          String(summary.rumor),
          String(summary.defeated),
          String(summary.escaped),
          String(summary.ratsLost),
          escapeCell(formatNotableEvents(summary.eventTypes)),
        ].join(' | ').replace(/^/, '| ').replace(/$/, ' |'));
      }
      if (run.summaries.length === 0) {
        lines.push(noWaveRunLine(run));
      }
    }

    lines.push('');
  }

  lines.push(
    '## Reading the table',
    '',
    '- Each mission section lists only recipes run against that mission state and wave plan, so Mission 1 prologue tuning no longer mixes with Mission 2 Treasury evidence.',
    '- **Undefended baseline** should fail quickly. If it does not, heroes are too weak or Turnip Box pressure is broken.',
    '- **First-wave recipe only** now survives the full seven-lesson prologue because the tutorial arc uses smaller staged waves; keep the undefended control to catch pressure regressions.',
    '- **Staged defense** is the current solo-tuning baseline carried forward from the old five-wave hold. It is intentionally overbuilt for the smaller seven-lesson prologue while balance work catches up to the new teaching order.',
    '- Post-wave guidance now follows the seven-lesson prologue order: digging Materials, Treasury/Thief bait, Lair support, Trap/Scout counterplay, Door delay, and Inspector paperwork.',
    '- Inspector citations appear as `evidence-inspected×n`; escaping Inspectors remain separate `hero-escaped×n` aftermath events.',
    '- **Trap-heavy** and **Treasury-heavy** are comparison recipes: one tests defensive redundancy, the other tests greedy pressure and thief targeting.',
    '- Mission 2 proves visible wealth can become bait: the undefended Treasury recipe should show a thief escape, while the guarded Treasury recipe should survive the four-wave incident.',
    '- Mission 3 proves Spike Trap lessons separately: the success recipe should fire and rearm traps, while the ignored-rearm recipe should expose Scout disarm pressure.',
    '- Mission 4 proves Inspector pressure separately: the success recipe should show evidence citations while surviving the incident, while the control recipe should show an Inspector escape.',
    '- Mission 5 proves Doors as delay valves: the success recipe should show a Door opening event while still surviving, while the no-Door control should expose raw route pressure.',
    '- Mission 6 proves the Chapter 1 finale separately: the success recipe should survive mixed economy, trap, Door, and paperwork pressure, while the neglected-paperwork control should show an understandable failure.',
    '- The staged proof now reaches wave 20 with HP remaining, while the neglected control fails immediately; the challenge is now startable through the save-free selector with Rumor Recap cards every five waves.',
    '',
  );

  return `${lines.join('\n')}\n`;
}

function isTerminalPhase(phase: GameState['phase']): boolean {
  return phase === 'game-over' || phase === 'run-won';
}

function createPlaytestState(recipe: PlaytestRecipe, mission: MissionDefinition): GameState | null {
  const state = recipe.missionId ? createGameStateForMission(recipe.missionId) : createInitialGameState();
  if (state) return state;
  if (!recipe.runWhilePlanned) return null;
  const plannedState = createInitialGameState();
  plannedState.resources = { ...mission.startingResources };
  return plannedState;
}

function reportSectionHeading(mission: MissionDefinition, missionIndex: number): string {
  if (mission.chapter === 'challenge') return `## Challenge — ${mission.title} (` + '`' + `${mission.id}` + '`' + ')';
  return `## Mission ${missionIndex + 1} — ${mission.title} (` + '`' + `${mission.id}` + '`' + ')';
}

function groupRunsByMission(runs: PlaytestRecipeRun[]): PlaytestRecipeRun[][] {
  const groups: PlaytestRecipeRun[][] = [];
  for (const run of runs) {
    const current = groups.at(-1);
    if (current && current[0].mission.id === run.mission.id) current.push(run);
    else groups.push([run]);
  }
  return groups;
}

function setupFailureLine(run: PlaytestRecipeRun): string | null {
  const failures = run.setupResults.filter(result => !result.ok);
  if (failures.length === 0) return null;
  return `  - Setup failures: ${failures.map(failure => failure.message).join('; ')}`;
}

function afterWaveFailureLines(run: PlaytestRecipeRun): string[] {
  return Object.entries(run.afterWaveResults).flatMap(([wave, results]) => {
    const failures = results.filter(result => !result.ok);
    return failures.length > 0
      ? [`  - After wave ${wave} failures: ${failures.map(failure => failure.message).join('; ')}`]
      : [];
  });
}

function noWaveRunLine(run: PlaytestRecipeRun): string {
  const result = run.skippedReason ? `${run.finalPhase} — ${run.skippedReason}` : `${run.finalPhase}`;
  return `| ${escapeCell(run.mission.title)} | ${escapeCell(run.recipe.label)} | - | - | ${escapeCell(result)} | - | - | - | - | - | - | - | no wave run |`;
}

function formatHeroMix(kinds: HeroContentId[]): string {
  if (kinds.length === 0) return 'none';
  const counts = kinds.reduce<Record<HeroContentId, number>>((acc, kind) => {
    acc[kind] += 1;
    return acc;
  }, { fighter: 0, thief: 0, scout: 0, inspector: 0 });
  return [
    counts.fighter > 0 ? `F${counts.fighter}` : '',
    counts.thief > 0 ? `T${counts.thief}` : '',
    counts.scout > 0 ? `S${counts.scout}` : '',
    counts.inspector > 0 ? `I${counts.inspector}` : '',
  ].filter(Boolean).join(' ');
}

function formatNotableEvents(eventTypes: PlaytestWaveSummary['eventTypes']): string {
  const interesting = ['heart-damaged', 'hero-escaped', 'trap-triggered', 'trap-disarmed', 'door-opened', 'evidence-inspected', 'run-won'] as const;
  const counts = interesting
    .map(type => [type, eventTypes.filter(event => event === type).length] as const)
    .filter(([, count]) => count > 0);
  return counts.length > 0 ? counts.map(([type, count]) => `${type}×${count}`).join(', ') : 'none';
}

function escapeCell(value: string): string {
  return value.replace(/\|/g, '\\|');
}
