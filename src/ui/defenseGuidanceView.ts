import type { GameState } from '../simulation/state';

const DEFENSE_GUIDANCE_BY_COMPLETED_WAVE = new Map<number, string>([
  [
    1,
    'Hint: Wave 2 needs depth — dig a small side spur, add a Lair bed, then place traps before spending all Loot on rats.',
  ],
  [
    2,
    'Hint: Wave 3 can bring Scouts — guard trap approaches and add another Lair so replacement rats fit.',
  ],
  [
    3,
    'Hint: Wave 4 rewards a sacrificial route screen — place rats on the main approach, not only in distant side rooms.',
  ],
  [
    4,
    'Hint: Final hold — rearm fired traps, add late Lair depth, and station fresh rats near the Turnip route before SPACE.',
  ],
]);

export function createDefenseGuidanceView(state: GameState): string {
  if (state.phase !== 'wave-complete') return '';
  return DEFENSE_GUIDANCE_BY_COMPLETED_WAVE.get(state.wave) ?? '';
}
