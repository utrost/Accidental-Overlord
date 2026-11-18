export const survivalUpgradeDefinitions = {
  'sharp-scrap': {
    label: 'Sharpened scrap',
    description: 'Traps deal +2 damage. Cellar engineering adds +2 Rumor before every raid.',
    repeatable: false,
  },
  'salvaged-springs': {
    label: 'Salvaged springs',
    description: 'New traps cost 1 fewer Material. Each rearm costs 1 extra Material.',
    repeatable: false,
  },
  'stout-defenders': {
    label: 'Stout defenders',
    description: 'Defenders gain +3 maximum and current HP. Capacity falls by 1; existing occupants keep their beds.',
    repeatable: false,
  },
  'dry-bedding': {
    label: 'Dry bedding',
    description: 'Lair tiles cost 1 fewer Material. Hiring each defender costs 1 extra Loot.',
    repeatable: false,
  },
  'guarded-burrow': {
    label: 'Sheltered burrow',
    description:
      'Defenders standing on a connected Lair of at least 2 tiles deal +1 damage. Treasury tiles cost 2 extra Materials.',
    repeatable: false,
  },
  'quiet-ledger': {
    label: 'Quiet ledger',
    description:
      'Reduce pre-raid Rumor by 2, including room pressure, to a minimum of zero. Traps deal 1 less damage (minimum 1).',
    repeatable: false,
  },
  'village-credit': {
    label: 'Village credit',
    description: 'Take 3 Loot now and gain 3 Rumor. Emergency repeatable supplies.',
    repeatable: true,
  },
  'scrap-delivery': {
    label: 'Scrap delivery',
    description: 'Take 4 Materials now and gain 4 Rumor. Emergency repeatable supplies.',
    repeatable: true,
  },
  'loose-change': {
    label: 'Loose change',
    description: 'Take 1 Loot and 1 Material now and gain 2 Rumor. Emergency repeatable supplies.',
    repeatable: true,
  },
} as const;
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
