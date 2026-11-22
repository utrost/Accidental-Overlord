import {shieldProtection} from './shieldbearer';
import {alarmResponders,pushbackDestination,trapModuleRules} from './trapModules';
import { isDeliveryTile, movementFactor } from './deliveryIncident';
import { survivalGoal } from './extendedSurvival';
import { survivalContracts } from '../content/survivalContracts';
import { prepareVillageOrdinance } from './villagePressure';
import { recordBattleTick, recordBattleEvents, recordBoxDamage } from './battleReport';
import { prepareWorldEvent } from './worldEvents';
import { boxPoint, escapeEntry } from './board';
import { updateGoose, updatePriest, GOOSE_CONTROL } from './territorialSupport';
import { updateFungusTender } from './fungusTender';
import { recordLessonEvents } from './lessonGoals';
import { creatureDefinitions } from '../content/creatures';
import type { CreatureAbilityId, CreatureDefinition, HeroDefinition } from '../content/schema';
import { heroDefinitions } from '../content/heroes';
import { finishWave, manhattanDistance, markHeroDefeated, markRatLost } from '../gameLogic';
import { canHeroOpenDoor, getNextHeroStepToward, getNextCreatureStepToward, shouldCreatureReturnHome, shouldRatEngageHero } from './entityRules';
import { getRatEngagementLimitAt } from './corridorRules';
import { attractMonstersAfterWave } from './monsterAttraction';
import { resolveActiveHeroObjective } from './objectives';
import type { SimEvent } from './events';
import type { CreatureState, EntityId, GameState, HeroState } from './state';
import { TUTORIAL_RUN_WIN_WAVE } from './tutorialWavePlan';
import { effectiveCreature, effectiveTrap, shelteredDamageBonus, isolatedGuardDamageBonus, runUpgradeEffect } from './effectiveRules';
import { prepareSurvivalChoice } from './survivalUpgrades';

export type SimulationRuntimeOptions = {
  winWave?: number;
  winMessage?: string;
};

export function updateSimulation(state: GameState, dt: number, options: SimulationRuntimeOptions = {}): SimEvent[] {
  if (state.phase === 'game-over' || state.phase === 'run-won') return [];

  const events: SimEvent[] = [];
  recordBattleTick(state);
  updateCreatures(state, dt, events);
  updateHeroes(state, dt, events);
  completeWaveIfReady(state, events, options);
  recordLessonEvents(state, events);
  recordBattleEvents(state, events);
  return events;
}

function updateCreatures(state: GameState, dt: number, events: SimEvent[]) {
  const ratEngagementsByHero = new Map<string, number>();
  for (const creature of [...state.creatures]) {
    if (!state.creatures.includes(creature)) continue;

    if (creature.kind === 'goose') { updateGoose(state, creature, dt, events); continue; }
    if (creature.kind === 'fungus') { updateFungusTender(state, creature, dt, events); continue; }
    const definition = effectiveCreature(state,creature.kind);
    creature.cooldown = Math.max(0, creature.cooldown - dt);
    const target = state.heroes.find(hero => shouldRatEngageHero(creature, hero))??state.heroes.find(hero=>(hero.alarmRemaining??0)>0&&alarmResponders(state,hero).includes(creature));

    if (target && manhattanDistance(creature, target) > 1 && creature.cooldown === 0) {
      const factor = movementFactor(state,creature);
      if (moveCreatureToward(state, creature, target, events)) creature.cooldown = definition.moveCooldown / factor;
    } else if (target && creature.cooldown === 0 && canRatEngageHeroAtTile(state, target, ratEngagementsByHero)) {
      const attack = resolveCreatureAttack(state, creature, target);
      if (attack.abilityFeedback) events.push(attack.abilityFeedback);
      damageHero(state, target, attack.damage, attack.cause, events, 3, 2, creature.id, attack.spatialBonus);
      ratEngagementsByHero.set(target.id, (ratEngagementsByHero.get(target.id) ?? 0) + 1);
      creature.cooldown = definition.attackCooldown;
    } else if (target && creature.cooldown === 0) {
      creature.cooldown = definition.attackCooldown;
    } else if (!target && shouldCreatureReturnHome(creature) && creature.cooldown === 0) {
      const factor = movementFactor(state,creature);
      if (moveCreatureToward(state, creature, creature.home!, events)) creature.cooldown = definition.moveCooldown / factor;
    }
  }
}

