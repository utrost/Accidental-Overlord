import { creatureDefinitions } from '../content/creatures';
import { balance } from '../content/balance';
import type { GameState } from '../simulation/state';
import type { HudMode } from './hudView';

export type TutorialView = {
  intro: string;
  line: string;
};

export type TutorialOptions = {
  compact?: boolean;
};

const FARMER_INTRO = 'Intro: Last night a hero broke into your root cellar. You defended yourself. Now more are coming. Protect the turnips at all costs.';
const NO_TUTORIAL: TutorialView = { intro: '', line: '' };

export function createTutorialView(state: GameState, _mode: HudMode, options: TutorialOptions = {}): TutorialView {
  if (state.phase !== 'preparing' || state.wave > 0) return NO_TUTORIAL;

  const ratCost = creatureDefinitions.rat.cost.loot ?? 0;
  if (state.creatures.length === 0 && state.resources.loot >= ratCost) {
    return {
      intro: FARMER_INTRO,
      line: options.compact
        ? `Tutorial: You start with ${balance.initialResources.loot} Loot. Tap RAT, then tap a dug corridor tile to place a rat for ${ratCost} Loot. Tap WAVE when ready.`
        : `Tutorial: You start with ${balance.initialResources.loot} Loot. Press R, then click a dug corridor tile to place a rat for ${ratCost} Loot. SPACE starts the wave.`,
    };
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
