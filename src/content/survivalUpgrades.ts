/** Content and rule version: bump when seeded outcomes or offer meanings change. */
export const SURVIVAL_CONTENT_VERSION = 'rumor-economy-v2';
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
  'sharp-scrap',
  'salvaged-springs',
  'stout-defenders',
  'dry-bedding',
  'guarded-burrow',
  'quiet-ledger',
];
export const fallbackSurvivalUpgradeIds: SurvivalUpgradeId[] = ['village-credit', 'scrap-delivery', 'loose-change'];