function canRatEngageHeroAtTile(state: GameState, hero: HeroState, engagementsByHero: Map<string, number>): boolean {
  return (engagementsByHero.get(hero.id) ?? 0) < getRatEngagementLimitAt(state, hero);
}

function creatureAttackCause(creature: CreatureState): string {
  return creature.kind === 'rat' ? 'rat swarm' : `${creatureDefinitions[creature.kind].label} stab`;
}

type CreatureAttack = {
  damage: number;
  spatialBonus: number;
  cause: string;
  abilityFeedback?: Extract<SimEvent, { type: 'creature-ability-triggered' }>;
};

function resolveCreatureAttack(state: GameState, creature: CreatureState, hero: HeroState): CreatureAttack {
  const definition: CreatureDefinition = effectiveCreature(state,creature.kind);
  const spatialBonus = shelteredDamageBonus(state,creature)+isolatedGuardDamageBonus(state,creature);
  let damage = definition.damage+spatialBonus;
  let cause = creatureAttackCause(creature);
  let abilityFeedback: CreatureAttack['abilityFeedback'];

  if (hasCreatureAbility(definition, 'swarm-bite') && hasAdjacentRatAlly(state, creature, hero)) {
    const tuning = definition.abilityTuning?.swarmBite ?? { damageBonus: 1, label: 'SWARM' };
    damage += tuning.damageBonus;
    abilityFeedback = {
      type: 'creature-ability-triggered',
      creatureId: creature.id,
      heroId: hero.id,
      ability: 'swarm-bite',
      label: tuning.label,
      at: { row: hero.row, col: hero.col },
      damageBonus: tuning.damageBonus,
    };
  }

  if (hasCreatureAbility(definition, 'guard-ambush') && isHeroInsideCreatureHome(creature, hero)) {
    const tuning = definition.abilityTuning?.guardAmbush ?? { damageBonus: 2, label: 'AMBUSH' };
    damage += tuning.damageBonus;
    cause = `${definition.label} ambush`;
    abilityFeedback = {
      type: 'creature-ability-triggered',
      creatureId: creature.id,
      heroId: hero.id,
      ability: 'guard-ambush',
      label: tuning.label,
      at: { row: hero.row, col: hero.col },
      damageBonus: tuning.damageBonus,
    };
  }

  return { damage, cause, abilityFeedback, spatialBonus };
}

function hasAdjacentRatAlly(state: GameState, creature: CreatureState, hero: HeroState): boolean {
  return state.creatures.some(other => other !== creature && other.kind === 'rat' && manhattanDistance(other, hero) <= 1);
}

function hasCreatureAbility(definition: CreatureDefinition, ability: CreatureAbilityId): boolean {
  return definition.abilities.includes(ability);
}

function isHeroInsideCreatureHome(creature: CreatureState, hero: HeroState): boolean {
  if (!creature.home) return false;
  return manhattanDistance(creature.home, hero) <= creature.home.radius;
}

