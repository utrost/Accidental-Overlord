import type { GamePhase } from '../simulation/state';

export type TitleOverlayAction = 'start' | 'reset';

export type TitleOverlayView = {
  title: string;
  subtitle: string;
  body: string[];
  buttonLabel: string;
  action: TitleOverlayAction;
  backdropAlpha: number;
  suppressBackgroundHud: boolean;
};

export type TitleOverlayInput = {
  phase: GamePhase;
  started: boolean;
  compact: boolean;
};

export function createTitleOverlayView({ phase }: TitleOverlayInput): TitleOverlayView {
  if (phase === 'run-won') {
    return {
      title: 'Run survived',
      subtitle: 'The Turnip Box endured five waves. That is probably how paperwork becomes overlordship.',
      body: [
        'The cellar held. The heroes will now insist it was an organized dungeon.',
        'Reset for a fresh layout before the rumor gets ideas.',
      ],
      buttonLabel: 'RESET AND TRY A STRANGER CELLAR',
      action: 'reset',
      backdropAlpha: 0.82,
      suppressBackgroundHud: true,
    };
  }

  if (phase === 'game-over') {
    return {
      title: 'Turnip Box smashed',
      subtitle: 'The heroes are confused but victorious. The farmer is taking notes.',
      body: [
        'The box fell before the five-wave hold was complete.',
        'Reset, dig a better route, and make the cellar look less negotiable.',
      ],
      buttonLabel: 'RESET AND TRY AGAIN',
      action: 'reset',
      backdropAlpha: 0.82,
      suppressBackgroundHud: true,
    };
  }

  return {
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
  };
}
