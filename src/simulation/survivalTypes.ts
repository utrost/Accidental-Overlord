import type { HeroKind } from '../gameLogic';
import type { SurvivalUpgradeId } from '../content/survivalUpgrades';

export const SURVIVAL_VERSION = 'rumor-economy-v1';
export const SURVIVAL_RAIDS = 12;
export const SURVIVAL_MILESTONES = [3, 6, 9] as const;
export type SurvivalLayout = 'maintenance-cellar' | 'chapter-one-finale-cellar' | 'treasury-temptation-cellar';
export type SurvivalRaidPlan = {
  wave: number;
  heroKinds: HeroKind[];
  heroesToSpawn: number;
  budget: number;
  effectiveRumor: number;
};
export type SurvivalRun = {
  version: typeof SURVIVAL_VERSION;
  seed: string;
  layout: SurvivalLayout;
  streams: { parties: number; upgrades: number; events: number };
  upgrades: SurvivalUpgradeId[];
  claimedMilestones: number[];
  pendingOffers: SurvivalUpgradeId[];
  committedRaid?: SurvivalRaidPlan;
};
