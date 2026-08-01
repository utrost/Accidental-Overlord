import { HEART, HERO_ENTRY, getNearestReachableTreasuryTarget, type GridPoint, type HeroKind } from '../gameLogic';
import type { GameState, HeroState } from './state';

export function resolveSpawnObjective(state: Pick<GameState, 'tiles' | 'rooms'>, heroKind: HeroKind): GridPoint {
  if (heroKind === 'thief') return getNearestReachableTreasuryTarget(state.tiles, state.rooms) ?? HEART;
  return HEART;
}

export function resolveActiveHeroObjective(_state: GameState, hero: HeroState): GridPoint {
  if (hero.kind === 'thief' && hero.escaping) return HERO_ENTRY;
  return hero.objective;
}
