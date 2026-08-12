export const balance = {
  initialResources: { loot: 18, materials: 0, rumor: 0 },
  heartHp: 20,
  wave: {
    spawnIntervalMs: 650,
    maxHeroes: 10,
    rumorPerHero: 12,
    doubleSpecialistMinWave: 4,
    doubleSpecialistRumor: 15,
  },
} as const;