function updateHeroes(state: GameState, dt: number, events: SimEvent[]) {
  for (const hero of [...state.heroes]) {
    if (state.phase === 'game-over') break;
    if (!state.heroes.includes(hero)) continue;

    if(hero.alarmRemaining!==undefined)hero.alarmRemaining=Math.max(0,hero.alarmRemaining-dt);
    const wasSlowed = (hero.slowRemaining ?? 0) > 0;
    if (hero.slowRemaining !== undefined) hero.slowRemaining = Math.max(0, hero.slowRemaining - dt);
    if (hero.slowImmunity !== undefined) hero.slowImmunity = Math.max(0, hero.slowImmunity - dt);
    if (hero.kind === 'priest') updatePriest(state, hero, dt, events);
    if (processHeroEscape(state, hero, events)) continue;

    const nearbyCreature = hero.escaping ? undefined : state.creatures.find(creature => manhattanDistance(creature, hero) <= 1);
    if (nearbyCreature) {
      hero.progress += dt;
      const definition = heroDefinitions[hero.kind];
      if (hero.progress >= definition.attackInterval) {
        hero.progress = 0;
        damageCreature(state, nearbyCreature, definition.attackDamage, events, hero.id);
      }
      continue;
    }

    if (processThiefObjective(state, hero, events)) continue;
    if (processScoutObjective(state, hero, events)) continue;
    if (processInspectorObjective(state, hero, events)) continue;

    if (isDeliveryTile(state,hero) && isDeliveryTile(state,hero.objective)) {
      hero.progress += dt;
      if (hero.progress >= heroDefinitions[hero.kind].attackInterval) {
        hero.progress = 0;
        const crate = state.delivery!; const amount = Math.min(crate.hp,heroDefinitions[hero.kind].attackDamage);
        crate.hp -= amount;events.push({type:'delivery-damaged',amount,hp:crate.hp,at:{...crate.at}});
        if (crate.hp === 0) {state.phase='game-over';state.heroesScheduled=state.heroesSpawnedThisWave;events.push({type:'message',text:'The delivery crate was destroyed. The original turnips survived, but the delivery did not.'},{type:'game-over'});}
      }
      continue;
    }

    if (hero.row === boxPoint(state).row && hero.col === boxPoint(state).col) {
      hero.progress += dt;
      const definition = heroDefinitions[hero.kind];
      if (hero.progress >= definition.attackInterval) {
        hero.progress = 0;
        recordBoxDamage(state, hero.id, definition.attackDamage);
        damageHeart(state, definition.attackDamage, events);
      }
      continue;
    }

    hero.progress += dt * heroDefinitions[hero.kind].moveRate * (wasSlowed ? GOOSE_CONTROL.movementFactor : 1) * movementFactor(state,hero);
    if (hero.progress >= 1) {
      hero.progress = 0;
      const objective = resolveActiveHeroObjective(state, hero);
      const next = getNextHeroStepToward(state, hero, objective);
      if (next) {
        const previous={row:hero.row,col:hero.col};
        if(hero.kind==='shieldbearer')hero.facing={row:next.row-hero.row,col:next.col-hero.col};
        hero.row = next.row;
        hero.col = next.col;
        events.push({ type: 'hero-moved', heroId: hero.id, to: next });
        openDoorIfHeroCan(state, hero, events);
        if (!processScoutObjective(state, hero, events)) triggerTrapOnHeroTile(state, hero, events,previous);
      } else {
        events.push({ type: 'message', text: 'A hero is lost; your maze is doing actual work.' });
      }
    }
  }
}

function openDoorIfHeroCan(state: GameState, hero: HeroState, events: SimEvent[]): void {
  const door = state.doors[hero.row]?.[hero.col];
  if (!door || door.state === 'open' || !canHeroOpenDoor(state, hero)) return;
  door.state = 'open';
  events.push({ type: 'door-opened', heroId: hero.id, heroKind: hero.kind, at: { row: hero.row, col: hero.col } });
}

function processHeroEscape(state: GameState, hero: HeroState, events: SimEvent[]): boolean {
  if (!hero.escaping || hero.row !== escapeEntry(state,hero).row || hero.col !== escapeEntry(state,hero).col) return false;

  state.heroes = state.heroes.filter(item => item !== hero);
  const definition = heroDefinitions[hero.kind];
  const rumorDelta = definition.escapeRumor ?? 0;
  state.resources.rumor += rumorDelta;
  events.push({ type: 'hero-escaped', heroId: hero.id, heroKind: hero.kind, stolenLoot: hero.stolenLoot ?? 0, rumorDelta,...(state.survival?{at:{row:hero.row,col:hero.col}}:{}) });
  return true;
}

