import { creatureDefinitions } from '../content/creatures';
import { balance } from '../content/balance';
import type { GameState } from '../simulation/state';
import type { HudMode } from './hudView';

export type TutorialView = {
  intro: string;
  line: string;
};

const FARMER_INTRO = 'Intro: Last night a hero broke into your root cellar. You defended yourself. Now more are coming. Protect the turnips at all costs.';
const NO_TUTORIAL: TutorialView = { intro: '', line: '' };

export function createTutorialView(state: GameState, _mode: HudMode): TutorialView {
  if (state.phase !== 'preparing' || state.wave > 0) return NO_TUTORIAL;

  const ratCost = creatureDefinitions.rat.cost.loot ?? 0;
  if (state.creatures.length === 0 && state.resources.loot >= ratCost) {
    return {
      intro: FARMER_INTRO,
      line: `Tutorial: You start with ${balance.initialResources.loot} Loot. Press R, then click a dug corridor tile to place a rat for ${ratCost} Loot. SPACE starts the wave.`,
    };
  }

  if (state.creatures.length > 0 && state.resources.materials < 2) {
    return {
      intro: '',
      line: 'Tutorial: Need Materials for Guard/Trap/Rooms? Press D and click adjacent rock: -1 Loot, +2 Materials, +1 Rumor.',
    };
  }

  if (state.creatures.length > 0 && state.resources.materials >= 2 && state.guardZones.flat().every(zone => !zone) && state.traps.flat().every(trap => !trap)) {
    return {
      intro: '',
      line: 'Tutorial: You have Materials. Press G for a Guard Zone or S for a Spike Trap, click a dug tile, then SPACE when ready.',
    };
  }

  return NO_TUTORIAL;
}
