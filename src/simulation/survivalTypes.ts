import type { WorldEvent } from './worldEvents';
import type { SurvivalContractId } from '../content/survivalContracts';
import type { VillageOrdinance } from './villagePressure';
import type { GridPoint, HeroKind } from '../gameLogic';
import { SURVIVAL_CONTENT_VERSION, type SurvivalUpgradeId } from '../content/survivalUpgrades';

export const SURVIVAL_VERSION = SURVIVAL_CONTENT_VERSION;
/** Stable layout/party identities; rule meanings are versioned separately. */
export const SURVIVAL_SEED_NAMESPACE = 'rumor-economy-v2';
export const SURVIVAL_RAIDS = 12;
export const SURVIVAL_MILESTONES = [3, 6, 9] as const;
export type SurvivalLayout = 'maintenance-cellar' | 'chapter-one-finale-cellar' | 'treasury-temptation-cellar';
export type SurvivalRaidPlan = {
  wave: number;
  eventId:string;
  entryId:string;
  entry:GridPoint;
  heroKinds: HeroKind[];
  heroesToSpawn: number;
  budget: number;
  effectiveRumor: number;
};
export type SurvivalRun = {
  version: typeof SURVIVAL_VERSION;
  seed: string;
  contract: SurvivalContractId;
  restless: boolean;
  ordinance?: VillageOrdinance;
  gossip?: {raid:number;direction:'treasure'|'safety';plan:SurvivalRaidPlan};
  farmRestoration?:number;
  restorationEnding?:boolean;
  extended:boolean;
  retired:boolean;
  taughtRoles:('goose'|'priest')[];
  nextEvent?:WorldEvent;
  eventHistory:WorldEvent[];
  sectors:('east-store'|'south-burrow')[];
  layout: SurvivalLayout;
  mapChunks: string[];
  streams: { parties: number; upgrades: number; events: number };
  upgrades: SurvivalUpgradeId[];
  claimedMilestones: number[];
  pendingOffers: SurvivalUpgradeId[];
  committedRaid?: SurvivalRaidPlan;
};
