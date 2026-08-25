import type { GamePhase } from '../simulation/state';

export type TitleOverlayAction = 'start' | 'reset' | 'start-wave';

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
      subtitle: 'Jan Janssen\'s Turnip Box endured seven lessons. That is probably how paperwork becomes overlordship.',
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
      subtitle: 'The heroes are confused but victorious. Jan is taking notes.',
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
    subtitle: 'Jan Janssen owns a root cellar. Everyone else has mistaken it for a dungeon.',
    body: compact
      ? [
          'Jan\'s Turnip Box is turnips, not a relic chest.',
          'First: tap MON, tap RAT, then tap a dug corridor to station one rat defender for 2 Loot.',
          'Build, dig, then tap WAVE twice when ready.',
        ]
      : [
          'Task: protect Jan\'s Turnip Box through seven lessons.',
          'The box is turnips, not a relic chest. This distinction is lost on armed visitors.',
          'First: press R, then click a dug corridor to station one rat defender for 2 Loot.',
          'Build, dig, then press SPACE twice when ready.',
        ],
    buttonLabel: 'START CELLAR DEFENSE',
    action: 'start',
    backdropAlpha: 0.82,
    suppressBackgroundHud: true,
  };
}
