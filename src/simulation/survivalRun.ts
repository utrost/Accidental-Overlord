import {assembleSurvivalMap} from './mapChunks';
import { boardForState } from './board';
import { survivalContracts, type SurvivalContractId } from '../content/survivalContracts';
import { initializeContractSector } from './cellarExpansion';
import type { MissionDefinition } from './missions';
import { createInitialGameState, type GameState } from './state';
import { seedHash, seededNumber } from './seededRandom';
import { SURVIVAL_RAIDS, SURVIVAL_VERSION, SURVIVAL_SEED_NAMESPACE, type SurvivalLayout } from './survivalTypes';
export { seededNumber } from './seededRandom';

export const survivalMission: MissionDefinition = {
  id: 'rumor-economy',
  title: 'Rumor Economy',
  chapter: 'challenge',
  status: 'playable',
  summary: 'Hold twelve seeded raids. Choose one tradeoff after raids 3, 6 and 9; keep the turnips intact.',
  targetDurationMinutes: { min: 15, max: 30 },
  startingLayout: 'maintenance-cellar',
  startingResources: { loot: 26, materials: 18, rumor: 0 },
  initialUnlockedActions: [
    'dig',
    'seal',
    'place-creature',
    'place-support',
    'place-treasury',
    'place-lair',
    'place-guard-zone',
    'place-trap',
    'place-door',
    'rearm-trap',
    'start-wave',
  ],
  wavePlan: { kind: 'seeded-survival', waves: Array.from({ length: SURVIVAL_RAIDS }, (_, i) => i + 1) },
  winCondition: { kind: 'survive-planned-waves', wavesRequired: SURVIVAL_RAIDS },
  lossCondition: { kind: 'turnip-box-destroyed' },
  copyKeys: { intro: 'survival.intro', success: 'survival.success', failure: 'survival.failure' },
};
const layouts: SurvivalLayout[] = ['maintenance-cellar', 'chapter-one-finale-cellar', 'treasury-temptation-cellar'];
export function normalizeSurvivalSeed(seed: string): string | null {
  const value = seed.trim().toLowerCase();
  return /^[a-z0-9_-]{1,32}$/.test(value) ? value : null;
}
export function createSurvivalRun(seed: string, contract: SurvivalContractId = 'standard'): GameState {
  const canonical = normalizeSurvivalSeed(seed);
  if (!canonical) throw new Error('Use 1–32 letters, digits, hyphens or underscores for the seed.');
  if (!Object.hasOwn(survivalContracts, contract)) throw new Error('Choose a listed survival contract.');
  // Keep the established seed identities while versioning the expanded rules.
  const prefix = `${SURVIVAL_SEED_NAMESPACE}:${canonical}:`;
  const layout = layouts[Math.floor(seededNumber(seedHash(prefix + 'layout'), 0) * layouts.length)];
  const state = createInitialGameState();
  const assembly=assembleSurvivalMap(layout,canonical);
  state.tiles = assembly.tiles;
  state.board=boardForState(state);
  state.resources = { loot: survivalContracts[contract].loot, materials: survivalContracts[contract].materials, rumor: 0 };
  state.survival = {
    version: SURVIVAL_VERSION,
    seed: canonical,
    contract,
    restless: false,
    extended:false,
    retired:false,
    taughtRoles:[],
    sectors:[],
    eventHistory:[],
    layout,
    mapChunks:assembly.chunks,
    streams: {
      parties: seedHash(prefix + 'parties'),
      upgrades: seedHash(prefix + 'upgrades'),
      events: seedHash(prefix + 'events'),
    },
    upgrades: [],
    claimedMilestones: [],
    pendingOffers: [],
  };
  if (contract === 'split-cellar') initializeContractSector(state, 'east-store');
  return state;
}