function triggerTrapOnHeroTile(state: GameState, hero: HeroState, events: SimEvent[],previous:{row:number;col:number}): void {
  const trap = state.traps[hero.row]?.[hero.col];
  if (!trap || trap.usesRemaining <= 0) return;

  const definition = effectiveTrap(state),module=trapModuleRules(state,trap);
  if (definition.trigger !== 'hero-enters-tile') return;

  trap.usesRemaining -= 1;
  const recoveredMaterials = module.module==='spike'?runUpgradeEffect(state, 'trapMaterialRefund'):0;
  state.resources.materials += recoveredMaterials;
  events.push({ type: 'trap-triggered', heroId: hero.id, trap: trap.kind, at: { row: hero.row, col: hero.col }, damage: module.damage, ...(module.module!=='spike'?{module:module.module}:{}), ...(recoveredMaterials ? { recoveredMaterials } : {}) });
  if(module.module==='spring'){const to=pushbackDestination(state,hero,previous);if(to){hero.row=to.row;hero.col=to.col;hero.progress=0;events.push({type:'hero-moved',heroId:hero.id,to});}events.push({type:'message',text:to?'Spring returned the intruder one tile. Charge spent; no damage.':'Spring spent; no legal pushback cell. No damage.'});}
  else if(module.module==='alarm'){hero.alarmRemaining=3;events.push({type:'message',text:'Alarm rang: nearby Rats and Goblins may respond for 3 seconds. No damage.'});}
  else damageHero(state, hero, definition.damage, definition.label, events, 0, 0);
}

function processThiefObjective(state: GameState, hero: HeroState, events: SimEvent[]): boolean {
  if (hero.kind !== 'thief') return false;

  if (hero.escaping && hero.row === escapeEntry(state,hero).row && hero.col === escapeEntry(state,hero).col) {
    state.heroes = state.heroes.filter(item => item !== hero);
    const rumorDelta = heroDefinitions.thief.escapeRumor ?? 0;
    state.resources.rumor += rumorDelta;
    events.push({ type: 'hero-escaped', heroId: hero.id, heroKind: 'thief', stolenLoot: hero.stolenLoot ?? 0, rumorDelta });
    return true;
  }

  if (!hero.escaping && state.rooms[hero.row]?.[hero.col] === 'treasury') {
    const stolenLoot = Math.min(heroDefinitions.thief.stealLoot ?? 0, state.resources.loot);
    state.resources.loot -= stolenLoot;
    hero.stolenLoot = stolenLoot;
    hero.escaping = true;
    hero.objective = escapeEntry(state,hero);
    hero.progress = 0;
    events.push({ type: 'loot-stolen', heroId: hero.id, amount: stolenLoot, from: { row: hero.row, col: hero.col } });
    events.push({ type: 'message', text: stolenLoot > 0
      ? `Thief stole ${stolenLoot} Loot — intercept them before they reach the entry.`
      : 'Thief found no Loot, but still runs back to spread the story.' });
    return true;
  }

  return false;
}

