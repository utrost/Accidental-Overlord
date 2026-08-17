import { ROOM_MATERIAL_COST } from '../gameLogic';
import { trapDefinitions } from '../content/traps';
import type { GameState } from '../simulation/state';

export type MicroTutorialView = {
  title: string;
  steps: string[];
};

export type MicroTutorialOptions = {
  compact?: boolean;
};

const EMPTY_MICRO_TUTORIAL: MicroTutorialView = { title: '', steps: [] };
const SPIKE_TRAP_COST = trapDefinitions['spike-trap'].materialCost;

export function createMicroTutorialView(state: GameState, options: MicroTutorialOptions = {}): MicroTutorialView {
  if (state.phase !== 'wave-complete') return EMPTY_MICRO_TUTORIAL;

  if (state.wave === 1) return createWaveTwoDepthTutorial(state, options);
  if (state.wave === 2) return createScoutCounterplayTutorial(options);
  if (state.wave === 3) return createRouteScreenTutorial(options);
  if (state.wave === 4) return createFinalHoldTutorial(options);

  return EMPTY_MICRO_TUTORIAL;
}

function createWaveTwoDepthTutorial(state: GameState, options: MicroTutorialOptions): MicroTutorialView {
  const lairCost = ROOM_MATERIAL_COST.lair;
  const planCost = lairCost + SPIKE_TRAP_COST;
  const steps = options.compact
    ? [
        '1. Tap DIG and carve one side spur off the Turnip route for +2 Materials.',
        `2. Tap LAIR, then spend ${lairCost} Materials on a connected Lair tile.`,
        `3. Tap TRAP and spend ${SPIKE_TRAP_COST} Materials on a Spike Trap before buying every rat you can afford.`,
      ]
    : [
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

function createScoutCounterplayTutorial(options: MicroTutorialOptions): MicroTutorialView {
  return {
    title: 'Next prep: prepare for Scouts',
    steps: options.compact
      ? [
          '1. Tap TRAP on fired Spike Traps to rearm them before starting wave 3.',
          '2. Tap GUARD near the trap approach so rats answer Scouts before they disarm everything.',
          '3. Tap LAIR if replacement rats have no open bed.',
        ]
      : [
          '1. Press S on fired Spike Traps to rearm them before starting wave 3.',
          '2. Press G near the trap approach so rats answer Scouts before they disarm everything.',
          '3. Add another connected Lair bed if replacement rats have no open bed.',
        ],
  };
}

function createRouteScreenTutorial(options: MicroTutorialOptions): MicroTutorialView {
  return {
    title: 'Next prep: make a sacrificial route screen',
    steps: options.compact
      ? [
          '1. Tap INFO/PAN and inspect the main Turnip route; use Tile actions to find RAT/GUARD approach spots.',
          '2. Tap DIG for a short bend or side pocket, then tap RAT directly on that approach.',
          '3. Tap GUARD if the route tile offers it; the screen works best with home territory.',
        ]
      : [
          '1. Press P and hover the main Turnip route; use Tile actions to find RAT/GUARD approach spots.',
          '2. Press D for a short bend or side pocket, then R to station rats directly on that approach.',
          '3. Press G if the route tile offers GUARD; the screen works best with home territory.',
        ],
  };
}

function createFinalHoldTutorial(options: MicroTutorialOptions): MicroTutorialView {
  return {
    title: 'Next prep: final hold checklist',
    steps: options.compact
      ? [
          '1. Tap TRAP on fired traps, or use Tile actions: REARM, before WAVE.',
          '2. Tap DIG/LAIR to add connected Lair depth if Tile actions offers LAIR on dug side tiles.',
          '3. Tap RAT for fresh rats on the Turnip route; tap WAVE twice only after screen and traps are ready.',
        ]
      : [
          '1. Press S on fired traps, or use Tile actions: REARM, before SPACE.',
          '2. Press D/L to add connected Lair depth if Tile actions offers LAIR on dug side tiles.',
          '3. Press R for fresh rats on the Turnip route; start only after the screen and traps are ready.',
        ],
  };
}
