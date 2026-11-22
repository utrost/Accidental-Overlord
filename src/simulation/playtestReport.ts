import type { HeroContentId } from '../content/heroes';
import { createLessonGoalView, type LessonGoalView } from './lessonGoals';
import { applyUnlockedGameCommand } from './commands';
import type { PlacementCommand } from './placement';
import type { CommandResult } from './commands';
import { createGameStateForMission, getMission, rootCellarAllegedlyMission, resolveRunUnlockedActions, type MissionDefinition } from './missions';
import { advanceRuntime, createRuntimeClock, runtimeOptionsForMission } from './runtime';
import { runPlaytestWave, type PlaytestWaveSummary } from './playtestHarness';
import { playtestRecipes, type PlaytestRecipe } from './playtestRecipes';
import { createInitialGameState, type GameState } from './state';
import { applySupplyPlan, type SupplyPlanResult } from './supplyPlans';

export const PLAYTEST_SETTLE_SECONDS = 3;

export type PlaytestRecipeRun = {
  recipe: PlaytestRecipe;
  mission: MissionDefinition;
  setupResults: CommandResult[];
  afterWaveResults: Record<number, CommandResult[]>;
  summaries: PlaytestWaveSummary[];
  finalPhase: GameState['phase'] | 'planned';
  skippedReason?: string;
  commands: { wave: number; command: PlacementCommand; result: CommandResult }[];
  lesson?: LessonGoalView;
  supplyChoice?: SupplyPlanResult;
};

export function runPlaytestRecipe(recipe: PlaytestRecipe, maxWaves = recipe.maxWaves ?? 7, frameSeconds = 0.35, settleSeconds = PLAYTEST_SETTLE_SECONDS): PlaytestRecipeRun {
  const mission = recipe.missionId ? getMission(recipe.missionId) : rootCellarAllegedlyMission;
  if (!mission) throw new Error(`Unknown playtest mission ${recipe.missionId}`);
  const state = createPlaytestState(recipe);
  if (!state) {
    return {
      recipe,
      mission,
      setupResults: [],
      afterWaveResults: {},
      summaries: [],
      finalPhase: 'planned',
      commands: [],
      skippedReason: `${mission.id} remains planned/non-playable until deterministic recipes are proven`,
    };
  }
  const supplyChoice = recipe.supplyPlanId ? applySupplyPlan(state,mission.id,recipe.supplyPlanId) : undefined;
  if(supplyChoice&&!supplyChoice.ok)throw new Error(`Rejected supply choice: ${recipe.id}: ${supplyChoice.message}`);
  const commands: PlaytestRecipeRun['commands'] = [];
  let nextCreatureId = 1;
  const execute = (command: PlacementCommand) => {
    const result = applyUnlockedGameCommand(state, command, resolveRunUnlockedActions(mission, state), { entityId: `recipe-rat-${nextCreatureId++}` });
    commands.push({ wave: state.wave, command: structuredClone(command), result: structuredClone(result) });
    if (result.ok) advanceRuntime(state, createRuntimeClock(), settleSeconds, runtimeOptionsForMission(mission));
    return result;
  };
  const setupResults = recipe.setup(state, execute);
  const afterWaveResults: Record<number, CommandResult[]> = {};
  const summaries: PlaytestWaveSummary[] = [];

  for (let index = 0; index < Math.min(maxWaves, mission.winCondition.wavesRequired) && state.phase !== 'game-over' && state.phase !== 'run-won'; index += 1) {
    // Let cooldowns settle and assigned defenders return home before each wave.
    advanceRuntime(state, createRuntimeClock(), settleSeconds, runtimeOptionsForMission(mission));
    const summary = runPlaytestWave(state, Math.ceil(56 / frameSeconds), mission, frameSeconds);
    summaries.push(summary);
    if (isTerminalPhase(summary.phase) || summary.phase === 'wave-active') break;
    advanceRuntime(state, createRuntimeClock(), settleSeconds, runtimeOptionsForMission(mission));
    const results = recipe.afterWave?.(state, summary.wave, execute) ?? [];
    if (results.length > 0) afterWaveResults[summary.wave] = results;
  }

  return { recipe, mission, setupResults, afterWaveResults, summaries, finalPhase: state.phase, commands, lesson: createLessonGoalView(state, mission),...(supplyChoice?{supplyChoice}: {}) };
}

export function runDefaultPlaytestRecipes(maxWaves?: number): PlaytestRecipeRun[] {
  return playtestRecipes.map(recipe => runPlaytestRecipe(recipe, maxWaves ?? recipe.maxWaves));
}

