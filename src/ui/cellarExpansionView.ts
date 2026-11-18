import type { ModalView } from '../phaser/modalPresenter';
import { expansionOffers } from '../simulation/cellarExpansion';
import type { GameState } from '../simulation/state';
export function createExpansionView(state: GameState, id?: string): ModalView {
  const offers = expansionOffers(state), selected = offers.find(o => o.id === id);
  return {
    kind: 'planning', title: selected ? selected.label : 'Uncover another cellar', subtitle: selected ? 'Review footprint and exposure before spending.' : 'Two optional pockets · maximum board 24 × 24',
    body: selected ? [selected.description, `Footprint: ${selected.footprint.map(p => `${p.row},${p.col}`).join(' · ')}. Existing rooms and inhabitants stay in place. Every entry keeps an ordinary open route to the Box.`] : ['Staying in the original cellar costs nothing and remains a valid strategy. Pockets become available after raid 3. Each can be uncovered once; offers never reroll.', ...(offers.length ? [] : ['No unopened sectors are available at this preparation boundary.'])],
    buttonLabel: 'RETURN TO THE CELLAR', actions: selected ? [{ id: `sector:confirm:${selected.id}`, label: `UNCOVER · ${selected.cost} MATERIALS`, description: `+${selected.rumor} Rumor and a new announced entrance before the next raid.`, disabled: state.resources.materials < selected.cost }] : offers.map(o => ({ id: `sector:preview:${o.id}`, label: `PREVIEW ${o.label.toUpperCase()}`, description: o.description }))
  };
}
