import { seededNumber } from './seededRandom';
import type { GameState } from './state';

export type OrdinanceId = 'heavy-boots' | 'cold-cellar' | 'drilled-party';
export type VillageOrdinance = {
  id: OrdinanceId;
  fromRaid: number;
  throughRaid: number;
  waived: boolean;
  price: { loot: number; materials: number };
};
export const ordinanceDefinitions = {
  'heavy-boots': { label: 'Boot safety standard', effect: 'Traps deal 2 less damage (minimum 1).', counterplay: 'Intercept with defenders and Goose territory, or pay for an exemption.' },
  'cold-cellar': { label: 'Draft inspection', effect: 'Fungus has 3 fewer healing HP and Goose 2 fewer honks per raid (minimum 1).', counterplay: 'Use traps and strong posted defenders; keep support near the fight, or pay for an exemption.' },
  'drilled-party': { label: 'Village drill weekend', effect: 'Every intruder starts with 3 extra maximum and current HP. Party size still caps at 5.', counterplay: 'Layer damage and intercept Priests, or pay for an exemption.' },
} as const;

/** Three-raid blocks are announced at aftermath; inspecting never rerolls or reprices them. */
export function prepareVillageOrdinance(state: GameState): VillageOrdinance | undefined {
  const run = state.survival;
  if (!run?.restless || state.wave < 12 || state.wave >= 240 || !['wave-complete', 'run-won'].includes(state.phase)) return;
  const next = state.wave + 1;
  if (run.ordinance && next >= run.ordinance.fromRaid && next <= run.ordinance.throughRaid) return run.ordinance;
  const block = Math.floor((next - 13) / 3);
  const ids: OrdinanceId[] = ['heavy-boots', 'cold-cellar', 'drilled-party'];
  const offset = Math.floor(seededNumber(run.streams.events, 9101) * ids.length);
  return run.ordinance = {
    id: ids[(block + offset) % ids.length], fromRaid: 13 + block * 3, throughRaid: Math.min(240, 15 + block * 3), waived: false,
    price: { loot: Math.max(4, Math.ceil(state.resources.loot * 0.12)), materials: Math.max(2, Math.ceil(state.resources.materials * 0.12)) },
  };
}
export function activeOrdinance(state: GameState, raid = ['preparing', 'wave-complete'].includes(state.phase) ? state.wave + 1 : state.wave): OrdinanceId | undefined {
  const o = state.survival?.ordinance;
  return state.survival?.restless && o && !o.waived && raid >= o.fromRaid && raid <= o.throughRaid ? o.id : undefined;
}
export function villageLevy(state: GameState): { loot: number; materials: number } {
  if (!state.survival?.restless) return { loot: 0, materials: 0 };
  return { loot: Math.floor(Math.max(0, state.resources.loot - 40) / 10), materials: Math.floor(Math.max(0, state.resources.materials - 24) / 8) };
}
export function payOrdinanceExemption(state: GameState): { ok: boolean; message: string } {
  const o = state.survival?.ordinance;
  if (!state.survival?.restless || !o || o.waived || state.phase !== 'wave-complete' || state.wave + 1 < o.fromRaid || state.wave + 1 > o.throughRaid) return { ok: false, message: 'No unpaid ordinance is waiting during preparation.' };
  if (state.resources.loot < o.price.loot || state.resources.materials < o.price.materials) return { ok: false, message: `The fixed exemption price is ${o.price.loot} Loot and ${o.price.materials} Materials. Nothing was spent; you can prepare for the announced condition instead.` };
  state.resources.loot -= o.price.loot; state.resources.materials -= o.price.materials; o.waived = true;
  return { ok: true, message: `Exemption filed: -${o.price.loot} Loot, -${o.price.materials} Materials. ${ordinanceDefinitions[o.id].label} is waived through raid ${o.throughRaid}. The surplus levy still applies.` };
}
export function villagePressureLines(state: GameState): string[] {
  if (!state.survival?.restless) return [];
  const levy = villageLevy(state), o = state.survival.ordinance;
  return [
    `Restless village: before each raid, lose 10% of Loot above 40 and 12.5% of Materials above 24, rounded down. Current levy ${levy.loot} Loot / ${levy.materials} Materials; spending before WAVE changes it. No debt, no penalty below those reserves.`,
    ...(o ? [`Village notice · raids ${o.fromRaid}–${o.throughRaid}: ${ordinanceDefinitions[o.id].label}. ${o.waived ? 'Exemption paid; no condition for this block.' : `${ordinanceDefinitions[o.id].effect} ${ordinanceDefinitions[o.id].counterplay} Exemption: ${o.price.loot} Loot + ${o.price.materials} Materials, fixed when announced.`}`] : []),
  ];
}
export function villagePressureSummary(state: GameState, compact = false): string {
  if (!state.survival?.restless) return '';
  const levy = villageLevy(state), event = state.survival.nextEvent;
  const complaint = event?.id === 'complaint' && !event.resolved && !event.applied ? Math.min(1,state.resources.loot-levy.loot) : 0;
  const condition = activeOrdinance(state);
  const short = condition === 'heavy-boots' ? 'traps −2 damage' : condition === 'cold-cellar' ? 'Fungus −3 healing / Goose −2 honks' : condition === 'drilled-party' ? 'intruders +3 HP' : 'condition waived';
  if (compact) {
    const brief = condition === 'heavy-boots' ? 'traps −2' : condition === 'cold-cellar' ? 'heal −3 / honk −2' : condition === 'drilled-party' ? 'enemy HP +3' : 'notice waived';
    return `${levy.loot+complaint}L / ${levy.materials}M charge · ${brief}; PLAN details.`;
  }
  return `At WAVE: ${levy.loot+complaint} Loot / ${levy.materials} Materials charges; ${short}. PLAN has details.`;
}
