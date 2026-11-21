import type { HeroContentId } from '../content/heroes';
import { movementFactor } from './deliveryIncident';
import { primaryEntry } from './board';
import type { GridPoint, WavePlan } from '../gameLogic';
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
  deliveryHp?: number;
  wetTravel?: { intruderSteps: number; defenderSteps: number };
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
  const creaturePositions=new Map(state.creatures.map(c=>[c.id,{row:c.row,col:c.col}]));
  const heroPositions=new Map(state.heroes.map(h=>[h.id,{row:h.row,col:h.col}]));

  for (let tick = 0; tick < maxTicks && state.phase === 'wave-active'; tick += 1) {
    events.push(...advanceRuntime(state, clock, frameSeconds, runtimeOptionsForMission(mission)));
  }

  const summary=summarizeWave(state, plan, events);
  if(state.wetGround) {
    const travel={intruderSteps:0,defenderSteps:0};
    for(const event of events) {
      if(event.type==='hero-spawned')heroPositions.set(event.heroId,primaryEntry(state));
      if(event.type!=='hero-moved'&&event.type!=='creature-moved')continue;
      const hero=event.type==='hero-moved',positions:Map<string,GridPoint>=hero?heroPositions:creaturePositions,id=event.type==='hero-moved'?event.heroId:event.creatureId;
      const origin=positions.get(id);if(origin&&movementFactor(state,origin)<1) {if(hero)travel.intruderSteps++;else travel.defenderSteps++;}
      positions.set(id,event.to);
    }
    summary.wetTravel=travel;
  }
  return summary;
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
    ...(state.delivery ? {deliveryHp:state.delivery.hp} : {}),
    loot: state.resources.loot,
    materials: state.resources.materials,
    rumor: state.resources.rumor,
    eventTypes: events.map(event => event.type),
  };
}
