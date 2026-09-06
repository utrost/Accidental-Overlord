import type { DoorGrid, GuardZoneGrid, Resources, RoomGrid, RunStats, Tile, TrapGrid } from '../gameLogic';
import { createGameStateForMission, getMission } from '../simulation/missions';
import type { CreatureState, GamePhase, HeroState } from '../simulation/state';

export type SceneRunState = {
  missionId: string;
  tiles: Tile[][];
  rooms: RoomGrid;
  traps: TrapGrid;
  doors: DoorGrid;
  guardZones: GuardZoneGrid;
  resources: Resources;
  stats: RunStats;
  phase: GamePhase;
  wave: number;
  heroesScheduled: number;
  heroesSpawnedThisWave: number;
  heartHp: number;
  heroes: HeroState[];
  creatures: CreatureState[];
  nextCreatureId: number;
  nextHeroId: number;
  message: string;
};

const INITIAL_MISSION_MESSAGE = 'Dig a path, place rats, then press SPACE.';

function createInitialMissionMessage(missionId?: string): string {
  if (missionId === 'root-cellar-allegedly') return 'Mission 1: dig a path, place one rat, then start the first confused Fighter wave.';
  if (missionId === 'visible-wealth-was-a-mistake') return 'Mission 2: build a reachable Treasury, guard the shiny mistake, then start wave 1.';
  if (missionId === 'suspicious-floor-technology') return 'Mission 3: arm a Spike Trap on the route, keep a rat nearby, then rearm after it fires.';
  if (missionId === 'hold-20') return 'Challenge: hold 20 waves with all Chapter 1 tools. Milestone cards pause after waves 5, 10, 15, and 20.';
  return INITIAL_MISSION_MESSAGE;
}

export function createSceneRunStateForMission(id: string): SceneRunState | null {
  const state = createGameStateForMission(id);
  if (!state) return null;
  const mission = getMission(id);

  return {
    missionId: id,
    tiles: state.tiles,
    rooms: state.rooms,
    traps: state.traps,
    doors: state.doors,
    guardZones: state.guardZones,
    resources: state.resources,
    stats: state.stats,
    phase: state.phase,
    wave: state.wave,
    heroesScheduled: state.heroesScheduled,
    heroesSpawnedThisWave: state.heroesSpawnedThisWave,
    heartHp: state.heartHp,
    heroes: state.heroes,
    creatures: state.creatures,
    nextCreatureId: 1,
    nextHeroId: 1,
    message: createInitialMissionMessage(mission?.id),
  };
}
