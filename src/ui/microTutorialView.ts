import type { MissionDefinition } from '../simulation/missions';
import type { GameState } from '../simulation/state';

export type MicroTutorialView = {
  title: string;
  steps: string[];
};

export type MicroTutorialOptions = {
  compact?: boolean;
  mission?: MissionDefinition | null;
};

const EMPTY_MICRO_TUTORIAL: MicroTutorialView = { title: '', steps: [] };

export function createMicroTutorialView(state: GameState, options: MicroTutorialOptions = {}): MicroTutorialView {
  // Focused missions provide their own maintenance guidance; prologue unlock lessons do not apply.
  if (options.mission && options.mission.wavePlan.kind !== 'tutorial-prologue') return EMPTY_MICRO_TUTORIAL;
  if (state.phase !== 'wave-complete') return EMPTY_MICRO_TUTORIAL;

  if (state.wave === 1) return createDiggingMaterialsTutorial(options);
  if (state.wave === 2) return createTreasuryThiefTutorial(options);
  if (state.wave === 3) return createLairSupportTutorial(options);
  if (state.wave === 4) return createTrapScoutTutorial(options);
  if (state.wave === 5) return createDoorDelayTutorial(options);
  if (state.wave === 6) return createInspectorEvidenceTutorial(options);

  return EMPTY_MICRO_TUTORIAL;
}

function createDiggingMaterialsTutorial(options: MicroTutorialOptions): MicroTutorialView {
  return {
    title: 'Next prep: learn digging for Materials',
    steps: options.compact
      ? [
          '1. Tap DIG and carve one adjacent rock tile off the existing corridor.',
          '2. Watch Loot drop by 1, Materials rise by 2, and Rumor rise by 1.',
          '3. Tap WAVE twice only after you can explain what changed.',
        ]
      : [
          '1. Press D and dig one adjacent rock tile off the existing corridor.',
          '2. Watch Loot drop by 1, Materials rise by 2, and Rumor rise by 1.',
          '3. Press SPACE twice only after you can explain what changed.',
        ],
  };
}

function createTreasuryThiefTutorial(options: MicroTutorialOptions): MicroTutorialView {
  return {
    title: 'Next prep: show the Thief one shiny mistake',
    steps: options.compact
      ? [
          '1. Tap TRES and build one reachable Treasury on a defended dug side tile.',
          '2. Keep Loot bait small; this lesson is about what a Thief targets, not getting rich.',
          '3. Tap WAVE twice and watch whether the Thief steals, flees, or gets stopped.',
        ]
      : [
          '1. Press T and build one reachable Treasury on a defended dug side tile.',
          '2. Keep Loot bait small; this lesson is about what a Thief targets, not getting rich.',
          '3. Press SPACE twice and watch whether the Thief steals, flees, or gets stopped.',
        ],
  };
}

function createLairSupportTutorial(options: MicroTutorialOptions): MicroTutorialView {
  return {
    title: 'Next prep: make defenders replaceable',
    steps: options.compact
      ? [
          '1. Tap LAIR and add one connected Lair bed near the defended route.',
          '2. Tap RAT only if the Lair summary says there is an open rat bed.',
          '3. The next wave is two Fighters; learn whether support beats clutter.',
        ]
      : [
          '1. Press L and add one connected Lair bed near the defended route.',
          '2. Press R only if the Lair summary says there is an open rat bed.',
          '3. The next wave is two Fighters; learn whether support beats clutter.',
        ],
  };
}

function createTrapScoutTutorial(options: MicroTutorialOptions): MicroTutorialView {
  return {
    title: 'Next prep: make the Scout reveal trap counterplay',
    steps: options.compact
      ? [
          '1. Tap TRAP and arm one reachable Spike Trap on the obvious route.',
          '2. Put a rat or Guard Zone close enough that the Scout is not just a free disarm.',
          '3. Tap WAVE twice and watch for DISARM, FIRED, or REARM cues.',
        ]
      : [
          '1. Press S and arm one reachable Spike Trap on the obvious route.',
          '2. Put a rat or Guard Zone close enough that the Scout is not just a free disarm.',
          '3. Start wave 5 and watch for DISARM, FIRED, or REARM cues.',
        ],
  };
}

function createDoorDelayTutorial(options: MicroTutorialOptions): MicroTutorialView {
  return {
    title: 'Next prep: make one Door a delay',
    steps: options.compact
      ? [
          '1. Tap DOOR and place one Door on a redundant plain corridor, never the only Turnip path.',
          '2. Use the preview: it should say the Turnip route stays reachable.',
          '3. Tap WAVE twice and watch the veteran Fighter open or route around it.',
        ]
      : [
          '1. Press B and place one Door on a redundant plain corridor, never the only Turnip path.',
          '2. Use the preview: it should say the Turnip route stays reachable.',
          '3. Start wave 6 and watch the veteran Fighter open or route around it.',
        ],
  };
}

function createInspectorEvidenceTutorial(options: MicroTutorialOptions): MicroTutorialView {
  return {
    title: 'Next prep: prepare for paperwork',
    steps: options.compact
      ? [
          '1. Tap existing rooms, traps, and Guard Zones to read Inspector evidence.',
          '2. Tap RAT or GUARD on the exit route, because filed paperwork still must escape.',
          '3. Tap WAVE twice and stop the Inspector before the citation becomes village Rumor.',
        ]
      : [
          '1. Inspect rooms, traps, and Guard Zones as evidence the Inspector can file.',
          '2. Put at least one defender on the exit route, because filed paperwork still must escape.',
          '3. Start wave 7 and stop the Inspector before the citation becomes village Rumor.',
        ],
  };
}
