import type { GridPoint, HeroKind, Resources } from '../gameLogic';
import type { CreatureKind, CreatureState, GameState, HeroState } from './state';
import type { SimEvent } from './events';
import { boxPoint } from './board';
import {recordStoryEvents} from './cellarStories';

export type DefenseContribution = {
  id: string;
  kind: CreatureKind | 'trap';
  module?:'spike'|'spring'|'alarm';
  activations?:number;
  at: GridPoint;
  damage: number;
  kills: number;
  healing: number;
  networkHealing: number;
  slows: number;
  lost: boolean;
  remainingHp: number;
  materialsRecovered: number;
  upgradeDamage: number;
};
export type IntruderRecord = {
  id: string;
  kind: HeroKind;
  at: GridPoint;
  remainingHp: number;
  boxDamage: number;
  damageTaken: number;
  status: 'active' | 'defeated' | 'escaped';
};
export const TIMELINE_LIMIT=96;
export const timelineKinds=['trap-triggered','trap-disarmed','door-opened','evidence-inspected','creature-lost','hero-defeated','hero-escaped','loot-stolen','heart-damaged','delivery-damaged','shield-blocked'] as const;
export type TimelineKind=typeof timelineKinds[number];
export type BattleTimelineEvent={sequence:number;tick:number;kind:TimelineKind;at:GridPoint;actor?:string;amount?:number;evidence?:'trap'|'guard'|'treasury'|'lair';module?:'spike'|'spring'|'alarm'};
export type BattleReport = {
  timeline:BattleTimelineEvent[];
  timelineDropped:number;
  wave: number;
  outcome: 'active' | 'held' | 'lost';
  ticks: number;
  entry: GridPoint;
  before: Resources;
  after: Resources;
  deliveryBefore?: number;
  deliveryAfter?: number;
  boxBefore: number;
  boxAfter: number;
  defenses: DefenseContribution[];
  intruders: IntruderRecord[];
  trapDisarms: number;
  doorsOpened: number;
  citations: number;
  lootStolen: number;
  enemyHealing: number;
  levy: { loot: number; materials: number };
  complaintLevy: number;
};
export type BattleTrend = { wave: number; loot: number; materials: number; boxDamage: number; lost: number; ticks: number };
export type BattleLedger = { report: BattleReport; recent: BattleTrend[] };

