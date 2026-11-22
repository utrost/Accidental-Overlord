import {getNextHeroStepToward} from './entityRules';
import { heroWaveLevel } from './extendedSurvival';
import { beginBattleReport, registerBattleIntruder } from './battleReport';
import { prepareWorldEvent, applyWorldEvent } from './worldEvents';
import { boardForState, primaryEntry } from './board';
import { PRIEST_SUPPORT } from './territorialSupport';
import { balance } from '../content/balance';
import { heroDefinitions } from '../content/heroes';
import { calculateRoomWaveRumor, type HeroKind, type WavePlan } from '../gameLogic';
import type { SimEvent } from './events';
import type { MissionDefinition } from './missions';
import { resolveSpawnObjective } from './objectives';
import type { GameState, HeroState } from './state';
import { updateSimulation, type SimulationRuntimeOptions } from './updateSimulation';
import { createNextWavePlan } from './wavePlanning';
import { effectiveWaveRumor, effectiveFungusBudget, effectiveGooseBudget, effectiveHeroHpBonus } from './effectiveRules';
import { prepareVillageOrdinance, villageLevy } from './villagePressure';
import { needsSurvivalChoice } from './survivalUpgrades';
import { createSurvivalRaidPlan } from './survivalPlanner';

export const SIMULATION_STEP_SECONDS = 1 / 60;
const MAX_STEPS_PER_FRAME = 240;
const CLOCK_EPSILON = 1e-10;

export type RuntimeClock = {
  accumulator: number;
  elapsedTicks: number;
  wave: number;
  heroKinds: HeroKind[];
  nextHeroId: number;
  pendingEvents: SimEvent[];
  lastUpdatedAtMs?: number;
};

export function createRuntimeClock(nextHeroId = 1, lastUpdatedAtMs?: number): RuntimeClock {
  return { accumulator: 0, elapsedTicks: 0, wave: 0, heroKinds: [], nextHeroId, pendingEvents: [], lastUpdatedAtMs };
}

function missionTargetLabel(mission: MissionDefinition): string {
  return mission.lossCondition.kind==='turnip-box-or-delivery-destroyed' ? 'Both required crates' : 'The Turnip Box';
}

export function runtimeOptionsForMission(mission?: MissionDefinition | null): SimulationRuntimeOptions {
  if (!mission) return {};
  return {
    winWave: mission.winCondition.wavesRequired,
    winMessage: mission.id === 'root-cellar-allegedly'
      ? undefined
      : `${mission.title} survived. ${missionTargetLabel(mission)} held ${mission.winCondition.wavesRequired} waves. Press C or RESET.`,
  };
}

export function startRuntimeWave(state: GameState, clock: RuntimeClock, mission?: MissionDefinition | null): WavePlan | null {
  if (state.phase !== 'preparing' && state.phase !== 'wave-complete') return null;
  if (needsSurvivalChoice(state)) return null;
  if(state.survival)prepareWorldEvent(state);
  prepareVillageOrdinance(state);
  const plan = createNextWavePlan(state, mission);
  if (state.survival) state.survival.committedRaid=createSurvivalRaidPlan(state);
  beginBattleReport(state, state.survival?.committedRaid?.entry ?? primaryEntry(state));
  const levy = villageLevy(state);
  state.battleLedger!.report.levy = { ...levy };
  state.resources.loot -= levy.loot; state.resources.materials -= levy.materials;
  const beforeComplaint = state.resources.loot;
  applyWorldEvent(state);
  state.battleLedger!.report.complaintLevy = beforeComplaint - state.resources.loot;
  state.wave = plan.wave;
  state.resources.rumor = Math.max(0,state.resources.rumor+(state.survival?effectiveWaveRumor(state):calculateRoomWaveRumor(state.rooms)));
  state.phase = 'wave-active';
  for (const creature of state.creatures) if (creature.kind === 'fungus') { creature.supportRemaining = effectiveFungusBudget(state); creature.cooldown = 0; }
  for (const creature of state.creatures) if (creature.kind === 'goose') { creature.supportRemaining = effectiveGooseBudget(state); creature.cooldown = 0; }
  state.heroesScheduled = plan.heroesToSpawn;
  state.heroesSpawnedThisWave = 0;
  clock.accumulator = 0;
  clock.elapsedTicks = 0;
  clock.wave = plan.wave;
  clock.heroKinds = [...plan.heroKinds];
  clock.pendingEvents = [];
  spawnDueHeroes(state, clock, clock.pendingEvents);
  return plan;
}

