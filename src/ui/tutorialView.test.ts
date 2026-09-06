import { describe, expect, it } from 'vitest';
import { doorWithAspirationsMission, knownNuisanceMission, municipalDungeonRatingMission, rootCellarAllegedlyMission, suspiciousFloorTechnologyMission, visibleWealthWasAMistakeMission } from '../simulation/missions';
import { createInitialGameState } from '../simulation/state';
import { createTutorialView } from './tutorialView';

describe('tutorial view model', () => {
  it('leaves the initial rat-placement briefing to the intro screen', () => {
    const state = createInitialGameState();

    expect(createTutorialView(state, 'dig')).toEqual({ intro: '', line: '' });
  });

  it('keeps compact first-run HUD prompts empty because the intro screen uses touch labels', () => {
    const state = createInitialGameState();

    expect(createTutorialView(state, 'dig', { compact: true })).toEqual({ intro: '', line: '' });
  });

  it('introduces Mission 1 by name after the chapter selector starts the prologue', () => {
    const state = createInitialGameState();

    expect(createTutorialView(state, 'dig', { mission: rootCellarAllegedlyMission })).toEqual({
      intro: 'Mission 1: Root Cellar, Allegedly.',
      line: 'Tutorial: Dig a short route, station one rat, then start the first confused Fighter wave.',
    });
  });

  it('uses compact Mission 1 guidance with visible touch labels', () => {
    const state = createInitialGameState();

    expect(createTutorialView(state, 'dig', { compact: true, mission: rootCellarAllegedlyMission }).line)
      .toBe('Tutorial: Tap DIG to shape the route, tap MON/RAT on the corridor, then WAVE twice for the first confused Fighter.');
  });

  it('tells the player how to make Materials after placing a first rat', () => {
    const state = createInitialGameState();
    state.creatures = [{ id: 'rat-1', kind: 'rat', row: 0, col: 1, hp: 5, cooldown: 0 }];
    state.resources.loot = 16;

    const view = createTutorialView(state, 'rat');

    expect(view.intro).toBe('');
    expect(view.line).toBe('Tutorial: Need Materials for Guard/Trap/Rooms? Press D and click adjacent rock: -1 Loot, +2 Materials, +1 Rumor.');
  });

  it('points to the next structure once the player has materials and a rat', () => {
    const state = createInitialGameState();
    state.creatures = [{ id: 'rat-1', kind: 'rat', row: 0, col: 1, hp: 5, cooldown: 0 }];
    state.resources.loot = 15;
    state.resources.materials = 2;
    state.resources.rumor = 1;

    const view = createTutorialView(state, 'dig');

    expect(view.line).toBe('Tutorial: You have Materials. Press G for a Guard Zone or S for a Spike Trap, click a dug tile, then SPACE when ready.');
  });

  it('gets out of the way once the first wave has started', () => {
    const state = createInitialGameState();
    state.phase = 'wave-active';

    expect(createTutorialView(state, 'dig')).toEqual({ intro: '', line: '' });
  });

  it('introduces Mission 2 as a Treasury-and-Thief lesson before the first wave', () => {
    const state = createInitialGameState();
    state.resources = { loot: 20, materials: 4, rumor: 4 };

    expect(createTutorialView(state, 'treasury', { mission: visibleWealthWasAMistakeMission })).toEqual({
      intro: 'Mission 2: Visible Wealth Was A Mistake.',
      line: 'Tutorial: Build one reachable Treasury, then station a rat where thieves must pass. The shiny box is budget and bait.',
    });
  });

  it('uses compact Mission 2 guidance with visible touch labels', () => {
    const state = createInitialGameState();
    state.resources = { loot: 20, materials: 4, rumor: 4 };

    expect(createTutorialView(state, 'treasury', { compact: true, mission: visibleWealthWasAMistakeMission }).line)
      .toBe('Tutorial: Tap TRES for one reachable Treasury, then tap MON/RAT on the thief route. WAVE only after the shiny mistake has teeth.');
  });

  it('introduces Mission 3 as a trap-and-Scout lesson before the first wave', () => {
    const state = createInitialGameState();
    state.resources = { loot: 18, materials: 7, rumor: 6 };

    expect(createTutorialView(state, 'trap', { mission: suspiciousFloorTechnologyMission })).toEqual({
      intro: 'Mission 3: Suspicious Floor Technology.',
      line: 'Tutorial: Arm one Spike Trap on the route, station a rat nearby, and save Materials to rearm after the floor explains itself.',
    });
  });

  it('uses compact Mission 3 guidance with visible touch labels', () => {
    const state = createInitialGameState();
    state.resources = { loot: 18, materials: 7, rumor: 6 };

    expect(createTutorialView(state, 'trap', { compact: true, mission: suspiciousFloorTechnologyMission }).line)
      .toBe('Tutorial: Tap BUILD/TRAP on the route, tap MON/RAT nearby, then WAVE. After FIRED, tap the trap and REARM before Scouts arrive.');
  });

  it('introduces Mission 4 as an Inspector evidence and escape lesson before the first wave', () => {
    const state = createInitialGameState();
    state.resources = { loot: 18, materials: 8, rumor: 11 };

    expect(createTutorialView(state, 'guard', { mission: municipalDungeonRatingMission })).toEqual({
      intro: 'Mission 4: Municipal Dungeon Rating.',
      line: 'Tutorial: Build one suspicious Guard Zone or trap as evidence, station rats on the exit route, and stop Inspectors after they file paperwork.',
    });
  });

  it('uses compact Mission 4 guidance with visible touch labels', () => {
    const state = createInitialGameState();
    state.resources = { loot: 18, materials: 8, rumor: 11 };

    expect(createTutorialView(state, 'guard', { compact: true, mission: municipalDungeonRatingMission }).line)
      .toBe('Tutorial: Tap BUILD/GUARD or BUILD/TRAP to create evidence, tap MON/RAT on the exit route, then stop Inspectors before paperwork escapes.');
  });

  it('introduces Mission 5 as a Door delay lesson before the first wave', () => {
    const state = createInitialGameState();
    state.resources = { loot: 18, materials: 6, rumor: 8 };

    expect(createTutorialView(state, 'door', { mission: doorWithAspirationsMission })).toEqual({
      intro: 'Mission 5: Door With Aspirations.',
      line: 'Tutorial: Build one Door on a redundant corridor to buy time, but remember thieves and veteran fighters can open rural architecture.',
    });
  });

  it('uses compact Mission 5 guidance with visible touch labels', () => {
    const state = createInitialGameState();
    state.resources = { loot: 18, materials: 6, rumor: 8 };

    expect(createTutorialView(state, 'door', { compact: true, mission: doorWithAspirationsMission }).line)
      .toBe('Tutorial: Tap BUILD/DOOR on a redundant corridor, tap MON/RAT near the delayed route, then WAVE. Doors buy time; they do not solve doors.');
  });

  it('introduces Mission 6 as a combined Chapter 1 finale before the first wave', () => {
    const state = createInitialGameState();
    state.resources = { loot: 24, materials: 12, rumor: 14 };

    expect(createTutorialView(state, 'guard', { mission: knownNuisanceMission })).toEqual({
      intro: 'Mission 6: Known Nuisance.',
      line: 'Tutorial: This is the Chapter 1 finale. Build one budget, one delay, one trap, and one guarded exit before everyone arrives with opinions.',
    });
  });

  it('uses compact Mission 6 guidance with visible touch labels', () => {
    const state = createInitialGameState();
    state.resources = { loot: 24, materials: 12, rumor: 14 };

    expect(createTutorialView(state, 'guard', { compact: true, mission: knownNuisanceMission }).line)
      .toBe('Tutorial: Finale: use TRES, TRAP, DOOR, GUARD, and MON/RAT together. Keep evidence and loot guarded before WAVE.');
  });
});
