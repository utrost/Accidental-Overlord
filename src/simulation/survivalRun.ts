import { boardForState } from './board';
import type { MissionDefinition } from './missions';
import { createInitialGameState, type GameState } from './state';
import { createScenarioTiles } from './scenarioLayouts';
import { seedHash, seededNumber } from './seededRandom';
import { SURVIVAL_RAIDS, SURVIVAL_VERSION, type SurvivalLayout } from './survivalTypes';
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
export function createSurvivalRun(seed: string): GameState {
  const canonical = normalizeSurvivalSeed(seed);
  if (!canonical) throw new Error('Use 1–32 letters, digits, hyphens or underscores for the seed.');
  const prefix = `${SURVIVAL_VERSION}:${canonical}:`;
  const layout = layouts[Math.floor(seededNumber(seedHash(prefix + 'layout'), 0) * layouts.length)];
  const state = createInitialGameState();
  state.tiles = createScenarioTiles(layout);
  state.board=boardForState(state);
  state.resources = { ...survivalMission.startingResources };
  state.survival = {
    version: SURVIVAL_VERSION,
    seed: canonical,
    extended:false,
    retired:false,
    taughtRoles:[],
    sectors:[],
    eventHistory:[],
    layout,
    streams: {
      parties: seedHash(prefix + 'parties'),
      upgrades: seedHash(prefix + 'upgrades'),
      events: seedHash(prefix + 'events'),
    },
    upgrades: [],
    claimedMilestones: [],
    pendingOffers: [],
  };
  return state;
}
