import {defenderName,defenderRecord} from './cellarCharacters';
import { supportBudgetLabel } from './supportBudgetView';
import { heroMaximum } from '../simulation/territorialSupport';
import { chooseFungusTarget } from '../simulation/fungusTender';
import { isolatedGuardDamageBonus, runUpgradeEffect, effectiveCreature } from '../simulation/effectiveRules';
import { heroDefinitions } from '../content/heroes';
import { manhattanDistance, type GridPoint } from '../gameLogic';
import { getNextCreatureStepToward, shouldCreatureReturnHome, shouldRatEngageHero } from '../simulation/entityRules';
import type { CreatureState, GameState, HeroState } from '../simulation/state';
import { createHeroIntentView } from './heroIntentView';

export function creatureActivity(state: GameState, creature: CreatureState): 'engaged' | 'returning' | 'blocked' | 'idle' {
  if (state.heroes.some(hero => shouldRatEngageHero(creature, hero))) return 'engaged';
  if (!shouldCreatureReturnHome(creature)) return 'idle';
  return getNextCreatureStepToward(state, creature, creature.home!) ? 'returning' : 'blocked';
}
export function heroHealthMaximum(state: GameState, hero: HeroState): number {
  return heroMaximum(state, hero);
}
export function createHeroInspectionLine(state: GameState, hero: HeroState): string {
    const status=(hero.slowRemaining??0)>0?` · Slowed ${hero.slowRemaining!.toFixed(1)}s`:(hero.slowImmunity??0)>0?` · Honk immunity ${hero.slowImmunity!.toFixed(1)}s`:'';
    const label = heroDefinitions[hero.kind].label;
    const intent = hero.escaping ? hero.kind === 'fighter' ? 'Fleeing to the entrance'
      : hero.kind === 'thief' ? `Escaping with ${hero.stolenLoot ?? 0} Loot`
        : hero.kind === 'inspector' ? 'Escaping with filed paperwork' : 'Escaping with trap notes'
      : state.creatures.some(creature => manhattanDistance(creature, hero) <= 1) ? `Fighting a defender; next ${createHeroIntentView(hero,state).intent}`
        : `Heading for ${createHeroIntentView(hero,state).intent}`;
    if(hero.kind==='shieldbearer')return `${label} · ${hero.hp}/${heroHealthMaximum(state,hero)} HP · facing ${hero.facing?.row===1?'south':hero.facing?.row===-1?'north':hero.facing?.col===-1?'west':'east'}. Front melee −1 (minimum 1), adjacent allies included; side/rear, same-cell and traps bypass. ${intent}.`;
    if(hero.kind==='priest') return `${label} · ${Math.max(0,hero.hp)}/${heroHealthMaximum(state,hero)} HP${status} · ${hero.supportRemaining??0}/6 healing left · range 2, interrupted by adjacent defenders; cannot heal priests. Advances to the Box when no patient is available.`;
    return `${label} · ${Math.max(0, hero.hp)}/${heroHealthMaximum(state, hero)} HP${status} · ${intent}.`;
}
export function createCreatureInspectionLine(state: GameState, c: CreatureState): string {
    const def = effectiveCreature(state,c.kind), activity = creatureActivity(state, c);
    if(c.kind==='goose') return `${def.label} · ${Math.max(0,c.hp)}/${def.hp} HP · Fixed territory, open-path range 2 · ${supportBudgetLabel(state,c)} · 1s half movement, 2s immunity; no melee. ${state.phase!=='wave-active'?'Refills at raid start.':!c.supportRemaining?'Depleted until next raid.':'Pair with damage defenders at this crossing.'}`;
    if (c.kind === 'fungus') {
      const target=chooseFungusTarget(state,c);
      const intent=state.phase!=='wave-active'?'Resting; refills at raid start':!c.supportRemaining?'Depleted until next raid':target?`Tending ${effectiveCreature(state,target.kind).label} at ${target.row},${target.col}`:'Waiting for an injured reachable defender';
      return `${def.label} · ${Math.max(0,c.hp)}/${def.hp} HP · Stationary healer, range 2 along open paths${runUpgradeEffect(state,'fungusLairRange') ? ', or 3 through connected Lairs' : ''} · ${supportBudgetLabel(state,c)} · ${intent}.`;
    }
    return `${def.label} · ${Math.max(0, c.hp)}/${def.hp} HP · ${activity === 'engaged' ? 'Engaging an intruder' : activity === 'returning' ? 'Returning to guard post' : activity === 'blocked' ? 'Home route blocked; ready to defend here' : c.home ? 'Holding guard territory' : 'Idle; defends nearby tiles'}.${isolatedGuardDamageBonus(state,c) ? ` Lone watch active: +${isolatedGuardDamageBonus(state,c)} damage inside this isolated assigned territory.` : ''}`;
}
export function createEntityInspectionLines(state: GameState, point: GridPoint): string[] {
  return [
    ...state.heroes.filter(hero => manhattanDistance(hero, point) === 0).map(hero => createHeroInspectionLine(state, hero)),
    ...state.creatures.filter(c => manhattanDistance(c, point) === 0).map(c => `${createCreatureInspectionLine(state,c)} ${defenderName(state,c)}. ${defenderRecord(state,c.id)}`),
  ];
}
