import { describe, expect, it } from 'vitest';
import { balance } from './balance';

describe('balance constants', () => {
  it('captures the current greybox resource and heart defaults in one place', () => {
    expect(balance.initialResources).toEqual({ loot: 18, materials: 0, rumor: 0 });
    expect(balance.heartHp).toBe(20);
  });

  it('captures global run and wave tuning without entity stats', () => {
    expect(balance.wave).toMatchObject({
      spawnIntervalMs: 650,
      maxHeroes: 10,
      rumorPerHero: 12,
      doubleSpecialistMinWave: 4,
      doubleSpecialistRumor: 15,
    });
    expect(Object.keys(balance).sort()).toEqual(['heartHp', 'initialResources', 'wave']);
  });
});
