import { describe, expect, it } from 'vitest';
import { doorWithAspirationsMission, knownNuisanceMission, municipalDungeonRatingMission, suspiciousFloorTechnologyMission, visibleWealthWasAMistakeMission } from '../simulation/missions';
import { createInitialGameState } from '../simulation/state';
import { createDefenseGuidanceView } from './defenseGuidanceView';

describe('defense guidance view', () => {
  it('stays quiet before the player has resolved the first wave', () => {
    const state = createInitialGameState();

    expect(createDefenseGuidanceView(state)).toBe('');
  });

  it.each([
    [1, 'Hint: Lesson 2 is digging — carve one adjacent rock before spending, so Materials feel earned instead of mysterious.'],
    [2, 'Hint: Lesson 3 is Treasury bait — build one reachable Treasury and keep a rat near the route before the Thief arrives.'],
    [3, 'Hint: Lesson 4 is Lair support — add one connected Lair bed so defenders can be replaced reliably.'],
    [4, 'Hint: Lesson 5 is Trap vs Scout — arm one obvious Spike Trap and keep a defender close enough to punish the Scout.'],
    [5, 'Hint: Lesson 6 is Doors — use one redundant closed Door as a delay or redirect, not as the only path to the Turnip Box.'],
    [6, 'Hint: Lesson 7 is paperwork — Inspectors care about rooms, traps, and Guard Zones, so be ready to stop the escape after evidence is filed.'],
  ])('points completed wave %i at the next prologue lesson', (wave, hint) => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = wave;

    expect(createDefenseGuidanceView(state)).toBe(hint);
  });

  it('stays quiet after the prologue has ended', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 7;

    expect(createDefenseGuidanceView(state)).toBe('');
  });

  it('uses Mission 2 post-wave guidance instead of prologue lesson numbers', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';
    state.wave = 1;

    expect(createDefenseGuidanceView(state, visibleWealthWasAMistakeMission))
      .toBe('Hint: Next theft lesson — the next wave sends a Thief toward reachable Treasury Loot. Keep the bait reachable but guarded before wave 2.');
  });

  it('uses Mission 3 post-wave guidance for trap firing, rearming, and Scout counterplay', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';

    state.wave = 1;
    expect(createDefenseGuidanceView(state, suspiciousFloorTechnologyMission))
      .toBe('Hint: Rearm lesson — a fired Spike Trap is only a threatening floor rumor until you spend Materials to arm it again before Scouts arrive.');

    state.wave = 2;
    expect(createDefenseGuidanceView(state, suspiciousFloorTechnologyMission))
      .toBe('Hint: Scout lesson — Scouts disarm armed traps. Keep a rat close enough to intercept the Scout before it disarms a trap and escapes.');
  });

  it('uses Mission 4 post-wave guidance for evidence citations and paperwork escape risk', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';

    state.wave = 1;
    expect(createDefenseGuidanceView(state, municipalDungeonRatingMission))
      .toBe('Hint: Evidence lesson — rooms, traps, and Guard Zones are suspicious paperwork targets. Put rats where an Inspector must leave after filing.');

    state.wave = 2;
    expect(createDefenseGuidanceView(state, municipalDungeonRatingMission))
      .toBe('Hint: Citation lesson — filed evidence adds Rumor now; the real disaster is letting paperwork escape for more Rumor.');
  });

  it('uses Mission 5 post-wave guidance for Door delay and capable opener pressure', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';

    state.wave = 1;
    expect(createDefenseGuidanceView(state, doorWithAspirationsMission))
      .toBe('Hint: Next Door lesson — the next wave sends a Thief that can open Doors. Station rats where the reopened route leads.');

    state.wave = 2;
    expect(createDefenseGuidanceView(state, doorWithAspirationsMission))
      .toBe('Hint: Opener lesson — Thieves and wave-4 veteran Fighters can open Doors, so use the delay to let rats arrive.');
  });

  it('uses Mission 6 post-wave guidance to combine the earlier lessons without adding new rules', () => {
    const state = createInitialGameState();
    state.phase = 'wave-complete';

    state.wave = 1;
    expect(createDefenseGuidanceView(state, knownNuisanceMission))
      .toBe('Hint: Finale floor — the next wave brings a Scout. Rearm fired traps and keep a defender close enough to intercept it.');

    state.wave = 2;
    expect(createDefenseGuidanceView(state, knownNuisanceMission))
      .toBe('Hint: Finale paperwork — the next wave brings an Inspector and a Thief. Guard evidence, Treasury Loot, and their escape routes.');

    state.wave = 3;
    expect(createDefenseGuidanceView(state, knownNuisanceMission))
      .toBe('Hint: Finale maintenance — the next wave combines Scout disarming and Inspector citations. Rearm fired traps and guard evidence and escape routes.');

    state.wave = 4;
    expect(createDefenseGuidanceView(state, knownNuisanceMission))
      .toBe('Hint: Last Chapter 1 wave mixes every misunderstanding. Doors buy time, traps buy damage, rats buy Jan one more morning.');
  });
});
