import { ROOM_MATERIAL_COST } from '../gameLogic';
import { trapDefinitions } from '../content/traps';
import type { GameState } from '../simulation/state';

export type MicroTutorialView = {
  title: string;
  steps: string[];
};

const EMPTY_MICRO_TUTORIAL: MicroTutorialView = { title: '', steps: [] };
const SPIKE_TRAP_COST = trapDefinitions['spike-trap'].materialCost;

export function createMicroTutorialView(state: GameState): MicroTutorialView {
  if (state.phase !== 'wave-complete') return EMPTY_MICRO_TUTORIAL;

  if (state.wave === 1) return createWaveTwoDepthTutorial(state);
  if (state.wave === 2) return createScoutCounterplayTutorial();
  if (state.wave === 3) return createRouteScreenTutorial();
  if (state.wave === 4) return createFinalHoldTutorial();

  return EMPTY_MICRO_TUTORIAL;
}

function createWaveTwoDepthTutorial(state: GameState): MicroTutorialView {
  const lairCost = ROOM_MATERIAL_COST.lair;
  const planCost = lairCost + SPIKE_TRAP_COST;
  const steps = [
    '1. Press D and dig one side spur off the Turnip route for +2 Materials.',
    `2. Press L and spend ${lairCost} Materials on a Lair tile connected to the new spur.`,
    `3. Press S and spend ${SPIKE_TRAP_COST} Materials on a Spike Trap before buying every rat you can afford.`,
  ];

  if (state.resources.materials < planCost) {
    steps.push(`Materials are tight: dig before building so the Lair + Spike Trap plan reaches ${planCost} Materials.`);
  }

  return {
    title: 'Next prep: build wave-2 depth',
    steps,
  };
}

function createScoutCounterplayTutorial(): MicroTutorialView {
  return {
    title: 'Next prep: prepare for Scouts',
    steps: [
      '1. Press S on fired Spike Traps to rearm them before starting wave 3.',
      '2. Press G near the trap approach so rats answer Scouts before they disarm everything.',
      '3. Add another connected Lair bed if replacement rats have no open bed.',
    ],
  };
}

function createRouteScreenTutorial(): MicroTutorialView {
  return {
    title: 'Next prep: make a sacrificial route screen',
    steps: [
      '1. Press D to add a short bend or side pocket on the main Turnip route.',
      '2. Press R to station rats on that approach, not only in distant rooms.',
      '3. Press G if possible so the screen has a home territory instead of wandering loose.',
    ],
  };
}

function createFinalHoldTutorial(): MicroTutorialView {
  return {
    title: 'Next prep: final hold checklist',
    steps: [
      '1. Rearm every fired Spike Trap before SPACE.',
      '2. Spend late Materials on connected Lair depth so replacement rats fit.',
      '3. Place fresh rats near the Turnip route; wave 5 is about delaying long enough, not looking rich.',
    ],
  };
}
