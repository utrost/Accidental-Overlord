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
    'Hint: Wave 4 rewards a sacrificial route screen — use Tile actions to find RAT/GUARD spots on the main approach, not only distant rooms.',
  ],
  [
    4,
    'Hint: Final hold — use Tile actions: REARM/RAT/LAIR, then start only after traps, route screen, and beds are ready.',
  ],
]);

export function createDefenseGuidanceView(state: GameState): string {
  if (state.phase !== 'wave-complete') return '';
  return DEFENSE_GUIDANCE_BY_COMPLETED_WAVE.get(state.wave) ?? '';
}
