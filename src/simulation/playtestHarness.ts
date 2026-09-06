import { heroDefinitions, type HeroContentId } from '../content/heroes';
import {
  HEART,
  HERO_ENTRY,
  calculateRoomWaveRumor,
  createWavePlan,
  type WavePlan,
} from '../gameLogic';
import type { SimEvent } from './events';
import { createMissionWavePlan, type MissionDefinition } from './missions';
import { resolveSpawnObjective } from './objectives';
import type { GameState, HeroState } from './state';
import { createTutorialWavePlan } from './tutorialWavePlan';
import { updateSimulation } from './updateSimulation';
import { createWaveTargetPressure } from './waveTargetPressure';

export type PlaytestWaveSummary = {
  wave: number;
  phase: GameState['phase'];
  heroKinds: HeroContentId[];
  spawned: number;
  defeated: number;
  escaped: number;
  ratsLost: number;
  heartHp: number;
  loot: number;
  materials: number;
  rumor: number;
  eventTypes: SimEvent['type'][];
};

export function startPlaytestWave(state: GameState, mission?: MissionDefinition): WavePlan {
  if (state.phase === 'game-over' || state.phase === 'run-won') {
    return { wave: state.wave, heroesToSpawn: 0, heroKinds: [] };
  }

  state.wave += 1;
  state.resources.rumor += calculateRoomWaveRumor(state.rooms);
  state.phase = 'wave-active';
  state.heroesSpawnedThisWave = 0;

  const pressure = createWaveTargetPressure(state);
  const plan = (mission ? createMissionWavePlan(mission, state.wave) : createTutorialWavePlan(state.wave)) ?? createWavePlan(
    state.wave,
    state.resources.rumor,
    pressure.reachableTreasuryCount,
    pressure.reachableArmedTrapCount,
    pressure.reachableEvidenceCount,
  );
  state.heroesScheduled = plan.heroesToSpawn;
  return plan;
}

export function runPlaytestWave(state: GameState, maxTicks = 160, mission?: MissionDefinition): PlaytestWaveSummary {
  const plan = startPlaytestWave(state, mission);
  const events: SimEvent[] = [];
  let nextSpawnIndex = 0;

  for (let tick = 0; tick < maxTicks && state.phase === 'wave-active'; tick += 1) {
    if (nextSpawnIndex < plan.heroKinds.length && tick % 2 === 0) {
      spawnPlaytestHero(state, plan.heroKinds[nextSpawnIndex]);
      nextSpawnIndex += 1;
    }
    events.push(...updateSimulation(state, 0.35));
    if (mission && hasPrematureMissionWin(state, mission)) {
      state.phase = 'wave-complete';
      removePrematureRunWonEvents(events);
    }
  }

  if (mission && state.phase === 'wave-complete' && state.wave >= mission.winCondition.wavesRequired) {
    state.phase = 'run-won';
    events.push({ type: 'run-won', wave: state.wave });
  }

  return summarizeWave(state, plan, events);
}

export function runPlaytestWaves(state: GameState, count: number, maxTicksPerWave = 160, mission?: MissionDefinition): PlaytestWaveSummary[] {
  const summaries: PlaytestWaveSummary[] = [];
  for (let i = 0; i < count && state.phase !== 'game-over' && state.phase !== 'run-won'; i += 1) {
    summaries.push(runPlaytestWave(state, maxTicksPerWave, mission));
  }
  return summaries;
}

function hasPrematureMissionWin(state: GameState, mission: MissionDefinition): boolean {
  const phase: GameState['phase'] = state.phase;
  return phase === 'run-won' && state.wave < mission.winCondition.wavesRequired;
}

function removePrematureRunWonEvents(events: SimEvent[]): void {
  for (let index = events.length - 1; index >= 0; index -= 1) {
    if (events[index].type === 'run-won') events.splice(index, 1);
  }
}

function spawnPlaytestHero(state: GameState, kind: HeroContentId): void {
  state.heroesSpawnedThisWave += 1;
  const definition = heroDefinitions[kind];
  const hero: HeroState = {
    id: `playtest-${state.wave}-${state.heroesSpawnedThisWave}`,
    kind,
    row: HERO_ENTRY.row,
    col: HERO_ENTRY.col,
    hp: definition.hp + state.wave * definition.hpPerWave,
    progress: 0,
    objective: resolveSpawnObjective(state, kind) ?? HEART,
  };
  state.heroes.push(hero);
}

function summarizeWave(state: GameState, plan: WavePlan, events: SimEvent[]): PlaytestWaveSummary {
  return {
    wave: plan.wave,
    phase: state.phase,
    heroKinds: plan.heroKinds,
    spawned: state.heroesSpawnedThisWave,
    defeated: events.filter(event => event.type === 'hero-defeated').length,
    escaped: events.filter(event => event.type === 'hero-escaped').length,
    ratsLost: state.stats.ratsLost,
    heartHp: state.heartHp,
    loot: state.resources.loot,
    materials: state.resources.materials,
    rumor: state.resources.rumor,
    eventTypes: events.map(event => event.type),
  };
}
