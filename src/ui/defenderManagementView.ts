import type { ModalView } from '../phaser/modalPresenter';
import type { GameState } from '../simulation/state';
import type { GridPoint } from '../gameLogic';
import { creatureDefinitions } from '../content/creatures';
import { createEntityInspectionLines } from './entityInspectionView';
export function createDefenderManagementView(state: GameState, destination?: GridPoint, id?: string): ModalView {
  const preparing = Boolean(state.survival && ['preparing', 'wave-complete'].includes(state.phase));
  const creature = state.creatures.find(c => c.id === id);
  const name = (c: typeof state.creatures[number]) => `${creatureDefinitions[c.kind].label} · ${c.row},${c.col} · ${c.hp} HP`;
  return {
    kind: 'planning', title: creature ? 'Manage this defender' : 'Defender posts', subtitle: destination ? `Chosen destination: ${destination.row},${destination.col}` : 'LOOK at a destination tile before opening PLAN', body: [
      'Between raids you may move a defender along an open corridor or dismiss it. Moving preserves HP, cooldown and remaining support; dismissal gives no refund. Reposting chooses a new Guard Zone; Goose territory follows its new post. Fungus needs a Lair destination.',
      ...(creature ? createEntityInspectionLines(state, creature) : state.creatures.length ? ['Choose a defender to review its move and dismissal actions.'] : ['No defenders are stationed.']),
    ], buttonLabel: 'RETURN TO THE CELLAR', actions: creature ? [{ id: `defender:repost:${creature.id}:${destination?.row ?? -1}:${destination?.col ?? -1}`, label: 'MOVE TO CHOSEN DESTINATION', disabled: !destination || !preparing }, { id: `defender:dismiss:${creature.id}`, label: 'DISMISS THIS DEFENDER…', disabled: !preparing }] : state.creatures.map(c => ({ id: `defender:select:${c.id}`, label: name(c) }))
  };
}