export function createPlaytestMarkdownReport(runs = runDefaultPlaytestRecipes(), metadata: { revision?: string; generatedAt?: string } = {}): string {
  const generated = metadata.generatedAt ?? new Date().toISOString().slice(0, 10);
  const lines = [
    '# Playtest Balance Report',
    '',
    `Generated: ${generated}${metadata.revision ? ` · Source revision: ${metadata.revision}` : ''}`,
    '',
    'Evidence: **player-replay**. All runs start from the selected mission’s normal resources, map, and wave 1. Every command uses the same unlock and placement gates as player input. No resources, HP, wave numbers, or trap states are injected.',
    '',
    'Timing: shared fixed 1/60-second simulation, configured 650 ms spawn cadence, and the actual mission victory threshold. Preparation includes 3 simulated seconds before each maintenance stage, after every successful command, and before starting a wave, to settle cooldowns and home movement. Regression tests compare complete outcomes and command transcripts at 30, 60, and 120 FPS; long-frame recovery is tested separately.',
    '',
    'These deterministic runs prove reproducibility, not fresh-player understanding or real-phone performance. Historical dogfood query states are injected UI fixtures and are excluded from this report.',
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
      '| Mission | Recipe | Wave | Heroes | Result | Box HP | Loot | Materials | Rumor | Defeated | Escaped | Defenders lost | Notable events |',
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
          escapeCell(formatNotableEvents(summary.eventTypes)+(summary.deliveryHp!==undefined?` · Delivery ${summary.deliveryHp} HP · Wet departures: ${summary.wetTravel?.intruderSteps??0} intruder / ${summary.wetTravel?.defenderSteps??0} defender`:'')),
        ].join(' | ').replace(/^/, '| ').replace(/$/, ' |'));
      }
      if (run.summaries.length === 0) {
        lines.push(noWaveRunLine(run));
      }
    }

    lines.push('', '### Command transcripts', '');
    for (const run of missionRuns) {
      if(run.supplyChoice)lines.push(`Supply choice — ${run.supplyChoice.message}`,'');
      lines.push(`Lesson evaluation — ${run.recipe.label}: ${run.lesson?.achieved ? 'demonstrated' : 'not yet demonstrated'} (${run.lesson?.progress ?? 'not run'}). ${run.lesson?.requiredForCompletion ? 'Survival goal required.' : 'Optional mastery; Box survival determines completion.'}`, '');
      lines.push('<details>', `<summary>Command transcript: ${run.recipe.label} (${run.commands.length} attempts)</summary>`, '', '| After wave | Command | Result |', '|---:|---|---|');
      for (const entry of run.commands) {
        lines.push(`| ${entry.wave} | ${formatCommand(entry.command)} | ${entry.result.ok ? 'OK' : `REJECTED: ${escapeCell(entry.result.message)}`} |`);
      }
      lines.push('', '</details>', '');
    }
  }

  lines.push(
    '## Reading the table',
    '',
    '- Success recipes must reach their mission’s final wave with the Box alive. Every attempted command, including a rejection, appears above; a rejected command fails the regression gate.',
    '- The undefended prologue and challenge controls fail on wave 1. Mission 2’s control can protect the Box while still losing Loot to escaping Thieves; survival alone is not proof of good Treasury defense.',
    '- Mission 3’s ignored-rearm control reaches Scout disarm pressure through actual play. Mission 4’s control shows citation and escape events, without skipping the first wave.',
    '- The Door success and weak no-Door control differ in defender placement and maintenance. They exercise Door behavior and failure pressure; they do not isolate the quantitative benefit of a Door.',
    '- Challenge maintenance replaces casualties, pays for rearming, and digs adjacent rock when more Materials are needed. Coordinates and costs follow the same public rules as ordinary play.',
    '- Box HP alone hides escaped Thieves, Scouts, morale-broken Fighters, and Inspectors. Read Loot, Rumor, casualties, and escape/citation events alongside survival.',
    '- Missions 1–5 retain fixed teaching parties. Known Nuisance from wave 3 and Hold 20 from wave 6 add at most one pressure visitor: a Fighter at effective Rumor 40, replaced by an Inspector at 80 when evidence is reachable. Previews use the same rule.',
    '- Human/device evidence and the longer intended mission durations remain unproven by accelerated simulation. Follow the browser smoke checklist and record real-session evidence separately.',
    '',
  );

  return `${lines.join('\n')}\n`;
}

function isTerminalPhase(phase: GameState['phase']): boolean {
  return phase === 'game-over' || phase === 'run-won';
}

function createPlaytestState(recipe: PlaytestRecipe): GameState | null {
  return recipe.missionId ? createGameStateForMission(recipe.missionId) : createInitialGameState();
}

function formatCommand(command: PlacementCommand): string {
  const detail = command.type === 'place-room' ? ` ${command.room}` : command.type === 'place-creature' ? ` ${command.creature}` : '';
  return `${command.type}${detail} (${command.row},${command.col})`;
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
  }, { fighter: 0, thief: 0, scout: 0, inspector: 0, priest:0, shieldbearer:0 });
  return [
    counts.shieldbearer > 0 ? `B:${counts.shieldbearer}` : '',
    counts.priest > 0 ? `P${counts.priest}` : '',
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
