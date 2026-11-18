import { holdTwentyMilestoneForCompletedWave } from '../simulation/holdTwentyChallenge';
import type { GameState } from '../simulation/state';
import { createRunEndingView } from './runEndingView';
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
  state?: GameState;
};

type StoryRecap = {
  world: string;
  jan: string;
  next: string;
};

const holdTwentyStoryRecaps: Record<5 | 10 | 15 | 20, { full: StoryRecap; compact: StoryRecap }> = {
  5: {
    full: {
      world: 'the village now believes Jan’s cellar has opening hours.',
      jan: 'suspects the turnip crate label was too formal.',
      next: 'mixed parties are coming. Repair the route, rearm traps, and keep Treasury bait defended.',
    },
    compact: {
      world: 'the village thinks the cellar has hours.',
      jan: 'blames an overly formal turnip label.',
      next: 'repair, rearm, guard the shiny bait.',
    },
  },
  10: {
    full: {
      world: 'survivors report a maintained hostile agricultural facility.',
      jan: 'has begun keeping spare rats and a list titled “things heroes keep stepping on.”',
      next: 'maintenance matters now. Replace defenders, rearm teeth, and stop escape stories.',
    },
    compact: {
      world: 'survivors report a maintained hostile farm room.',
      jan: 'keeps spare rats and a stepping-on list.',
      next: 'replace defenders, rearm teeth, stop escapes.',
    },
  },
  15: {
    full: {
      world: 'A municipal file now exists. Nobody agrees who opened it, but it has tabs.',
      jan: 'learned that one door, one trap, and one rat can count as infrastructure.',
      next: 'Guard evidence routes before the final complaints arrive.',
    },
    compact: {
      world: 'A municipal file now exists, with tabs.',
      jan: 'learned rats plus doors count as infrastructure.',
      next: 'Guard evidence routes before final complaints.',
    },
  },
  20: {
    full: {
      world: 'the cellar is now officially a known nuisance.',
      jan: 'The turnips are safe. Jan remains legally confused.',
      next: 'you survived the proven 20-wave challenge without starting a 100-wave chronicle.',
    },
    compact: {
      world: 'the cellar is officially a known nuisance.',
      jan: 'The turnips are safe. Jan is legally confused.',
      next: '20 waves held; no 100-wave chronicle today.',
    },
  },
};

export function createChallengeMilestoneOverlayView({ missionId, completedWave, compact, state }: ChallengeMilestoneOverlayInput): ChallengeMilestoneOverlayView | null {
  if (missionId !== 'hold-20') return null;
  const mission = getMission(missionId);
  const milestone = holdTwentyMilestoneForCompletedWave(completedWave);
  if (!mission || !milestone) return null;

  const nextWave = completedWave + 1;
  const recap = holdTwentyStoryRecaps[milestone.completedWave][compact ? 'compact' : 'full'];
  return {
    eyebrow: 'RUMOR RECAP',
    title: milestone.title,
    subtitle: `${mission.title} · Wave ${completedWave}/${mission.winCondition.wavesRequired} held`,
    body: [
      `World: ${recap.world}`,
      `Jan: ${recap.jan}`,
      `Next: ${recap.next}`,
      ...(milestone.terminal && state ? [createRunEndingView(state, mission).summary] : []),
    ],
    buttonLabel: milestone.terminal ? 'RESET AND TRY ANOTHER INCIDENT' : `PREPARE FOR WAVE ${nextWave}`,
    terminal: milestone.terminal,
    backdropAlpha: 0.76,
    suppressBackgroundHud: true,
  };
}
