import { getRatCapacity, getRoomCounts, resourceLabels } from '../gameLogic';
import type { GamePhase, GameState } from '../simulation/state';
import { createThreatSummary } from './heroIntentView';

export type HudMode = 'dig' | 'rat' | 'pan' | 'treasury' | 'lair' | 'guard' | 'trap';

export type HudViewInput = {
  state: GameState;
  mode: HudMode;
  compact: boolean;
};

export function createHudLines({ state, mode, compact }: HudViewInput): string[] {
  const summary = `Def:${state.stats.heroesDefeated} Rats:${state.stats.ratsLost} Surv:${state.stats.wavesSurvived}`;
  const rooms = getRoomCounts(state.rooms);
  const guardZoneCount = state.guardZones.flat().filter(Boolean).length;
  const trapCount = state.traps.flat().filter(Boolean).length;
  const armedTrapCount = state.traps.flat().filter(trap => trap && trap.usesRemaining > 0).length;
  const firedTrapCount = trapCount - armedTrapCount;
  const ratCapacity = getRatCapacity(state.rooms);
  const trapSummary = firedTrapCount > 0
    ? `Spike:${armedTrapCount} armed / ${firedTrapCount} fired`
    : `Spike:${armedTrapCount}/${trapCount}`;
  const roomSummary = `T:${rooms.treasury} Lair:${rooms.lair} G:${guardZoneCount} ${trapSummary} Rats:${state.creatures.length}/${ratCapacity}`;
  const phase = compactPhase(state.phase);
  const threatSummary = createThreatSummary(state.heroes);

  return compact
    ? [
        `AO ${phase} ${mode.toUpperCase()}  L:${state.resources.loot} M:${state.resources.materials} R:${state.resources.rumor} Box:${state.heartHp} W:${state.wave}`,
        `${roomSummary}  ${summary}  ${threatSummary}`,
      ]
    : [
        'Accidental Overlord — greybox',
        `Phase: ${state.phase}   Mode: ${mode.toUpperCase()}   ${resourceLabels.loot}: ${state.resources.loot}   ${resourceLabels.materials}: ${state.resources.materials}   ${resourceLabels.rumor}: ${state.resources.rumor}   ${resourceLabels.turnipBox}: ${state.heartHp}   Wave: ${state.wave}`,
        `${roomSummary}   ${summary}   Loot gained: ${state.stats.lootGained}   Materials gained: ${state.stats.materialsGained}`,
        threatSummary,
        'D: dig   R: rat   G: guard   S: spike trap   T: treasury   L: lair   P: pan   Wheel/+/-: zoom   SPACE: wave   H: hero   C: reset',
      ];
}

function compactPhase(phase: GamePhase): string {
  if (phase === 'wave-active') return 'WAVE';
  if (phase === 'wave-complete') return 'DONE';
  if (phase === 'game-over') return 'OVER';
  return 'PREP';
}
