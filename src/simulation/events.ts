import type { CreatureAbilityId } from '../content/schema';
import type { GridPoint, HeroKind, RoomKind, TrapKind } from '../gameLogic';
import type { CreatureKind, EntityId } from './state';

export type GameCommand =
  | { type: 'dig'; row: number; col: number }
  | { type: 'seal'; row: number; col: number }
  | { type: 'place-room'; row: number; col: number; room: RoomKind }
  | { type: 'place-guard-zone'; row: number; col: number }
  | { type: 'place-trap'; row: number; col: number; trap: TrapKind }
  | { type: 'place-door'; row: number; col: number }
  | { type: 'rearm-trap'; row: number; col: number }
  | { type: 'place-creature'; row: number; col: number; creature: CreatureKind }
  | { type: 'start-wave' }
  | { type: 'reset' };

export type SimEvent =
  | {type:'shield-blocked';heroId:EntityId;shieldId:EntityId;at:GridPoint;amount:number}
  | { type: 'hero-slowed'; heroId: EntityId; creatureId: EntityId; at: GridPoint; duration: number; remaining: number }
  | { type: 'hero-healed'; healerId: EntityId; heroId: EntityId; at: GridPoint; amount: number; hp: number; remaining: number }
  | { type: 'creature-healed'; healerId: EntityId; creatureId: EntityId; at: GridPoint; amount: number; hp: number; remaining: number; networkSteps?: number }
  | { type: 'message'; text: string }
  | { type: 'hero-spawned'; heroId: EntityId }
  | { type: 'hero-moved'; heroId: EntityId; to: GridPoint }
  | { type: 'hero-defeated'; heroId: EntityId; cause: string; heroKind?: HeroKind; wasEscaping?: boolean }
  | { type: 'hero-damaged'; heroId: EntityId; at: GridPoint; amount: number; hp: number; attackerId?: EntityId; attackerKind?:CreatureKind; upgradeDamage?: number }
  | { type: 'creature-damaged'; creatureId: EntityId; at: GridPoint; amount: number; hp: number; attackerId?: EntityId }
  | { type: 'hero-fleeing'; heroId: EntityId; heroKind: HeroKind; at: GridPoint; hp: number }
  | { type: 'trap-triggered'; heroId: EntityId; trap: TrapKind; at: GridPoint; damage: number; module?: 'spike'|'spring'|'alarm'; recoveredMaterials?: number }
  | { type: 'trap-disarmed'; heroId: EntityId; trap: TrapKind; at: GridPoint }
  | { type: 'door-opened'; heroId: EntityId; heroKind: HeroKind; at: GridPoint }
  | { type: 'evidence-inspected'; heroId: EntityId; at: GridPoint; rumorDelta: number; evidence?:'trap'|'guard'|'treasury'|'lair' }
  | { type: 'hero-escaped'; at?:GridPoint; heroId: EntityId; heroKind: HeroKind; stolenLoot: number; rumorDelta: number }
  | { type: 'loot-stolen'; heroId: EntityId; amount: number; from: GridPoint }
  | { type: 'creature-lost'; creatureId: EntityId }
  | { type: 'creature-attracted'; creatureId: EntityId; creature: CreatureKind; at: GridPoint }
  | { type: 'creature-moved'; creatureId: EntityId; to: GridPoint }
  | {
    type: 'creature-ability-triggered';
    creatureId: EntityId;
    heroId: EntityId;
    ability: CreatureAbilityId;
    label: string;
    at: GridPoint;
    damageBonus: number;
  }
  | { type: 'delivery-damaged'; amount: number; hp: number; at: GridPoint }
  | { type: 'heart-damaged'; amount: number }
  | { type: 'wave-complete'; wave: number }
  | { type: 'run-won'; wave: number }
  | { type: 'game-over' };

export function makeMessageEvent(text: string): SimEvent {
  return { type: 'message', text };
}
