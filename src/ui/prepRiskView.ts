import { getRoomCounts } from '../gameLogic';
import { trapDefinitions } from '../content/traps';
import type { GameState } from '../simulation/state';

export type PrepRiskTileLabel = {
  row: number;
  col: number;
  text: string;
  color: string;
};

export type PrepRiskView = {
  summary: string;
  tileLabels: PrepRiskTileLabel[];
};

export function createPrepRiskView(state: GameState): PrepRiskView {
  const rooms = getRoomCounts(state.rooms);
  const armedTrapCount = state.traps.flat().filter(trap => trap && trap.usesRemaining > 0).length;
  const firedTraps = state.traps.flat().filter(trap => trap && trap.usesRemaining <= 0);
  const firedTrapCount = firedTraps.length;
  const materialsToRearm = firedTraps.reduce((total, trap) => {
    if (!trap) return total;
    return total + (trapDefinitions[trap.kind].resetCost?.materials ?? 0);
  }, 0);

  const parts: string[] = [];
  if (rooms.treasury > 0) parts.push(`Risk: ${state.resources.loot} Loot in ${rooms.treasury} ${pluralize('Treasury', rooms.treasury)}`);
  else parts.push('no Treasury risk');

  if (armedTrapCount > 0 || firedTrapCount > 0) {
    parts.push(`Traps: ${armedTrapCount} armed / ${firedTrapCount} fired — need ${materialsToRearm} ${pluralize('Material', materialsToRearm)} to fully rearm`);
  } else {
    parts.push('no trap maintenance');
  }

  if (state.wave + 1 >= 3 && armedTrapCount > 0) {
    parts.push('Scout risk: armed traps may attract Scouts next wave');
  }

  return {
    summary: `Prep: ${parts.join('; ')}.`,
    tileLabels: createTileLabels(state),
  };
}

function createTileLabels(state: GameState): PrepRiskTileLabel[] {
  const labels: PrepRiskTileLabel[] = [];
  for (let row = 0; row < state.tiles.length; row += 1) {
    for (let col = 0; col < (state.tiles[row]?.length ?? 0); col += 1) {
      if (state.rooms[row]?.[col] === 'treasury') {
        labels.push({ row, col, text: `RISK ${state.resources.loot}`, color: '#ffd86b' });
      }
      const trap = state.traps[row]?.[col];
      if (trap && trap.usesRemaining <= 0) {
        const resetCost = trapDefinitions[trap.kind].resetCost?.materials ?? 0;
        labels.push({ row, col, text: `REARM ${resetCost}M`, color: '#b8b1ff' });
      }
    }
  }
  return labels;
}

function pluralize(word: string, count: number): string {
  return count === 1 ? word : `${word}s`;
}
