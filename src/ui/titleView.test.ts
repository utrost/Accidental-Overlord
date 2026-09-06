import { describe, expect, it } from 'vitest';
import { chapterMissionDefinitions, knownNuisanceMission, municipalDungeonRatingMission, playableMissionDefinitions, suspiciousFloorTechnologyMission, visibleWealthWasAMistakeMission } from '../simulation/missions';
import { createTitleOverlayView } from './titleView';

describe('title overlay view model', () => {
  it('introduces the task and first desktop move before play', () => {
    expect(createTitleOverlayView({ phase: 'preparing', started: false, compact: false })).toEqual({
      title: 'Accidental Overlord',
      subtitle: 'Jan Janssen owns a root cellar. Everyone else has mistaken it for a dungeon.',
      body: [
        'Task: protect Jan\'s Turnip Box through seven lessons.',
        'The box is turnips, not a relic chest. This distinction is lost on armed visitors.',
        'First: press R, then click a dug corridor to station one rat defender for 2 Loot.',
        'Build, dig, then press SPACE twice when ready.',
      ],
      buttonLabel: 'START CELLAR DEFENSE',
      action: 'start',
      backdropAlpha: 0.82,
      suppressBackgroundHud: true,
    });
  });

  it('uses touch labels on the compact task intro', () => {
    const view = createTitleOverlayView({ phase: 'preparing', started: false, compact: true });

    expect(view.subtitle).toContain('Jan Janssen');
    expect(view.body).toContain('First: tap MON, tap RAT, then tap a dug corridor to station one rat defender for 2 Loot.');
    expect(view.body.join(' ')).toContain('tap WAVE twice');
    expect(view.body.join(' ')).not.toContain('press R');
  });

  it('shows all six Chapter 1 missions as playable incidents on the start card', () => {
    const view = createTitleOverlayView({
      phase: 'preparing',
      started: false,
      compact: false,
      missions: chapterMissionDefinitions(1),
    });

    expect(view.subtitle).toBe('Chapter 1: Root Cellar Accident');
    expect(view.body).toEqual(expect.arrayContaining([
      'Save-free playtest selector: pick any implemented incident; no progress is stored.',
      '▶ Start Prologue: Root Cellar, Allegedly — 5–8 min',
      'Playable next: Visible Wealth Was A Mistake — 10–14 min',
      'Playable next: Suspicious Floor Technology — 10–16 min',
      'Playable next: Municipal Dungeon Rating — 10–16 min',
      'Playable next: Door With Aspirations — 10–16 min',
      'Playable finale: Known Nuisance — 14–20 min',
    ]));
    expect(view.missionButtons).toEqual([
      { missionId: 'root-cellar-allegedly', label: 'START PROLOGUE', primary: true },
      { missionId: 'visible-wealth-was-a-mistake', label: 'START VISIBLE WEALTH', primary: false },
      { missionId: 'suspicious-floor-technology', label: 'START SUSPICIOUS FLOOR', primary: false },
      { missionId: 'municipal-dungeon-rating', label: 'START MUNICIPAL RATING', primary: false },
      { missionId: 'door-with-aspirations', label: 'START DOOR ASPIRATIONS', primary: false },
      { missionId: 'known-nuisance', label: 'START KNOWN NUISANCE', primary: false },
    ]);
    expect(view.buttonLabel).toBe('START PROLOGUE');
  });

  it('adds hold-20 as a separate challenge button only after it is playable and keeps compact selector copy short', () => {
    const desktop = createTitleOverlayView({
      phase: 'preparing',
      started: false,
      compact: false,
      missions: playableMissionDefinitions(),
    });
    const compact = createTitleOverlayView({
      phase: 'preparing',
      started: false,
      compact: true,
      missions: playableMissionDefinitions(),
    });

    expect(desktop.body).toContain('Challenge available: Hold Twenty, Unfortunately — 20–35 min');
    expect(desktop.body.length).toBeLessThanOrEqual(4);
    expect(desktop.missionButtons?.at(-1)).toEqual({ missionId: 'hold-20', label: 'START HOLD 20', primary: false });
    expect(compact.body.join('\n')).toContain('Challenge: Hold 20');
    expect(compact.body.join('\n').length).toBeLessThanOrEqual(105);
    expect(compact.missionButtons).toHaveLength(7);
  });

  it('keeps the compact mission-start card short while counting playable and locked missions', () => {
    const view = createTitleOverlayView({
      phase: 'preparing',
      started: false,
      compact: true,
      missions: chapterMissionDefinitions(1),
    });

    expect(view.body).toHaveLength(2);
    expect(view.body.join('\n')).toContain('No saves');
    expect(view.body.join('\n')).toContain('▶ Prologue');
    expect(view.body.join('\n')).toContain('5 more');
    expect(view.body.join('\n')).toContain('Finale');
    expect(view.body.join('\n').length).toBeLessThanOrEqual(100);
  });

  it('keeps compact title-card body short enough to clear the start button', () => {
    const view = createTitleOverlayView({ phase: 'preparing', started: false, compact: true });

    expect(view.body).toHaveLength(3);
    expect(view.body.join('\n').length).toBeLessThanOrEqual(230);
  });

  it('switches to a one-button restart card after terminal phases', () => {
    expect(createTitleOverlayView({ phase: 'run-won', started: true, compact: true })).toMatchObject({
      title: 'Run survived',
      subtitle: 'Jan Janssen\'s Turnip Box endured seven lessons. That is probably how paperwork becomes overlordship.',
      buttonLabel: 'RESET AND TRY A STRANGER CELLAR',
      action: 'reset',
      suppressBackgroundHud: true,
    });
    expect(createTitleOverlayView({ phase: 'game-over', started: true, compact: false })).toMatchObject({
      title: 'Turnip Box smashed',
      subtitle: 'The heroes are confused but victorious. Jan is taking notes.',
      buttonLabel: 'RESET AND TRY AGAIN',
      action: 'reset',
    });
  });

  it('uses active mission terminal card copy when a selected mission ends', () => {
    expect(createTitleOverlayView({ phase: 'run-won', started: true, compact: false, mission: visibleWealthWasAMistakeMission })).toMatchObject({
      title: 'Visible Wealth survived',
      subtitle: 'The Treasury was both budget and bait, and Jan survived the accounting lesson.',
      buttonLabel: 'RESET AND TRY ANOTHER INCIDENT',
      action: 'reset',
    });
    expect(createTitleOverlayView({ phase: 'game-over', started: true, compact: true, mission: visibleWealthWasAMistakeMission })).toMatchObject({
      title: 'Visible Wealth lost',
      subtitle: 'The thieves have opinions about visible wealth. Jan has a smashed Turnip Box.',
      buttonLabel: 'RESET AND TRY AGAIN',
      action: 'reset',
    });
  });
});