export function spawnRuntimeHero(state: GameState, clock: RuntimeClock, kind: HeroKind, fromWave = false): HeroState {
  const definition = heroDefinitions[kind];
  const entry=state.survival?.committedRaid?boardForState(state).entries.find(e=>e.id===state.survival!.committedRaid!.entryId)??primaryEntry(state):primaryEntry(state);
  const hero: HeroState = {
    id: `hero-${clock.nextHeroId++}`,
    kind,
    row:entry.row,col:entry.col,
    hp: definition.hp + heroWaveLevel(state) * definition.hpPerWave + effectiveHeroHpBonus(state),
    ...(kind === 'priest' ? { supportRemaining: PRIEST_SUPPORT.budget, supportCooldown: 0 } : {}),
    progress: 0,
    ...(state.survival?{entryId:entry.id}:{}),
    objective: resolveSpawnObjective(state, kind,entry,fromWave ? state.heroesSpawnedThisWave : 0),
  };
  if(kind==='shieldbearer'){const next=getNextHeroStepToward(state,hero,hero.objective);hero.facing=next?{row:next.row-hero.row,col:next.col-hero.col}:{row:0,col:1};}
  state.heroes.push(hero);
  registerBattleIntruder(state, hero);
  if (fromWave) state.heroesSpawnedThisWave += 1;
  return hero;
}

/** Carry fractional and long-frame time; cap work per render frame, never discard active-wave backlog. */
export function advanceRuntime(state: GameState, clock: RuntimeClock, deltaSeconds: number, options: SimulationRuntimeOptions & { stopAtPhaseBoundary?: boolean } = {}): SimEvent[] {
  if (isTerminal(state)) return [];
  if (!Number.isFinite(deltaSeconds) || deltaSeconds < 0) return [];
  clock.accumulator += deltaSeconds;
  const events = clock.pendingEvents.splice(0);
  for (let step = 0; step < MAX_STEPS_PER_FRAME && clock.accumulator + CLOCK_EPSILON >= SIMULATION_STEP_SECONDS; step += 1) {
    clock.accumulator = Math.max(0, clock.accumulator - SIMULATION_STEP_SECONDS);
    const previousPhase: GameState['phase'] = state.phase;
    if (state.phase === 'wave-active' && clock.wave === state.wave) {
      clock.elapsedTicks += 1;
      spawnDueHeroes(state, clock, events);
    }
    events.push(...updateSimulation(state, SIMULATION_STEP_SECONDS, options));
    if (state.phase !== previousPhase) {
      clock.heroKinds = [];
      // Wave probes sample the exact completion tick. Timestamped runtime updates
      // carry on through preparation so elapsed input time remains continuous.
      if (state.phase === 'game-over' || state.phase === 'run-won' || options.stopAtPhaseBoundary !== false) {
        clock.accumulator = 0;
        break;
      }
    }
  }
  return events;
}

/** Render and on-time input events share one monotonic clock, without counting elapsed time twice. */
export function advanceRuntimeToTime(state: GameState, clock: RuntimeClock, timeMs: number, options: SimulationRuntimeOptions = {}, catchUpBeforeInput = false): SimEvent[] {
  if (!Number.isFinite(timeMs)) return [];
  const previous = clock.lastUpdatedAtMs ?? timeMs;
  clock.lastUpdatedAtMs = Math.max(previous, timeMs);
  const runtimeOptions = { ...options, stopAtPhaseBoundary: false };
  const events = advanceRuntime(state, clock, Math.max(0, timeMs - previous) / 1000, runtimeOptions);
  // Render work remains capped. An input must observe all elapsed work before it
  // mutates state; late input is applied after recovery rather than rewinding a run.
  while (catchUpBeforeInput && clock.accumulator + CLOCK_EPSILON >= SIMULATION_STEP_SECONDS
    && state.phase !== 'game-over' && state.phase !== 'run-won') {
    events.push(...advanceRuntime(state, clock, 0, runtimeOptions));
  }
  return events;
}

function spawnDueHeroes(state: GameState, clock: RuntimeClock, events: SimEvent[]) {
  const elapsed = clock.elapsedTicks * SIMULATION_STEP_SECONDS;
  while (state.heroesSpawnedThisWave < clock.heroKinds.length
    && elapsed + CLOCK_EPSILON >= state.heroesSpawnedThisWave * balance.wave.spawnIntervalMs / 1000) {
    if(state.survival){const entry=state.survival.committedRaid!.entry;if(state.heroes.some(h=>h.row===entry.row&&h.col===entry.col)||state.creatures.some(c=>c.row===entry.row&&c.col===entry.col))break;}
    const hero = spawnRuntimeHero(state, clock, clock.heroKinds[state.heroesSpawnedThisWave], true);
    events.push({ type: 'hero-spawned', heroId: hero.id });
  }
}

function isTerminal(state: Pick<GameState, 'phase'>): boolean {
  return state.phase === 'game-over' || state.phase === 'run-won';
}
