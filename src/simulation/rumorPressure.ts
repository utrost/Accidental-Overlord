import type { HeroKind } from '../gameLogic';
import type { MissionDefinition } from './missions';

export type RumorPressure = { active: boolean; addedRole: HeroKind | null; summary: string };
/** First five incidents teach fixed parties; combined play has one bounded extra slot. */
export function createRumorPressure(mission: MissionDefinition, wave: number, rumor: number, evidenceCount: number): RumorPressure {
  const active = (mission.id === 'known-nuisance' && wave >= 3) || (mission.id === 'hold-20' && wave >= 6);
  if (!active) return { active: false, addedRole: null, summary: 'Fixed teaching party; Rumor does not change this wave.' };
  const addedRole = rumor >= 80 && evidenceCount > 0 ? 'inspector' : rumor >= 40 ? 'fighter' : null;
  return {
    active: true, addedRole,
    summary: addedRole ? `Rumor ${rumor}: +1 ${addedRole}; pressure is capped at one extra visitor.` : `Rumor ${rumor}: no extra visitor; watched at 40, evidence inspection at 80.`,
  };
}
