/** Content and rule version: bump when seeded outcomes or offer meanings change. */
export const SURVIVAL_CONTENT_VERSION = 'rumor-economy-v3';
export type SurvivalUpgradeEffects = {
  trapDamage?: number;
  trapMaterialCost?: number;
  trapRearmCost?: number;
  defenderHp?: number;
  defenderLootCost?: number;
  capacity?: number;
  lairMaterialCost?: number;
  treasuryMaterialCost?: number;
  shelteredDamage?: number;
  beforeRaidRumor?: number;
  lootGrant?: number;
  materialsGrant?: number;
  rumorGrant?: number;
  trapMaterialRefund?: number;
  isolatedGuardDamage?: number;
  fungusBudget?: number;
  fungusLairRange?: number;
};
type UpgradeDefinition = {
  label: string;
  description: string;
  repeatable: boolean;
  effects: Readonly<SurvivalUpgradeEffects>;
};
const sharp = { trapDamage: 2, beforeRaidRumor: 2 } as const;
const springs = { trapMaterialCost: -1, trapRearmCost: 1 } as const;
const stout = { defenderHp: 3, capacity: -1 } as const;
const bedding = { lairMaterialCost: -1, defenderLootCost: 1 } as const;
const shelter = { shelteredDamage: 1, treasuryMaterialCost: 2 } as const;
const quiet = { beforeRaidRumor: -2, trapDamage: -1 } as const;
const credit = { lootGrant: 3, rumorGrant: 3 } as const;
const delivery = { materialsGrant: 4, rumorGrant: 4 } as const;
const change = { lootGrant: 1, materialsGrant: 1, rumorGrant: 2 } as const;

export const survivalUpgradeDefinitions = {
  'reclamation-club': {
    label: 'Reclamation club',
    effects: { trapMaterialRefund: 1, trapDamage: -1 },
    description: 'A trap that fires recovers 1 Material; disarmed traps recover nothing. Traps deal 1 less damage (minimum 1). Rearming is still paid and manual.',
    repeatable: false,
  },
  'lone-watch': {
    label: 'Lone watch',
    effects: { isolatedGuardDamage: 2, capacity: -1 },
    description: 'A Rat or Goblin inside its assigned Guard Zone deals +2 damage while no other defender is within 1 tile. Capacity falls by 1; existing occupants keep their beds.',
    repeatable: false,
  },
  'spore-network': {
    label: 'Spore network',
    effects: { fungusBudget: 2, fungusLairRange: 3, defenderLootCost: 1 },
    description: 'Fungus gains 2 healing HP per raid (8 total). It can also heal within 3 steps entirely through connected Lair tiles; ordinary open-path range stays 2. Each defender costs 1 extra Loot to hire.',
    repeatable: false,
  },
  'sharp-scrap': {
    label: 'Sharpened scrap',
    effects: sharp,
    description: `Traps deal +${sharp.trapDamage} damage. Cellar engineering adds +${sharp.beforeRaidRumor} Rumor before every raid.`,
    repeatable: false,
  },
  'salvaged-springs': {
    label: 'Salvaged springs',
    effects: springs,
    description: `New traps cost ${-springs.trapMaterialCost} fewer Material. Each rearm costs ${springs.trapRearmCost} extra Material.`,
    repeatable: false,
  },
  'stout-defenders': {
    label: 'Stout defenders',
    effects: stout,
    description: `Defenders gain +${stout.defenderHp} maximum and current HP. Capacity falls by ${-stout.capacity}; existing occupants keep their beds.`,
    repeatable: false,
  },
  'dry-bedding': {
    label: 'Dry bedding',
    effects: bedding,
    description: `Lair tiles cost ${-bedding.lairMaterialCost} fewer Material. Hiring each defender costs ${bedding.defenderLootCost} extra Loot.`,
    repeatable: false,
  },
  'guarded-burrow': {
    label: 'Sheltered burrow',
    effects: shelter,
    description: `Defenders standing on a connected Lair of at least 2 tiles deal +${shelter.shelteredDamage} damage. Treasury tiles cost ${shelter.treasuryMaterialCost} extra Materials.`,
    repeatable: false,
  },
  'quiet-ledger': {
    label: 'Quiet ledger',
    effects: quiet,
    description: `Reduce pre-raid Rumor by ${-quiet.beforeRaidRumor}, including room pressure, to a minimum of zero. Traps deal ${-quiet.trapDamage} less damage (minimum 1).`,
    repeatable: false,
  },
  'village-credit': {
    label: 'Village credit',
    effects: credit,
    description: `Take ${credit.lootGrant} Loot now and gain ${credit.rumorGrant} Rumor. Emergency repeatable supplies.`,
    repeatable: true,
  },
  'scrap-delivery': {
    label: 'Scrap delivery',
    effects: delivery,
    description: `Take ${delivery.materialsGrant} Materials now and gain ${delivery.rumorGrant} Rumor. Emergency repeatable supplies.`,
    repeatable: true,
  },
  'loose-change': {
    label: 'Loose change',
    effects: change,
    description: `Take ${change.lootGrant} Loot and ${change.materialsGrant} Material now and gain ${change.rumorGrant} Rumor. Emergency repeatable supplies.`,
    repeatable: true,
  },
} as const satisfies Record<string, UpgradeDefinition>;
export type SurvivalUpgradeId = keyof typeof survivalUpgradeDefinitions;
export const coreSurvivalUpgradeIds: SurvivalUpgradeId[] = [
  'reclamation-club',
  'lone-watch',
  'spore-network',
  'sharp-scrap',
  'salvaged-springs',
  'stout-defenders',
  'dry-bedding',
  'guarded-burrow',
  'quiet-ledger',
];
export const fallbackSurvivalUpgradeIds: SurvivalUpgradeId[] = ['village-credit', 'scrap-delivery', 'loose-change'];
export function survivalUpgradeStyle(id: SurvivalUpgradeId): 'Traps' | 'Territory' | 'Support' | 'Economy' {
  if (['sharp-scrap', 'salvaged-springs', 'reclamation-club'].includes(id)) return 'Traps';
  if (['guarded-burrow', 'lone-watch'].includes(id)) return 'Territory';
  if (['stout-defenders', 'dry-bedding', 'spore-network'].includes(id)) return 'Support';
  return 'Economy';
}
