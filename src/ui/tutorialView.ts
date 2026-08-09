import { creatureDefinitions } from '../content/creatures';
import { balance } from '../content/balance';
import type { GameState } from '../simulation/state';
import type { HudMode } from './hudView';

export type TutorialView = {
  line: string;
};

export function createTutorialView(state: GameState, _mode: HudMode): TutorialView {
  if (state.phase !== 'preparing' || state.wave > 0) return { line: '' };

  const ratCost = creatureDefinitions.rat.cost.loot ?? 0;
  if (state.creatures.length === 0 && state.resources.loot >= ratCost) {
    return {
      line: `Tutorial: You start with ${balance.initialResources.loot} Loot. Press R, then click a dug corridor tile to place a rat for ${ratCost} Loot. SPACE starts the wave.`,
    };
  }

  if (state.creatures.length > 0 && state.resources.materials < 2) {
    return {
      line: 'Tutorial: Need Materials for Guard/Trap/Rooms? Press D and click adjacent rock: -1 Loot, +2 Materials, +1 Rumor.',
    };
  }

  if (state.creatures.length > 0 && state.resources.materials >= 2 && state.guardZones.flat().every(zone => !zone) && state.traps.flat().every(trap => !trap)) {
    return {
      line: 'Tutorial: You have Materials. Press G for a Guard Zone or S for a Spike Trap, click a dug tile, then SPACE when ready.',
    };
  }

  return { line: '' };
}
