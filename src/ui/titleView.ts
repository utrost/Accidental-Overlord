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

export function createTitleOverlayView({ phase, compact }: TitleOverlayInput): TitleOverlayView {
  if (phase === 'run-won') {
    return {
      title: 'Run survived',
      subtitle: 'The Turnip Box endured seven lessons. That is probably how paperwork becomes overlordship.',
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
        'The box fell before the seven-lesson prologue was complete.',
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
    subtitle: 'Tonight the cellar becomes a dungeon, whether you meant it or not.',
    body: [
      'Task: protect the Turnip Box through seven lessons.',
      compact
        ? 'First: tap MON, tap RAT, then tap a dug corridor to station one rat defender for 2 Loot.'
        : 'First: press R, then click a dug corridor to station one rat defender for 2 Loot.',
      compact
        ? 'Build, dig, then tap WAVE twice when ready.'
        : 'Build, dig, then press SPACE twice when ready.',
    ],
    buttonLabel: 'START CELLAR DEFENSE',
    action: 'start',
    backdropAlpha: 0.82,
    suppressBackgroundHud: true,
  };
}
