import { describe, expect, it } from 'vitest';
import { createGameStateForMission, playableMissionDefinitions, resolveMissionUnlockedActions, suspiciousFloorTechnologyMission, municipalDungeonRatingMission, knownNuisanceMission, holdTwentyUnfortunatelyMission, doorWithAspirationsMission } from '../simulation/missions';
import { createNextWavePlan } from '../simulation/wavePlanning';
import { createRuntimeClock, startRuntimeWave } from '../simulation/runtime';
import { createWavePreviewView } from './wavePreviewView';
import { createPrepRiskView } from './prepRiskView';
import { createPostWaveDialogueLines } from './postWaveDialogueView';
import { createMechanicIntroView, shouldShowMechanicIntro } from './mechanicIntroView';

describe('selected mission guidance', () => {
  it('previews exactly the roster that runtime spawns for every playable wave', () => {
    for (const mission of playableMissionDefinitions()) {
      for (const wave of mission.wavePlan.waves) {
        const state = createGameStateForMission(mission.id)!;
        state.wave = wave - 1;
        const plan = createNextWavePlan(state, mission);
        const preview = createWavePreviewView(state, mission);
        expect(preview.summary, `${mission.id}/${wave}`).toContain(`${plan.heroesToSpawn} ${plan.heroesToSpawn === 1 ? 'hero' : 'heroes'}`);
        for (const kind of ['fighter', 'thief', 'scout', 'inspector'] as const) {
          const count = plan.heroKinds.filter(hero => hero === kind).length;
          const word = count === 1 ? kind : kind === 'thief' ? 'thieves' : `${kind}s`;
          if (count) expect(preview.summary, `${mission.id}/${wave}`).toContain(`${count} ${word}`);
          else expect(preview.summary, `${mission.id}/${wave}`).not.toMatch(new RegExp(`\\d ${kind === 'thief' ? 'th(?:ief|ieves)' : kind + 's?'}`));
        }
        expect(startRuntimeWave(state, createRuntimeClock(), mission)?.heroKinds).toEqual(plan.heroKinds);
      }
    }
  });

  it('uses the real next roster for specialist risk warnings and map labels', () => {
    const state = createGameStateForMission(knownNuisanceMission.id)!;
    state.resources.rumor = 0;
    state.traps[0][3] = { kind: 'spike-trap', usesRemaining: 1 };
    state.wave = 1;
    expect(createPrepRiskView(state, { mission: knownNuisanceMission }).summary).toContain('Scout risk:');
    expect(createPrepRiskView(state, { mission: knownNuisanceMission }).summary).not.toContain('Inspector risk:');
    state.wave = 2;
    expect(createPrepRiskView(state, { mission: knownNuisanceMission }).summary).toContain('Inspector risk:');
    expect(createPrepRiskView(state, { mission: knownNuisanceMission }).summary).not.toContain('Scout risk:');
  });

  it('does not teach locked Treasury or Lair actions in the trap mission', () => {
    const state = createGameStateForMission(suspiciousFloorTechnologyMission.id)!;
    state.phase = 'wave-complete';
    state.wave = 2;
    const copy = createPostWaveDialogueLines(state, { compact: true, mission: suspiciousFloorTechnologyMission }).join('\n');
    expect(copy).toContain('Scout');
    expect(copy).not.toMatch(/build.*Treasury|Tap TRES|Press T|Tap LAIR|Press L/i);
    expect(resolveMissionUnlockedActions(suspiciousFloorTechnologyMission, 2)).not.toContain('place-treasury');
  });

  it('introduces the specialist on the mission wave that actually brings it', () => {
    expect(createMechanicIntroView(2, { compact: true, mission: suspiciousFloorTechnologyMission })?.title).toContain('SCOUT');
    expect(createMechanicIntroView(2, { compact: true, mission: municipalDungeonRatingMission })?.title).toContain('INSPECTOR');
    expect(shouldShowMechanicIntro(3, new Set(), suspiciousFloorTechnologyMission)).toBe(false);
    expect(shouldShowMechanicIntro(2, new Set([2]), suspiciousFloorTechnologyMission)).toBe(false);
    expect(createMechanicIntroView(3, { compact: true, mission: holdTwentyUnfortunatelyMission })).toBeNull();
    expect(createMechanicIntroView(4, { compact: true, mission: holdTwentyUnfortunatelyMission })?.title).toContain('INSPECTOR');
  });

  it('keeps challenge planning focused on maintenance instead of replaying prologue unlocks', () => {
    const state = createGameStateForMission(holdTwentyUnfortunatelyMission.id)!;
    state.phase = 'wave-complete';
    state.wave = 5;
    const copy = createPostWaveDialogueLines(state, { compact: true, mission: holdTwentyUnfortunatelyMission }).join('\n');
    expect(copy).toContain('maintenance');
    expect(copy).not.toContain('Lesson 6');
  });
  it('teaches the Door mission’s Thief as an opener without recommending its locked Treasury', () => {
    const view = createMechanicIntroView(2, { compact: true, mission: doorWithAspirationsMission })!;
    expect(view.title).toContain('DOOR OPENER');
    expect(view.body.join(' ')).toContain('no Treasury tool');
    expect(view.body.join(' ')).toContain('reopened route');
  });

  it.each([true, false])('introduces both first-wave finale roles (compact=%s)', compact => {
    const view = createMechanicIntroView(1, { compact, mission: knownNuisanceMission })!;
    expect(view.body.join(' ')).toContain('Fighter');
    expect(view.body.join(' ')).toContain('Thief');
    expect(view.body.join(' ')).toContain('Treasury');
    expect(shouldShowMechanicIntro(1, new Set(), knownNuisanceMission)).toBe(true);
  });

  it('only adds specialist route-cost labels where that upcoming role can pass Doors', () => {
    const state = createGameStateForMission(knownNuisanceMission.id)!;
    state.tiles[1][3].kind = 'dug';
    state.tiles[2][3].kind = 'dug';
    state.doors[1][3] = { state: 'closed' };
    state.traps[2][3] = { kind: 'spike-trap', usesRemaining: 1 };
    state.wave = 1; // Fighter + Scout; the Scout cannot open the Door.
    expect(createPrepRiskView(state, { mission: knownNuisanceMission }).tileLabels.some(label => label.row === 2 && label.col === 3 && label.text === 'PATH +')).toBe(false);
    state.wave = 0; // Fighter + Thief; the Thief can open it.
    expect(createPrepRiskView(state, { mission: knownNuisanceMission }).tileLabels.some(label => label.row === 2 && label.col === 3 && label.text === 'PATH +')).toBe(true);
  });

});
