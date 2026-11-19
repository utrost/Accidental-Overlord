/** Short contracts are fixed rules, independent of the seed's random streams. */
export const survivalContracts = {
  standard: {
    label: 'Rumor Economy', raids: 12, loot: 26, materials: 18, defenderCap: 24, digMaterials: 2,
    description: 'Twelve seeded raids, all tools, three upgrade choices. Finish here or explicitly continue.',
    lesson: 'Choose a defense approach, maintain it, and decide whether to expose another entrance.',
  },
  'scrap-shortage': {
    label: 'Scrap shortage', raids: 12, loot: 26, materials: 8, defenderCap: 24, digMaterials: 1,
    description: '12 raids. Start with 8 Materials; digging yields only 1 Material. Traps and rooms compete for scarce supplies.',
    lesson: 'Protect a compact route. Reclamation and careful rearming stretch the supply budget.',
  },
  'small-crew': {
    label: 'Small crew', raids: 15, loot: 26, materials: 18, defenderCap: 6, digMaterials: 2,
    description: '15 raids. At most 6 defenders, including Goose and Fungus. Passive arrivals obey the same limit.',
    lesson: 'Every bed matters. Combine a few strong posts with traps and deliberate support placement.',
  },
  'split-cellar': {
    label: 'Split cellar', raids: 18, loot: 20, materials: 22, defenderCap: 24, digMaterials: 2,
    description: '18 raids. The eastern store and its entrance are open from raid 1. Its Treasury adds 6 starting Loot; every raid previews the chosen approach.',
    lesson: 'Defend two announced approaches. Repost between raids or invest in coverage for both.',
  },
} as const;
export type SurvivalContractId = keyof typeof survivalContracts;
export function isSurvivalContract(id: string): id is SurvivalContractId { return Object.hasOwn(survivalContracts, id); }
