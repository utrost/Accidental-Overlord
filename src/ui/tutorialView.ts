import { creatureDefinitions } from '../content/creatures';
import type { GameState } from '../simulation/state';
import type { HudMode } from './hudView';

export type TutorialView = {
  intro: string;
  line: string;
};

export type TutorialOptions = {
  compact?: boolean;
};

const NO_TUTORIAL: TutorialView = { intro: '', line: '' };

export function createTutorialView(state: GameState, _mode: HudMode, options: TutorialOptions = {}): TutorialView {
  if (state.phase !== 'preparing' || state.wave > 0) return NO_TUTORIAL;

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