/** Aggregates plus the latest 96 decisive events; no per-frame or full replay log. */
export function beginBattleReport(state: GameState, entry: GridPoint): void {
  const recent = state.battleLedger?.recent ?? [];
  state.battleLedger = { recent, report: {
    ...(state.delivery ? {deliveryBefore:state.delivery.hp,deliveryAfter:state.delivery.hp} : {}),
    timeline:[],timelineDropped:0,
    wave: state.wave + 1, outcome: 'active', ticks: 0, entry: { ...entry },
    before: { ...state.resources }, after: { ...state.resources }, boxBefore: state.heartHp, boxAfter: state.heartHp,
    defenses: [], intruders: [], trapDisarms: 0, doorsOpened: 0, citations: 0, lootStolen: 0, enemyHealing: 0,
    levy: { loot: 0, materials: 0 }, complaintLevy: 0,
  } };
  for (const creature of state.creatures) registerBattleDefender(state, creature);
  for (const hero of state.heroes) registerBattleIntruder(state, hero);
}
export function registerBattleDefender(state: GameState, creature: CreatureState): void {
  const report = state.battleLedger?.report;
  if (!report || report.outcome !== 'active' || report.defenses.some(d => d.id === creature.id) || report.defenses.length >= 64) return;
  report.defenses.push({ id: creature.id, kind: creature.kind, at: { row: creature.row, col: creature.col },
    remainingHp: creature.hp, damage: 0, kills: 0, healing: 0, networkHealing: 0, slows: 0, lost: false, materialsRecovered: 0, upgradeDamage: 0 });
}
export function registerBattleIntruder(state: GameState, hero: HeroState): void {
  const report = state.battleLedger?.report;
  if (!report || report.outcome !== 'active' || report.intruders.some(h => h.id === hero.id) || report.intruders.length >= 10) return;
  report.intruders.push({ id: hero.id, kind: hero.kind, at: { row: hero.row, col: hero.col },
    remainingHp: hero.hp, boxDamage: 0, damageTaken: 0, status: 'active' });
}
export function recordBoxDamage(state: GameState, heroId: string, amount: number): void {
  const intruder = state.battleLedger?.report.intruders.find(h => h.id === heroId);
  if (intruder) intruder.boxDamage += Math.min(state.heartHp, amount);
}
export function recordBattleTick(state: GameState): void {
  const report = state.battleLedger?.report;
  if (!report || report.outcome !== 'active' || state.phase !== 'wave-active') return;
  report.ticks++;
  for (const creature of state.creatures) registerBattleDefender(state, creature);
}
export function recordBattleEvents(state: GameState, events: readonly SimEvent[]): void {
  const ledger = state.battleLedger, report = ledger?.report;
  if (!ledger || !report || report.outcome !== 'active') return;
  // Damage and defeat events arrive in order. A trap has a coordinate identity;
  // its damage event follows its trigger, while defenders carry an attacker ID.
  let trap: DefenseContribution | undefined;
  const damagedAt=new Map<string,GridPoint>();
  let boxRemaining=report.boxAfter;
  for (const event of events) {
    const hero = 'heroId' in event ? report.intruders.find(h => h.id === event.heroId) : undefined;
    const defender = 'creatureId' in event ? report.defenses.find(d => d.id === event.creatureId) : undefined;
    if(event.type==='creature-damaged')damagedAt.set(event.creatureId,event.at);
    if((timelineKinds as readonly string[]).includes(event.type)) {
      const at='at' in event&&event.at?event.at:'from' in event?event.from:event.type==='heart-damaged'?boxPoint(state):event.type==='creature-lost'?damagedAt.get(event.creatureId)??defender?.at:hero?.at;
      if(at) {
        const amount=event.type==='heart-damaged'?Math.min(boxRemaining,event.amount):'rumorDelta' in event?event.rumorDelta:'amount' in event?event.amount:event.type==='trap-triggered'?event.damage:undefined;
        if(event.type==='heart-damaged')boxRemaining=Math.max(0,boxRemaining-event.amount);
        report.timeline.push({sequence:report.timelineDropped+report.timeline.length+1,tick:report.ticks,kind:event.type as TimelineKind,at:{...at},...('heroId' in event?{actor:event.heroId}:'creatureId' in event?{actor:event.creatureId}:{}),...(amount!==undefined?{amount}: {}),...(event.type==='evidence-inspected'&&event.evidence?{evidence:event.evidence}:{}),...(event.type==='trap-triggered'&&event.module?{module:event.module}:{})});
        if(report.timeline.length>TIMELINE_LIMIT){report.timeline.shift();report.timelineDropped++;}
      }
    }
    if (event.type === 'trap-triggered') {
      const id = `trap-${event.at.row}-${event.at.col}`;
      trap = report.defenses.find(d => d.id === id);
      if (!trap && report.defenses.length < 64) {
        trap = { id, kind: 'trap',...(event.module?{module:event.module,activations:0}:{}), at: { ...event.at }, damage: 0, kills: 0, healing: 0, networkHealing: 0, slows: 0, lost: false, remainingHp: 0, materialsRecovered: 0, upgradeDamage: 0 };
        report.defenses.push(trap);
      }
      if (trap) {trap.materialsRecovered += event.recoveredMaterials ?? 0;if(event.module&&event.module!=='spike')trap.activations=(trap.activations??0)+1;}
    } else if (event.type === 'hero-damaged' && hero) {
      const actual = Math.min(hero.remainingHp, event.amount);
      hero.damageTaken += actual;
      hero.remainingHp = event.hp;
      const source = event.attackerId ? report.defenses.find(d => d.id === event.attackerId) : trap;
      if (source) { source.damage += actual; source.upgradeDamage += event.upgradeDamage ?? 0; if (event.hp === 0) source.kills++; }
      trap = undefined;
    } else if (event.type === 'hero-moved' && hero) hero.at = { ...event.to };
    else if (event.type === 'hero-defeated' && hero) hero.status = 'defeated';
    else if (event.type === 'hero-escaped' && hero) hero.status = 'escaped';
    else if (event.type === 'creature-damaged' && defender) defender.remainingHp = event.hp;
    else if (event.type === 'creature-lost' && defender) defender.lost = true;
    else if (event.type === 'creature-healed') {
      const healer = report.defenses.find(d => d.id === event.healerId);
      if (healer) { healer.healing += event.amount; if (event.networkSteps) healer.networkHealing += event.amount; }
      if (defender) defender.remainingHp = event.hp;
    } else if (event.type === 'hero-healed') {
      report.enemyHealing += event.amount;
      if (hero) hero.remainingHp = event.hp;
    } else if (event.type === 'hero-slowed' && defender) defender.slows++;
    else if (event.type === 'trap-disarmed') report.trapDisarms++;
    else if (event.type === 'door-opened') report.doorsOpened++;
    else if (event.type === 'evidence-inspected') report.citations++;
    else if (event.type === 'loot-stolen') report.lootStolen += event.amount;
  }
  recordStoryEvents(state,events);
  report.after = { ...state.resources };
  report.boxAfter = state.heartHp;
  if(state.delivery)report.deliveryAfter=state.delivery.hp;
  if (state.phase === 'wave-complete' || state.phase === 'run-won' || state.phase === 'game-over') {
    report.outcome = state.phase === 'game-over' ? 'lost' : 'held';
    ledger.recent.push({ wave: state.wave, loot: state.resources.loot, materials: state.resources.materials,
      boxDamage: report.boxBefore - state.heartHp, lost: report.defenses.filter(d => d.lost).length, ticks: report.ticks });
    ledger.recent = ledger.recent.slice(-24);
  }
}
