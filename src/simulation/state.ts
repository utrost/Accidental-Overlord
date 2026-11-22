import type { Board } from './board';
import { balance } from '../content/balance';
import { createLessonProgress, type LessonProgress } from './lessonGoals';
import type { CreatureContentId } from '../content/creatures';
import type { SurvivalRun } from './survivalTypes';
import type { BattleLedger } from './battleReport';
import {
  createInitialGuardZones,
  createInitialResources,
  createInitialRooms,
  createInitialRunStats,
  createInitialTiles,
  createInitialTraps,
  createInitialDoors,
  type DoorGrid,
  type GridPoint,
  type GuardZone,
  type GuardZoneGrid,
  type HeroKind,
  type Resources,
  type RoomGrid,
  type RunStats,
  type Tile,
  type TrapGrid,
} from '../gameLogic';

export type GamePhase = 'preparing' | 'wave-active' | 'wave-complete' | 'run-won' | 'game-over';
export type CreatureKind = CreatureContentId;
export type EntityId = string;

export type CreatureState = {
  id: EntityId;
  kind: CreatureKind;
  row: number;
  col: number;
  hp: number;
  cooldown: number;
  home?: GuardZone;
  supportRemaining?: number;
};

export type HeroState = {
  id: EntityId;
  kind: HeroKind;
  row: number;
  col: number;
  hp: number;
  progress: number;
  facing?: GridPoint;
  alarmRemaining?: number;
  objective: GridPoint;
  supportRemaining?: number;
  entryId?: string;
  supportCooldown?: number;
  slowRemaining?: number;
  slowImmunity?: number;
  stolenLoot?: number;
  escaping?: boolean;
};

export type GameState = {
  cellarStories?:import('./cellarStories').CellarStory[];
  delivery?: { at: GridPoint; hp: number; maximum: number };
  wetGround?: GridPoint[];
  battleLedger?: BattleLedger;
  board?: Board;
  survival?: SurvivalRun;
  supplyPlanId?: string;
  lessonProgress: LessonProgress;
  tiles: Tile[][];
  rooms: RoomGrid;
  traps: TrapGrid;
  doors: DoorGrid;
  guardZones: GuardZoneGrid;
  resources: Resources;
  stats: RunStats;
  phase: GamePhase;
  wave: number;
  heartHp: number;
  heroesScheduled: number;
  heroesSpawnedThisWave: number;
  heroes: HeroState[];
  creatures: CreatureState[];
};

export function createInitialGameState(): GameState {
  return {
    lessonProgress: createLessonProgress(),
    tiles: createInitialTiles(),
    rooms: createInitialRooms(),
    traps: createInitialTraps(),
    doors: createInitialDoors(),
    guardZones: createInitialGuardZones(),
    resources: createInitialResources(),
    stats: createInitialRunStats(),
    phase: 'preparing',
    wave: 0,
    heartHp: balance.heartHp,
    heroesScheduled: 0,
    heroesSpawnedThisWave: 0,
    heroes: [],
    creatures: [],
  };
}
