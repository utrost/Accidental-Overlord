import { holdTwentyMilestoneForCompletedWave } from '../simulation/holdTwentyChallenge';
import { getMission } from '../simulation/missions';

export type ChallengeMilestoneOverlayView = {
  eyebrow: string;
  title: string;
  subtitle: string;
  body: string[];
  buttonLabel: string;
  terminal: boolean;
  backdropAlpha: number;
  suppressBackgroundHud: boolean;
};

export type ChallengeMilestoneOverlayInput = {
  missionId: string;
  completedWave: number;
  compact: boolean;
};

export function createChallengeMilestoneOverlayView({ missionId, completedWave, compact }: ChallengeMilestoneOverlayInput): ChallengeMilestoneOverlayView | null {
  if (missionId !== 'hold-20') return null;
  const mission = getMission(missionId);
  const milestone = holdTwentyMilestoneForCompletedWave(completedWave);
  if (!mission || !milestone) return null;

  const nextWave = completedWave + 1;
  return {
    eyebrow: 'CHALLENGE MILESTONE',
    title: milestone.title,
    subtitle: `${mission.title} · Wave ${completedWave}/${mission.winCondition.wavesRequired} held`,
    body: milestone.terminal
      ? [milestone.body]
      : [
          milestone.body,
          compact ? `Next: rearm, repair, then wave ${nextWave}.` : `Next: repair, rearm, and start wave ${nextWave} when ready.`,
        ],
    buttonLabel: milestone.terminal ? 'RESET AND TRY ANOTHER INCIDENT' : `CONTINUE TO WAVE ${nextWave}`,
    terminal: milestone.terminal,
    backdropAlpha: 0.76,
    suppressBackgroundHud: true,
  };
}
