import {trapModuleRules} from '../simulation/trapModules';
import { createSurvivalRaidPlan } from '../simulation/survivalPlanner';
import { boxPoint, primaryEntry } from '../simulation/board';
import { effectiveCapacity, effectiveCreature, effectiveRoomCost, effectiveTrap, effectiveDigMaterials } from '../simulation/effectiveRules';
import { heroDefinitions } from '../content/heroes';
import { shouldRatEngageHero, findHeroPath } from '../simulation/entityRules';
import { resolveSpawnObjective } from '../simulation/objectives';
import { createNextWavePlan } from '../simulation/wavePlanning';
import { resolveRunUnlockedActions, type MissionDefinition } from '../simulation/missions';
import type { GameState } from '../simulation/state';
import { DOOR_MATERIAL_COST } from '../simulation/placement';

export function createPreparationPlan(state: GameState, mission: MissionDefinition) {
  const next = { ...state, wave: state.wave+1 };
  const party = createNextWavePlan(state, mission);
  const entry=state.survival?createSurvivalRaidPlan(state).entry:primaryEntry(state);
  const groups = party.heroKinds.map((kind,index)=>({kind,target:resolveSpawnObjective(next,kind,entry,index)}));
  const routes = groups.filter((g,index)=>groups.findIndex(x=>x.kind===g.kind&&x.target.row===g.target.row&&x.target.col===g.target.col)===index).map(({kind,target}) => {
    const path = findHeroPath(next, { kind }, entry, target);
    const coverage = path.map(point => state.creatures.some(creature => shouldRatEngageHero(creature, { ...point, id:'preview',kind,hp:1,progress:0,objective:target }))
      || (kind !== 'scout' && (state.traps[point.row]?.[point.col]?.usesRemaining ?? 0)>0));
    const covered = coverage.filter(Boolean).length;
    const firstGap = path.find((_,index) => index>0 && !coverage[index]);
    const objective = state.delivery && target.row===state.delivery.at.row && target.col===state.delivery.at.col ? 'Delivery crate' : kind === 'fighter' || kind==='priest' || (target.row===boxPoint(state).row && target.col===boxPoint(state).col) ? 'Turnip Box' : kind==='thief' ? 'Treasury' : kind==='scout' ? 'armed trap' : 'evidence';
    return { kind, target, path, covered, firstGap, objective, count:groups.filter(g=>g.kind===kind&&g.target.row===target.row&&g.target.col===target.col).length };
  });
  const maintenanceCost = state.traps.flat().reduce((sum,trap)=>sum+(trap && trap.usesRemaining<1 ? trapModuleRules(state,trap).resetCost : 0),0);
  const maintenanceShortfall = Math.max(0,maintenanceCost-state.resources.materials);
  const unlocked = resolveRunUnlockedActions(mission,state);
  const capacity = Math.max(0,effectiveCapacity(state)-state.creatures.length);
  return { routes, maintenanceCost, maintenanceShortfall, lines: [
    `Next wave ${state.wave+1}${state.survival?` from ${entry.row},${entry.col}`:''}: ${routes.map(route=>`${route.count} ${heroDefinitions[route.kind].label}${route.count>1?'s':''}`).join(' · ')}.`,
    ...routes.map(route=>`${heroDefinitions[route.kind].label} → ${route.objective} (${route.target.row},${route.target.col}): ${Math.max(0,route.path.length-1)} steps; ${route.covered}/${route.path.length} route tiles have current defender or trap coverage.${route.firstGap ? ` First gap: ${route.firstGap.row},${route.firstGap.col}.` : ''}`),
    'Coverage shows current posts and armed trap triggers, not a damage or victory forecast. Guards may need time to walk; Scouts disarm traps. Inspect individual tiles for occupants and HP.',
    ...(state.wetGround ? [`Wet walking: ${state.wetGround.map(p=>`${p.row},${p.col}`).join(' · ')}. Half walking speed for both sides; ordinary shortest routes are retained.`] : []),
    `Budget: ${state.resources.loot} Loot can station ${Math.min(capacity,Math.floor(state.resources.loot/(effectiveCreature(state,'rat').cost.loot??2)))} more Rats within current capacity. ${state.resources.materials} Materials available.`,
    ...(unlocked.includes('rearm-trap') ? [`Maintenance: ${maintenanceCost} Materials to rearm fired traps; ${maintenanceShortfall ? `${maintenanceShortfall} Materials short` : `${state.resources.materials-maintenanceCost} left for construction`}.`] : []),
    `Build costs: ${[unlocked.includes('dig')?`Dig 1 Loot → ${effectiveDigMaterials(state)} ${effectiveDigMaterials(state)===1?'Material':'Materials'} +1 Rumor`:'',unlocked.includes('place-trap')?`Trap ${effectiveTrap(state).materialCost} Materials`:'',unlocked.includes('place-door')?`Door ${DOOR_MATERIAL_COST} Materials`:'',unlocked.includes('place-treasury')?`Treasury ${effectiveRoomCost(state,'treasury')} Materials`:'',unlocked.includes('place-lair')?`Lair ${effectiveRoomCost(state,'lair')} Materials`:''].filter(Boolean).join(' · ')}.`,
    ...(party.pressure ? [party.pressure.summary] : []),
  ].filter(Boolean) };
}
