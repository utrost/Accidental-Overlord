import type { GameState } from '../simulation/state';
import type { MissionDefinition } from '../simulation/missions';
import { survivalContracts } from '../content/survivalContracts';

const DEFENSE_GUIDANCE_BY_COMPLETED_WAVE = new Map<number, string>([
  [
    1,
    'Hint: Lesson 2 is digging — carve one adjacent rock before spending, so Materials feel earned instead of mysterious.',
  ],
  [
    2,
    'Hint: Lesson 3 is Treasury bait — build one reachable Treasury and keep a rat near the route before the Thief arrives.',
  ],
  [
    3,
    'Hint: Lesson 4 is Lair support — add one connected Lair bed so defenders can be replaced reliably.',
  ],
  [
    4,
    'Hint: Lesson 5 is Trap vs Scout — arm one obvious Spike Trap and keep a defender close enough to punish the Scout.',
  ],
  [
    5,
    'Hint: Lesson 6 is Doors — use one redundant closed Door as a delay or redirect, not as the only path to the Turnip Box.',
  ],
  [
    6,
    'Hint: Lesson 7 is paperwork — Inspectors care about rooms, traps, and Guard Zones, so be ready to stop the escape after evidence is filed.',
  ],
]);

export function createDefenseGuidanceView(state: GameState, mission?: MissionDefinition | null): string {
  if (state.phase !== 'wave-complete') return '';
  if (state.survival) return `Hint: ${survivalContracts[state.survival.contract].lesson} Inspect the actual next approach and the last battle before spending.${state.survival.restless ? ' PLAN shows the current ordinance and optional exemption; WAVE previews charges.' : ''}`;
  if (mission?.id === 'visible-wealth-was-a-mistake') return createVisibleWealthGuidance(state.wave);
  if (mission?.id === 'suspicious-floor-technology') return createSuspiciousFloorGuidance(state.wave);
  if (mission?.id === 'municipal-dungeon-rating') return createMunicipalRatingGuidance(state.wave);
  if (mission?.id === 'door-with-aspirations') return createDoorAspirationsGuidance(state.wave);
  if (mission?.id === 'hold-20') return 'Hint: Challenge maintenance — replace defenders, rearm fired traps, inspect open Doors, and guard evidence and escape routes before the next wave.';
  if (mission?.id === 'special-delivery') return state.wave===1?'Hint: The next party adds a Scout. Rearm paid traps and protect BOTH crates; wet walking delays your reinforcements too.':'Hint: The final party splits four Fighters between the Box and delivery crate. Check both approaches and replace lost defenders before WAVE.';
  if (mission?.id === 'known-nuisance') return createKnownNuisanceGuidance(state.wave);
  return DEFENSE_GUIDANCE_BY_COMPLETED_WAVE.get(state.wave) ?? '';
}

function createVisibleWealthGuidance(completedWave: number): string {
  if (completedWave === 1) return 'Hint: Next theft lesson — the next wave sends a Thief toward reachable Treasury Loot. Keep the bait reachable but guarded before wave 2.';
  if (completedWave === 2) return 'Hint: Thieves escape with stories. Put the rat where stolen Loot must pass on the way out.';
  if (completedWave === 3) return 'Hint: Last Mission 2 wave mixes Fighter pressure with two Thieves. Guard the Treasury route before you press WAVE.';
  return '';
}

function createSuspiciousFloorGuidance(completedWave: number): string {
  if (completedWave === 1) return 'Hint: Rearm lesson — a fired Spike Trap is only a threatening floor rumor until you spend Materials to arm it again before Scouts arrive.';
  if (completedWave === 2) return 'Hint: Scout lesson — Scouts disarm armed traps. Keep a rat close enough to intercept the Scout before it disarms a trap and escapes.';
  if (completedWave === 3) return 'Hint: Last Mission 3 wave sends two Scouts around one Fighter. Rearm fired traps and keep the route defended before WAVE.';
  return '';
}

function createMunicipalRatingGuidance(completedWave: number): string {
  if (completedWave === 1) return 'Hint: Evidence lesson — rooms, traps, and Guard Zones are suspicious paperwork targets. Put rats where an Inspector must leave after filing.';
  if (completedWave === 2) return 'Hint: Citation lesson — filed evidence adds Rumor now; the real disaster is letting paperwork escape for more Rumor.';
  if (completedWave === 3) return 'Hint: Last Mission 4 wave sends two Inspectors. Keep evidence reachable but guard the exit route before WAVE.';
  return '';
}

function createDoorAspirationsGuidance(completedWave: number): string {
  if (completedWave === 1) return 'Hint: Next Door lesson — the next wave sends a Thief that can open Doors. Station rats where the reopened route leads.';
  if (completedWave === 2) return 'Hint: Opener lesson — Thieves and wave-4 veteran Fighters can open Doors, so use the delay to let rats arrive.';
  if (completedWave === 3) return 'Hint: Last Mission 5 wave brings capable openers. Treat the Door as bought time, then station rats where the reopened route leads.';
  return '';
}

function createKnownNuisanceGuidance(completedWave: number): string {
  if (completedWave === 1) return 'Hint: Finale floor — the next wave brings a Scout. Rearm fired traps and keep a defender close enough to intercept it.';
  if (completedWave === 2) return 'Hint: Finale paperwork — the next wave brings an Inspector and a Thief. Guard evidence, Treasury Loot, and their escape routes.';
  if (completedWave === 3) return 'Hint: Finale maintenance — the next wave combines Scout disarming and Inspector citations. Rearm fired traps and guard evidence and escape routes.';
  if (completedWave === 4) return 'Hint: Last Chapter 1 wave mixes every misunderstanding. Doors buy time, traps buy damage, rats buy Jan one more morning.';
  return '';
}
