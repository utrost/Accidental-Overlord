import { createWavePlan, type WavePlan } from '../gameLogic';

export type FiveWaveScenarioLabel =
  | 'setup'
  | 'first thief pressure'
  | 'combined specialist pressure'
  | 'climax pressure'
  | 'final hold';

export type FiveWaveScenarioPressure = {
  rumor: number;
  reachableTreasuryCount: number;
  reachableArmedTrapCount: number;
};

export type FiveWaveScenarioStep = {
  wave: number;
  label: FiveWaveScenarioLabel;
  pressure: FiveWaveScenarioPressure;
  plan: WavePlan;
};

export type FiveWaveScenarioContract = {
  steps: FiveWaveScenarioStep[];
  eliteDecision: 'defer-boss-until-five-wave-contract-is-playable';
};

const stepInputs: Array<{ wave: number; label: FiveWaveScenarioLabel; pressure: FiveWaveScenarioPressure }> = [
  { wave: 1, label: 'setup', pressure: { rumor: 0, reachableTreasuryCount: 0, reachableArmedTrapCount: 0 } },
  { wave: 2, label: 'first thief pressure', pressure: { rumor: 5, reachableTreasuryCount: 1, reachableArmedTrapCount: 0 } },
  { wave: 3, label: 'combined specialist pressure', pressure: { rumor: 10, reachableTreasuryCount: 1, reachableArmedTrapCount: 1 } },
  { wave: 4, label: 'climax pressure', pressure: { rumor: 15, reachableTreasuryCount: 2, reachableArmedTrapCount: 1 } },
  { wave: 5, label: 'final hold', pressure: { rumor: 20, reachableTreasuryCount: 2, reachableArmedTrapCount: 2 } },
];

export function createFiveWaveScenarioContract(): FiveWaveScenarioContract {
  return {
    eliteDecision: 'defer-boss-until-five-wave-contract-is-playable',
    steps: stepInputs.map(step => ({
      ...step,
      plan: createWavePlan(
        step.wave,
        step.pressure.rumor,
        step.pressure.reachableTreasuryCount,
        step.pressure.reachableArmedTrapCount,
        0,
      ),
    })),
  };
}
