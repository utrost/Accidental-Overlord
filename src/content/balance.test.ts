import { describe, expect, it } from 'vitest';
import { balance } from './balance';

describe('balance constants', () => {
  it('captures the current greybox resource and heart defaults in one place', () => {
    expect(balance.initialResources).toEqual({ loot: 18, materials: 0, rumor: 0 });
    expect(balance.heartHp).toBe(20);
  });

  it('captures current rat, hero, and wave tuning without importing Phaser', () => {
    expect(balance.rat).toMatchObject({ costLoot: 2, hp: 5, damage: 2, moveCooldown: 0.45, attackCooldown: 0.7 });
    expect(balance.hero).toMatchObject({ baseHp: 6, hpPerWave: 1, moveRate: 1.65, attackDamage: 1, attackInterval: 0.8 });
    expect(balance.wave).toMatchObject({ spawnIntervalMs: 650, maxHeroes: 10 });
  });
});
