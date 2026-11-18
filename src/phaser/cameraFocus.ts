import { boxPoint } from '../simulation/board';
import { manhattanDistance } from '../gameLogic';
import type { GameState } from '../simulation/state';

/** Stable explicit follow target: an engagement, then the intruder nearest the Box. */
export function chooseCameraFocus(state: GameState, previousId?: string) {
  const engaged = state.heroes.filter(hero => state.creatures.some(creature => manhattanDistance(hero, creature) <= 1));
  const candidates = engaged.length ? engaged : state.heroes;
  const previous = candidates.find(actor => actor.id === previousId);
  if (previous) return previous;
  if (candidates.length) return [...candidates].sort((a,b) => manhattanDistance(a, boxPoint(state)) - manhattanDistance(b, boxPoint(state)) || a.id.localeCompare(b.id))[0];
  return state.creatures.find(actor => actor.id === previousId) ?? state.creatures[0];
}
