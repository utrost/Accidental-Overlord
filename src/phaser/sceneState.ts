import type { DoorGrid, GuardZoneGrid, Resources, RoomGrid, RunStats, Tile, TrapGrid } from '../gameLogic';
import { createGameStateForMission, type MissionId } from '../simulation/missions';
import type { CreatureState, GamePhase, HeroState } from '../simulation/state';

export type SceneRunState = {
  missionId: MissionId;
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

export function createSceneRunStateForMission(id: string): SceneRunState | null {
  const state = createGameStateForMission(id);
  if (!state) return null;

  return {
    missionId: id as MissionId,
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
    message: INITIAL_MISSION_MESSAGE,
  };
}
