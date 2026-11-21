import { survivalContracts } from '../content/survivalContracts';
import { creatureDefinitions } from '../content/creatures';
import type { MissionDefinition } from '../simulation/missions';
import type { GameState } from '../simulation/state';
import type { HudMode } from './hudView';

export type TutorialView = {
  intro: string;
  line: string;
};

export type TutorialOptions = {
  compact?: boolean;
  mission?: MissionDefinition | null;
};

const NO_TUTORIAL: TutorialView = { intro: '', line: '' };

export function createTutorialView(state: GameState, _mode: HudMode, options: TutorialOptions = {}): TutorialView {
  if (state.phase !== 'preparing' || state.wave > 0) return NO_TUTORIAL;

  if (state.survival) return {intro:`${survivalContracts[state.survival.contract].label}: hold ${survivalContracts[state.survival.contract].raids} raids.`,line:'Build a defense, inspect the actual next party, and maintain between raids. MON/GOOSE slows a defended crossing; MON/FUNGUS plants a stationary Lair healer; choose an upgrade every three raids before the ending. PLAN shows this contract’s fixed constraints.'};
  if (options.mission?.id === 'root-cellar-allegedly') return createRootCellarOpeningTutorial(options);
  if (options.mission?.id === 'visible-wealth-was-a-mistake') return createVisibleWealthOpeningTutorial(options);
  if (options.mission?.id === 'suspicious-floor-technology') return createSuspiciousFloorOpeningTutorial(options);
  if (options.mission?.id === 'municipal-dungeon-rating') return createMunicipalRatingOpeningTutorial(options);
  if (options.mission?.id === 'door-with-aspirations') return createDoorAspirationsOpeningTutorial(options);
  if(options.mission?.id==='special-delivery')return {intro:'Special delivery: protect BOTH crates.',line:'Both crates must survive three waves. Alternate Fighters take the short delivery branch. Wet floor halves walking for everyone; use dry posts and inspect the incoming party.'};
  if (options.mission?.id === 'known-nuisance') return createKnownNuisanceOpeningTutorial(options);

  const ratCost = creatureDefinitions.rat.cost.loot ?? 0;
  if (state.creatures.length === 0 && state.resources.loot >= ratCost) {
    return NO_TUTORIAL;
  }

  if (state.creatures.length > 0 && state.resources.materials < 2) {
    return {
      intro: '',
      line: options.compact
        ? 'Tutorial: Need Materials for Guard/Trap/Rooms? Tap DIG and tap adjacent rock: -1 Loot, +2 Materials, +1 Rumor.'
        : 'Tutorial: Need Materials for Guard/Trap/Rooms? Press D and click adjacent rock: -1 Loot, +2 Materials, +1 Rumor.',
    };
  }

  if (state.creatures.length > 0 && state.resources.materials >= 2 && state.guardZones.flat().every(zone => !zone) && state.traps.flat().every(trap => !trap)) {
    return {
      intro: '',
      line: options.compact
        ? 'Tutorial: You have Materials. Tap GUARD or TRAP, tap a dug tile, then WAVE when ready.'
        : 'Tutorial: You have Materials. Press G for a Guard Zone or S for a Spike Trap, click a dug tile, then SPACE when ready.',
    };
  }

  return NO_TUTORIAL;
}

function createRootCellarOpeningTutorial(options: TutorialOptions): TutorialView {
  return {
    intro: 'Mission 1: Root Cellar, Allegedly.',
    line: options.compact
      ? 'Tutorial: Tap DIG to shape the route, tap MON/RAT on the corridor, then WAVE twice for the first confused Fighter.'
      : 'Tutorial: Dig a short route, station one rat, then start the first confused Fighter wave.',
  };
}

function createVisibleWealthOpeningTutorial(options: TutorialOptions): TutorialView {
  return {
    intro: 'Mission 2: Visible Wealth Was A Mistake.',
    line: options.compact
      ? 'Tutorial: Tap TRES for one reachable Treasury, then tap MON/RAT on the thief route. WAVE only after the shiny mistake has teeth.'
      : 'Tutorial: Build one reachable Treasury, then station a rat where thieves must pass. The shiny box is budget and bait.',
  };
}

function createSuspiciousFloorOpeningTutorial(options: TutorialOptions): TutorialView {
  return {
    intro: 'Mission 3: Suspicious Floor Technology.',
    line: options.compact
      ? 'Tutorial: Tap BUILD/TRAP on the route, tap MON/RAT nearby, then WAVE. After FIRED, tap the trap and REARM before Scouts arrive.'
      : 'Tutorial: Arm one Spike Trap on the route, station a rat nearby, and save Materials to rearm after the floor explains itself.',
  };
}

function createMunicipalRatingOpeningTutorial(options: TutorialOptions): TutorialView {
  return {
    intro: 'Mission 4: Municipal Dungeon Rating.',
    line: options.compact
      ? 'Tutorial: Tap BUILD/GUARD or BUILD/TRAP to create evidence, tap MON/RAT on the exit route, then stop Inspectors before paperwork escapes.'
      : 'Tutorial: Build one suspicious Guard Zone or trap as evidence, station rats on the exit route, and stop Inspectors after they file paperwork.',
  };
}

function createDoorAspirationsOpeningTutorial(options: TutorialOptions): TutorialView {
  return {
    intro: 'Mission 5: Door With Aspirations.',
    line: options.compact
      ? 'Tutorial: Tap BUILD/DOOR on a redundant corridor, tap MON/RAT near the delayed route, then WAVE. Doors buy time; they do not solve doors.'
      : 'Tutorial: Build one Door on a redundant corridor to buy time, but remember thieves and veteran fighters can open rural architecture.',
  };
}

function createKnownNuisanceOpeningTutorial(options: TutorialOptions): TutorialView {
  return {
    intro: 'Mission 6: Known Nuisance.',
    line: options.compact
      ? 'Tutorial: Finale: use TRES, TRAP, DOOR, GUARD, and MON/RAT together. Keep evidence and loot guarded before WAVE.'
      : 'Tutorial: This is the Chapter 1 finale. Build one budget, one delay, one trap, and one guarded exit before everyone arrives with opinions.',
  };
}
