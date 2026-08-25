import type { GameState } from '../simulation/state';

const DEFENSE_GUIDANCE_BY_COMPLETED_WAVE = new Map<number, string>([
  [
    1,
    'Hint: Lesson 2 is digging — carve one adjacent rock before spending, so Materials feel earned instead of mysterious.',
  ],
  [
    2,
    'Hint: Lesson 3 is Treasury bait — build one reachable Treasury and keep a rat near the route before the Thief arrives.',
  ],
  [
    3,
    'Hint: Lesson 4 is Lair support — add one connected Lair bed so defenders can be replaced reliably.',
  ],
  [
    4,
    'Hint: Lesson 5 is Trap vs Scout — arm one obvious Spike Trap and keep a defender close enough to punish the Scout.',
  ],
  [
    5,
    'Hint: Lesson 6 is Doors — use one redundant closed Door as a delay or redirect, not as the only path to the Turnip Box.',
  ],
  [
    6,
    'Hint: Lesson 7 is paperwork — Inspectors care about rooms, traps, and Guard Zones, so be ready to stop the escape after evidence is filed.',
  ],
]);

export function createDefenseGuidanceView(state: GameState): string {
  if (state.phase !== 'wave-complete') return '';
  return DEFENSE_GUIDANCE_BY_COMPLETED_WAVE.get(state.wave) ?? '';
}
