import type { GridPoint } from '../gameLogic';
import type { GameState } from './state';

export const DELIVERY_ID = 'special-delivery';
export const DELIVERY_POINT: GridPoint = { row: 2, col: 7 };
export const DELIVERY_HP = 8;
export const WET_MOVEMENT_FACTOR = .5;

/** Scenario-owned metadata. Original incidents and survival never receive these fields. */
export function configureDeliveryIncident(state: GameState): void {
  state.delivery = { at: { ...DELIVERY_POINT }, hp: DELIVERY_HP, maximum: DELIVERY_HP };
  state.wetGround = [{ row: 0, col: 6 }, { row: 0, col: 7 }, { row: 1, col: 5 }];
}
export function isDeliveryTile(state: Pick<GameState, 'delivery'>, point: GridPoint): boolean {
  return !!state.delivery && state.delivery.at.row === point.row && state.delivery.at.col === point.col;
}
/** Wet ground affects walking only. Combat/support intervals and path step ranges do not change. */
export function movementFactor(state: Pick<GameState, 'wetGround'>, point: GridPoint): number {
  return state.wetGround?.some(p => p.row === point.row && p.col === point.col) ? WET_MOVEMENT_FACTOR : 1;
}
export function deliveryStatus(state: Pick<GameState, 'delivery'>): string | null {
  return state.delivery ? `Delivery crate ${state.delivery.hp}/${state.delivery.maximum} HP · must survive too` : null;
}
