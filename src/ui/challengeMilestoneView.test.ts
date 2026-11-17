import { describe, expect, it } from 'vitest';
import { createGameStateForMission } from '../simulation/missions';
import { createChallengeMilestoneOverlayView } from './challengeMilestoneView';

describe('challenge milestone overlay view model', () => {
  it('turns hold-20 milestone data into short story recap cards', () => {
    expect(createChallengeMilestoneOverlayView({ missionId: 'hold-20', completedWave: 5, compact: false })).toEqual({
      eyebrow: 'RUMOR RECAP',
      title: 'Complaint received',
      subtitle: 'Hold Twenty, Unfortunately · Wave 5/20 held',
      body: [
        'World: the village now believes Jan’s cellar has opening hours.',
        'Jan: suspects the turnip crate label was too formal.',
        'Next: mixed parties are coming. Repair the route, rearm traps, and keep Treasury bait defended.',
      ],
      buttonLabel: 'PREPARE FOR WAVE 6',
      terminal: false,
      backdropAlpha: 0.76,
      suppressBackgroundHud: true,
    });
  });

  it('uses a four-beat story escalation across hold-20 milestone screens', () => {
    const wave10 = createChallengeMilestoneOverlayView({ missionId: 'hold-20', completedWave: 10, compact: false });
    const wave15 = createChallengeMilestoneOverlayView({ missionId: 'hold-20', completedWave: 15, compact: false });
    const wave20 = createChallengeMilestoneOverlayView({ missionId: 'hold-20', completedWave: 20, compact: false });

    expect(wave10?.body.join('\n')).toContain('maintained hostile agricultural facility');
    expect(wave10?.body.join('\n')).toContain('spare rats');
    expect(wave15?.body.join('\n')).toContain('A municipal file now exists');
    expect(wave15?.body.join('\n')).toContain('Guard evidence routes');
    expect(wave20?.body.join('\n')).toContain('officially a known nuisance');
    expect(wave20?.body.join('\n')).toContain('The turnips are safe');
  });

  it('keeps compact recap cards short enough for phone cards', () => {
    for (const completedWave of [5, 10, 15, 20]) {
      const view = createChallengeMilestoneOverlayView({ missionId: 'hold-20', completedWave, compact: true });
      expect(view).not.toBeNull();
      expect(view!.eyebrow).toBe('RUMOR RECAP');
      expect(view!.body).toHaveLength(3);
      expect(view!.body.join('\n').length).toBeLessThanOrEqual(230);
    }
  });

  it('uses terminal copy for the final hold-20 milestone', () => {
    const view = createChallengeMilestoneOverlayView({ missionId: 'hold-20', completedWave: 20, compact: true });

    expect(view).not.toBeNull();
    expect(view).toMatchObject({
      title: 'Twenty held, unfortunately',
      subtitle: 'Hold Twenty, Unfortunately · Wave 20/20 held',
      buttonLabel: 'RESET AND TRY ANOTHER INCIDENT',
      terminal: true,
    });
  });

  it('includes actual final challenge results instead of hiding them behind story prose', () => {
    const state = createGameStateForMission('hold-20')!;
    state.phase = 'run-won'; state.wave = 20; state.stats.wavesSurvived = 20;
    state.heartHp = 7; state.stats.heroesDefeated = 31; state.stats.ratsLost = 4;
    const view = createChallengeMilestoneOverlayView({ missionId: 'hold-20', completedWave: 20, compact: true, state });
    expect(view?.body.join(' ')).toContain('20/20 waves held · Box 7 HP · 31 heroes defeated · 4 defenders lost');
  });

  it('returns null for non-challenge waves and unknown missions', () => {
    expect(createChallengeMilestoneOverlayView({ missionId: 'hold-20', completedWave: 6, compact: false })).toBeNull();
    expect(createChallengeMilestoneOverlayView({ missionId: 'known-nuisance', completedWave: 5, compact: false })).toBeNull();
  });
});
