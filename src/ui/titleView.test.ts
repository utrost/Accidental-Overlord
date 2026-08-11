import { describe, expect, it } from 'vitest';
import { createTitleOverlayView } from './titleView';

describe('title overlay view model', () => {
  it('introduces the premise and gives a single start action before play', () => {
    expect(createTitleOverlayView({ phase: 'preparing', started: false, compact: false })).toEqual({
      title: 'Accidental Overlord',
      subtitle: 'A farmer, a root cellar, and a misunderstanding with strategic consequences.',
      body: [
        'Protect the Turnip Box through five waves.',
        'Dig corridors, station rats, build rooms and traps, then start the wave.',
        'SPACE / START begins. RESET restarts.',
      ],
      buttonLabel: 'START CELLAR DEFENSE',
      action: 'start',
      backdropAlpha: 0.82,
      suppressBackgroundHud: true,
    });
  });

  it('switches to a one-button restart card after terminal phases', () => {
    expect(createTitleOverlayView({ phase: 'run-won', started: true, compact: true })).toMatchObject({
      title: 'Run survived',
      buttonLabel: 'RESET AND TRY A STRANGER CELLAR',
      action: 'reset',
      suppressBackgroundHud: true,
    });
    expect(createTitleOverlayView({ phase: 'game-over', started: true, compact: false })).toMatchObject({
      title: 'Turnip Box smashed',
      buttonLabel: 'RESET AND TRY AGAIN',
      action: 'reset',
    });
  });
});
