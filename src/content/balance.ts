export const balance = {
  initialResources: { loot: 18, materials: 0, rumor: 0 },
  heartHp: 20,
  rat: {
    costLoot: 2,
    hp: 5,
    damage: 2,
    moveCooldown: 0.45,
    attackCooldown: 0.7,
  },
  hero: {
    baseHp: 6,
    hpPerWave: 1,
    moveRate: 1.65,
    attackDamage: 1,
    attackInterval: 0.8,
  },
  thief: {
    baseHp: 4,
    stealLoot: 3,
    escapeRumor: 1,
  },
  wave: {
    spawnIntervalMs: 650,
    maxHeroes: 10,
  },
} as const;
