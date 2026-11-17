import { applyDocumentedFirstWaveRecipe } from './firstWaveRecipe';
import { runPlaytestWave } from './playtestHarness';
import {
  applyPostWaveDefenseUpgrade,
  applySecondPostWaveDefenseUpgrade,
  applyThirdPostWaveDefenseUpgrade,
} from './dogfoodFixtures';
import { createInitialGameState, type GameState } from './state';

export type DogfoodScenarioId = 'route-screen' | 'final-hold';

const DOGFOOD_SCENARIO_IDS = new Set<DogfoodScenarioId>(['route-screen', 'final-hold']);

export function resolveDogfoodScenarioId(search: string): DogfoodScenarioId | undefined {
  const value = new URLSearchParams(search).get('dogfood');
  return DOGFOOD_SCENARIO_IDS.has(value as DogfoodScenarioId) ? value as DogfoodScenarioId : undefined;
}

export function createDogfoodScenarioState(id: DogfoodScenarioId): GameState {
  const state = createInitialGameState();
  applyRequiredStep(applyDocumentedFirstWaveRecipe(state).steps.map(step => step.ok), 'first-wave recipe');

  const waveOne = runPlaytestWave(state);
  if (waveOne.phase !== 'wave-complete') throw new Error(`dogfood setup failed at wave 1: ${waveOne.phase}`);
  applyRequiredStep(applyPostWaveDefenseUpgrade(state).map(step => step.ok), 'wave-2 defense upgrade');

  const waveTwo = runPlaytestWave(state);
  if (waveTwo.phase !== 'wave-complete') throw new Error(`dogfood setup failed at wave 2: ${waveTwo.phase}`);
  applyRequiredStep(applySecondPostWaveDefenseUpgrade(state).map(step => step.ok), 'wave-3 scout upgrade');

  const waveThree = runPlaytestWave(state);
  if (waveThree.phase !== 'wave-complete') throw new Error(`dogfood setup failed at wave 3: ${waveThree.phase}`);
  if (id === 'route-screen') return state;

  applyThirdPostWaveDefenseUpgrade(state);
  const waveFour = runPlaytestWave(state);
  if (waveFour.phase !== 'wave-complete') throw new Error(`dogfood setup failed at wave 4: ${waveFour.phase}`);
  ensureOneFiredTrapForFinalHoldUi(state);
  return state;
}

function applyRequiredStep(results: boolean[], label: string): void {
  if (results.some(ok => !ok)) throw new Error(`dogfood setup failed during ${label}`);
}

function ensureOneFiredTrapForFinalHoldUi(state: GameState): void {
  const trap = state.traps.flat().find(item => item);
  if (trap) trap.usesRemaining = 0;
}
