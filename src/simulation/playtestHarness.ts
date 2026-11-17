import type { HeroContentId } from '../content/heroes';
import type { WavePlan } from '../gameLogic';
import type { SimEvent } from './events';
import type { MissionDefinition } from './missions';
import type { GameState } from './state';
import { advanceRuntime, createRuntimeClock, runtimeOptionsForMission, startRuntimeWave } from './runtime';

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

export function runPlaytestWave(state: GameState, maxTicks = 160, mission?: MissionDefinition, frameSeconds = 0.35): PlaytestWaveSummary {
  const clock = createRuntimeClock();
  const plan = startRuntimeWave(state, clock, mission) ?? { wave: state.wave, heroesToSpawn: 0, heroKinds: [] };
  const events: SimEvent[] = [];

  for (let tick = 0; tick < maxTicks && state.phase === 'wave-active'; tick += 1) {
    events.push(...advanceRuntime(state, clock, frameSeconds, runtimeOptionsForMission(mission)));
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
