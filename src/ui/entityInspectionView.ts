import { creatureDefinitions } from '../content/creatures';
import { heroDefinitions } from '../content/heroes';
import { manhattanDistance, type GridPoint } from '../gameLogic';
import { shouldCreatureReturnHome, shouldRatEngageHero } from '../simulation/entityRules';
import type { CreatureState, GameState, HeroState } from '../simulation/state';
import { createHeroIntentView } from './heroIntentView';

export function creatureActivity(state: GameState, creature: CreatureState): 'engaged' | 'returning' | 'idle' {
  if (state.heroes.some(hero => shouldRatEngageHero(creature, hero))) return 'engaged';
  return shouldCreatureReturnHome(creature) ? 'returning' : 'idle';
}
export function heroHealthMaximum(state: GameState, hero: HeroState): number {
  const definition = heroDefinitions[hero.kind];
  return definition.hp + state.wave * definition.hpPerWave;
}
export function createEntityInspectionLines(state: GameState, point: GridPoint): string[] {
  const heroes = state.heroes.filter(hero => manhattanDistance(hero, point) === 0).map(hero => {
    const label = heroDefinitions[hero.kind].label;
    const intent = hero.escaping ? hero.kind === 'fighter' ? 'Fleeing to the entrance'
      : hero.kind === 'thief' ? `Escaping with ${hero.stolenLoot ?? 0} Loot`
        : hero.kind === 'inspector' ? 'Escaping with filed paperwork' : 'Escaping with trap notes'
      : state.creatures.some(creature => manhattanDistance(creature, hero) <= 1) ? `Fighting a defender; next ${createHeroIntentView(hero).intent}`
        : `Heading for ${createHeroIntentView(hero).intent}`;
    return `${label} · ${Math.max(0, hero.hp)}/${heroHealthMaximum(state, hero)} HP · ${intent}.`;
  });
  const creatures = state.creatures.filter(c => manhattanDistance(c, point) === 0).map(c => {
    const def = creatureDefinitions[c.kind], activity = creatureActivity(state, c);
    return `${def.label} · ${Math.max(0, c.hp)}/${def.hp} HP · ${activity === 'engaged' ? 'Engaging an intruder' : activity === 'returning' ? 'Returning to guard post' : c.home ? 'Holding guard territory' : 'Idle; defends nearby tiles'}.`;
  });
  return [...heroes, ...creatures];
}
