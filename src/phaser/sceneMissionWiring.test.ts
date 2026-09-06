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

  it('starts and waves from the selected active mission instead of the default constant', () => {
    const main = mainSource;

    expect(main).toContain('private loadActiveMissionState(missionId = ACTIVE_MISSION_ID)');
    expect(main).toContain('createSceneRunStateForMission(missionId)');
    expect(main).toContain('private startSelectedMission(missionId: string)');
    expect(main).toContain('getMission(this.activeMissionId)');
    expect(main).not.toContain('getMission(ACTIVE_MISSION_ID)');
  });

  it('passes the active mission into renderer-free HUD and terminal-card copy', () => {
    const main = mainSource;

    expect(main).toContain('createHudLines({ state, mode: this.mode, compact, audioSettings: this.audioSettings, mission: this.currentMission() })');
    expect(main).toContain('createTitleOverlayView({ phase: this.phase, started: action === \'reset\', compact, missions: playableMissionDefinitions(), mission: this.currentMission() })');
    expect(main).toContain('private currentMission()');
  });

  it('uses mission runtime win waves and challenge milestone overlays in the Phaser scene', () => {
    const main = mainSource;

    expect(main).toContain('updateSimulation(state, deltaMs / 1000, activeMission ? {');
    expect(main).toContain('winWave: activeMission.winCondition.wavesRequired');
    expect(main).toContain('createChallengeMilestoneOverlayView');
    expect(main).toContain('showChallengeMilestoneOverlayIfReady(events)');
  });
});
