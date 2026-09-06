import { describe, expect, it } from 'vitest';
import { createChallengeMilestoneOverlayView } from './challengeMilestoneView';

describe('challenge milestone overlay view model', () => {
  it('turns hold-20 milestone data into short continue cards', () => {
    expect(createChallengeMilestoneOverlayView({ missionId: 'hold-20', completedWave: 5, compact: false })).toEqual({
      eyebrow: 'CHALLENGE MILESTONE',
      title: 'Complaint received',
      subtitle: 'Hold Twenty, Unfortunately · Wave 5/20 held',
      body: [
        'Jan has been informed that his cellar now has hours. Continue without opening a shop.',
        'Next: repair, rearm, and start wave 6 when ready.',
      ],
      buttonLabel: 'CONTINUE TO WAVE 6',
      terminal: false,
      backdropAlpha: 0.76,
      suppressBackgroundHud: true,
    });
  });

  it('uses terminal copy for the final hold-20 milestone and stays compact enough for phone cards', () => {
    const view = createChallengeMilestoneOverlayView({ missionId: 'hold-20', completedWave: 20, compact: true });

    expect(view).not.toBeNull();
    expect(view).toMatchObject({
      title: 'Twenty held, unfortunately',
      subtitle: 'Hold Twenty, Unfortunately · Wave 20/20 held',
      buttonLabel: 'RESET AND TRY ANOTHER INCIDENT',
      terminal: true,
    });
    expect(view!.body.join('\n').length).toBeLessThanOrEqual(180);
  });

  it('returns null for non-challenge waves and unknown missions', () => {
    expect(createChallengeMilestoneOverlayView({ missionId: 'hold-20', completedWave: 6, compact: false })).toBeNull();
    expect(createChallengeMilestoneOverlayView({ missionId: 'known-nuisance', completedWave: 5, compact: false })).toBeNull();
  });
});
