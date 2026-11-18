import type { Resources } from '../gameLogic';
import type { GameState } from './state';

export type SupplyPlan = { id: string; label: string; delta: Resources; tradeoff: string };
const hire: SupplyPlan = { id: 'hire-defenders', label: 'Hire defenders', delta: { loot: 2, materials: -4, rumor: 0 }, tradeoff: 'Trade 4 Materials for 2 Loot: one more paid Rat, two fewer traps or Doors.' };
const tools: SupplyPlan = { id: 'bring-tools', label: 'Bring tools', delta: { loot: -2, materials: 4, rumor: 0 }, tradeoff: 'Trade 2 Loot for 4 Materials: two traps or Doors, one fewer paid Rat; no new excavation.' };
const cart: SupplyPlan = { id: 'supply-cart', label: 'Order a supply cart', delta: { loot: -1, materials: 4, rumor: 8 }, tradeoff: 'Pay 1 Loot for 4 Materials and +8 Rumor: cheaper than digging, but attract pressure sooner.' };
const quiet: SupplyPlan = { id: 'quiet-cellar', label: 'Work quietly', delta: { loot: 2, materials: -6, rumor: -8 }, tradeoff: 'Trade 6 Materials for 2 Loot and −8 Rumor: quieter pressure costs construction; digging back the Materials costs more Loot and raises Rumor again.' };

export function supplyPlansForMission(missionId: string): readonly SupplyPlan[] {
  if (missionId === 'municipal-dungeon-rating' || missionId === 'door-with-aspirations') return [hire, tools];
  if (missionId === 'known-nuisance') return [cart, quiet];
  return [];
}

export type SupplyPlanResult = { ok: boolean; message: string };
/** An optional, finite trade before wave one, using the same path in UI and legal recipes. */
export function applySupplyPlan(state: GameState, missionId: string, id: string): SupplyPlanResult {
  const plans = supplyPlansForMission(missionId);
  if (!plans.length || state.wave !== 0 || state.phase !== 'preparing' || state.supplyPlanId) return { ok: false, message: 'Supplies can be chosen once, before the first wave of this incident.' };
  const plan = plans.find(candidate => candidate.id === id);
  if (!plan && id !== 'keep-stores') return { ok: false, message: 'That supply plan is not available in this incident.' };
  if (plan && (state.resources.loot + plan.delta.loot < 0 || state.resources.materials + plan.delta.materials < 0)) return { ok: false, message: 'Not enough resources for that supply trade. Keep your stores or choose another plan.' };
  if (plan) {
    state.resources.loot += plan.delta.loot;
    state.resources.materials += plan.delta.materials;
    state.resources.rumor = Math.max(0, state.resources.rumor + plan.delta.rumor);
  }
  state.supplyPlanId = id;
  return { ok: true, message: plan ? `${plan.label}. ${plan.tradeoff}` : 'Current stores kept. No resources or pressure changed.' };
}
