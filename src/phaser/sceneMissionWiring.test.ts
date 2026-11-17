import { describe, expect, it } from 'vitest';
import { createSceneRunStateForMission } from './sceneState';
import { createRuntimeClock, startRuntimeWave, runtimeOptionsForMission } from '../simulation/runtime';
import { createGameStateForMission, getMission } from '../simulation/missions';
import { createHudLines } from '../ui/hudView';
import { createChallengeMilestoneOverlayView } from '../ui/challengeMilestoneView';

describe('scene mission flow contracts', () => {
  it('selects fresh mission resources and collections after an unrestricted run', () => {
    const old = createSceneRunStateForMission('known-nuisance')!;
    old.resources.loot = 0;
    old.wave = 5;
    old.doors[0][1] = { state: 'open' };
    const selected = createSceneRunStateForMission('suspicious-floor-technology')!;
    expect(selected.missionId).toBe('suspicious-floor-technology');
    expect(selected.wave).toBe(0);
    expect(selected.resources).toEqual(getMission(selected.missionId)!.startingResources);
    expect(selected.doors.flat().some(Boolean)).toBe(false);
  });

  it('shows the selected finale roster before starting that same runtime plan', () => {
    const mission = getMission('known-nuisance')!;
    const state = createGameStateForMission(mission.id)!;
    const hud = createHudLines({ state, mission, mode: 'dig', compact: true, condensed: true }).join('\n');
    const plan = startRuntimeWave(state, createRuntimeClock(), mission)!;
    expect(hud).toContain('2 heroes — 1 fighter, 1 thief');
    expect(plan.heroKinds).toEqual(['fighter', 'thief']);
  });

  it('sets mission victory thresholds independently of the prologue', () => {
    expect(runtimeOptionsForMission(getMission('visible-wealth-was-a-mistake'))).toMatchObject({ winWave: 4 });
    expect(runtimeOptionsForMission(getMission('known-nuisance'))).toMatchObject({ winWave: 5 });
    expect(runtimeOptionsForMission(getMission('hold-20'))).toMatchObject({ winWave: 20 });
  });

  it('returns only challenge milestone cards, with preparation before the next wave', () => {
    const input = { missionId: 'hold-20', completedWave: 5, compact: true };
    expect(createChallengeMilestoneOverlayView(input)?.buttonLabel).toBe('PREPARE FOR WAVE 6');
    expect(createChallengeMilestoneOverlayView({ ...input, missionId: 'known-nuisance' })).toBeNull();
    expect(createChallengeMilestoneOverlayView({ ...input, completedWave: 6 })).toBeNull();
  });
});
