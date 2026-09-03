import { describe, expect, it } from 'vitest';
import mainSource from '../main.ts?raw';

describe('GameScene mission wiring', () => {
  it('uses the mission wave-plan adapter instead of hardcoding tutorial waves in the Phaser scene', () => {
    const main = mainSource;

    expect(main).toContain("from './simulation/missions'");
    expect(main).toContain('createMissionWavePlan');
    expect(main).not.toContain("from './simulation/tutorialWavePlan'");
    expect(main).not.toContain('createTutorialWavePlan(this.wave)');
  });
});