function processScoutObjective(state: GameState, hero: HeroState, events: SimEvent[]): boolean {
  if (hero.kind !== 'scout') return false;

  if (hero.escaping && hero.row === escapeEntry(state,hero).row && hero.col === escapeEntry(state,hero).col) {
    state.heroes = state.heroes.filter(item => item !== hero);
    const rumorDelta = heroDefinitions.scout.escapeRumor ?? 0;
    state.resources.rumor += rumorDelta;
    events.push({ type: 'hero-escaped', heroId: hero.id, heroKind: 'scout', stolenLoot: 0, rumorDelta });
    return true;
  }

  if (hero.escaping) return false;

  const trap = state.traps[hero.row]?.[hero.col];
  const reachedObjective = hero.row === hero.objective.row && hero.col === hero.objective.col;
  if (!trap) return false;

  if (trap.usesRemaining <= 0) {
    if (!reachedObjective) return false;
    hero.escaping = true;
    hero.objective = escapeEntry(state,hero);
    hero.progress = 0;
    events.push({ type: 'message', text: 'Scout found the Spike Trap already fired and is running back to report the cellar engineering.' });
    return true;
  }

  trap.usesRemaining = 0;
  hero.escaping = true;
  hero.objective = escapeEntry(state,hero);
  hero.progress = 0;
  events.push({ type: 'trap-disarmed', heroId: hero.id, trap: trap.kind, at: { row: hero.row, col: hero.col } });
  events.push({ type: 'message', text: 'Scout disarmed a Spike Trap and is running back to spread the story.' });
  return true;
}

function processInspectorObjective(state: GameState, hero: HeroState, events: SimEvent[]): boolean {
  if (hero.kind !== 'inspector') return false;

  if (hero.escaping && hero.row === escapeEntry(state,hero).row && hero.col === escapeEntry(state,hero).col) {
    state.heroes = state.heroes.filter(item => item !== hero);
    const rumorDelta = heroDefinitions.inspector.escapeRumor ?? 0;
    state.resources.rumor += rumorDelta;
    events.push({ type: 'hero-escaped', heroId: hero.id, heroKind: 'inspector', stolenLoot: 0, rumorDelta });
    return true;
  }

  if (hero.escaping) return false;
  if (!isInspectorEvidenceTile(state, hero)) return false;

  hero.escaping = true;
  hero.objective = escapeEntry(state,hero);
  hero.progress = 0;
  const rumorDelta = 1;
  state.resources.rumor += rumorDelta;
  events.push({ type: 'evidence-inspected', heroId: hero.id, at: { row: hero.row, col: hero.col }, rumorDelta,evidence:state.traps[hero.row][hero.col]?'trap':state.guardZones[hero.row][hero.col]?'guard':state.rooms[hero.row][hero.col]==='treasury'?'treasury':'lair' });
  events.push({ type: 'message', text: 'Inspector filed a citation. Rumor +1 now; stop the escape before it becomes official.' });
  return true;
}

function isInspectorEvidenceTile(state: GameState, point: { row: number; col: number }): boolean {
  return Boolean(state.rooms[point.row]?.[point.col] || state.traps[point.row]?.[point.col] || state.guardZones[point.row]?.[point.col]);
}

function moveCreatureToward(state: GameState, creature: CreatureState, target: { row: number; col: number }, events: SimEvent[]): boolean {
  const next = getNextCreatureStepToward(state, creature, target);
  if (!next) return false;

  creature.row = next.row;
  creature.col = next.col;
  events.push({ type: 'creature-moved', creatureId: creature.id, to: next });
  return true;
}

function damageHero(state: GameState, hero: HeroState, amount: number, cause: string, events: SimEvent[], lootReward = 3, rumorReward = 2, attackerId?: EntityId, spatialBonus = 0) {
  const attacker=attackerId?state.creatures.find(c=>c.id===attackerId):undefined;
  const protection=shieldProtection(state,hero,attacker,amount);
  if(protection.prevented){amount=protection.damage;events.push({type:'shield-blocked',heroId:hero.id,shieldId:protection.shieldId!,at:{row:hero.row,col:hero.col},amount:protection.prevented});}
  // Base/ability damage is credited first; unused overkill is never an upgrade contribution.
  const upgradeDamage = Math.min(spatialBonus, Math.max(0, hero.hp - (amount - spatialBonus)));
  hero.hp -= amount;
  events.push({ type: 'hero-damaged', heroId: hero.id, at: { row: hero.row, col: hero.col }, amount, hp: Math.max(0, hero.hp), ...(attackerId ? { attackerId } : {}),...(attacker?{attackerKind:attacker.kind}:{}), ...(upgradeDamage ? { upgradeDamage } : {}) });
  if (hero.hp > 0) {
    triggerMoraleFleeIfNeeded(state,hero, events);
    return;
  }

  state.heroes = state.heroes.filter(item => item !== hero);
  markHeroDefeated(state.stats, lootReward);
  state.resources.loot += lootReward;
  state.resources.rumor += rumorReward;
  events.push({ type: 'hero-defeated', heroId: hero.id, cause, heroKind: hero.kind, wasEscaping: Boolean(hero.escaping) });
}

function triggerMoraleFleeIfNeeded(state: GameState,hero: HeroState, events: SimEvent[]): void {
  const definition: HeroDefinition = heroDefinitions[hero.kind];
  const fleeHp = definition.moraleFleeHp;
  if (!fleeHp || hero.escaping || hero.hp > fleeHp) return;

  hero.escaping = true;
  hero.objective = escapeEntry(state,hero);
  hero.progress = 0;
  events.push({ type: 'hero-fleeing', heroId: hero.id, heroKind: hero.kind, at: { row: hero.row, col: hero.col }, hp: hero.hp });
  events.push({ type: 'message', text: `${heroDefinitions[hero.kind].label} morale broke — they are fleeing toward the entry.` });
}

function damageCreature(state: GameState, creature: CreatureState, amount: number, events: SimEvent[], attackerId: EntityId) {
  creature.hp -= amount;
  events.push({ type: 'creature-damaged', creatureId: creature.id, at: { row: creature.row, col: creature.col }, amount, hp: Math.max(0, creature.hp), attackerId });
  if (creature.hp > 0) return;

  state.creatures = state.creatures.filter(item => item !== creature);
  markRatLost(state.stats);
  events.push({ type: 'creature-lost', creatureId: creature.id });
}

function damageHeart(state: GameState, amount: number, events: SimEvent[]) {
  state.heartHp = Math.max(0, state.heartHp - amount);
  events.push({ type: 'heart-damaged', amount });
  if (state.heartHp > 0) return;

  state.phase = 'game-over';
  state.heroesScheduled = state.heroesSpawnedThisWave;
  events.push({ type: 'game-over' });
}

function completeWaveIfReady(state: GameState, events: SimEvent[], options: SimulationRuntimeOptions) {
  if (state.phase !== 'wave-active') return;
  if (state.heroesSpawnedThisWave < state.heroesScheduled || state.heroes.length > 0) return;

  const result = finishWave(state.resources, state.stats, state.wave);
  if (!result.completed) return;

  closeAllDoors(state);

  const winWave = state.survival?survivalGoal(state):options.winWave ?? TUTORIAL_RUN_WIN_WAVE;
  state.phase = state.wave >= winWave ? 'run-won' : 'wave-complete';
  prepareSurvivalChoice(state);
  if(state.phase!=='run-won')prepareWorldEvent(state);
  if(state.phase!=='run-won')prepareVillageOrdinance(state);
  const attraction = state.phase === 'run-won' ? { attracted: 0, message: '', events: [] } : attractMonstersAfterWave(state);
  events.push({ type: 'wave-complete', wave: state.wave });
  if (state.phase === 'run-won') {
    const message = state.survival
      ? `${survivalContracts[state.survival.contract].label}: ${state.wave} raids held. The Turnip Box is safe. Review the results or reset for another run.`
      : options.winMessage ?? 'Seven lessons survived. The turnip box is safe, which is apparently how overlords are made. Press C or RESET.';
    events.push({ type: 'run-won', wave: state.wave });
    events.push({ type: 'message', text: message });
    return;
  }
  events.push(...attraction.events);
  const attractionText = attraction.attracted > 0 ? ` ${attraction.message}` : '';
  events.push({ type: 'message', text: `${result.message}${attractionText} Press SPACE for the next wave.` });
}

function closeAllDoors(state: GameState): void {
  for (const row of state.doors) {
    for (const door of row) {
      if (door) door.state = 'closed';
    }
  }
}
