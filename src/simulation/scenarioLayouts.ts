import { createInitialTiles, type GridPoint, type Tile } from '../gameLogic';
import type { MissionLayoutKey } from './missions';

type Layout = { purpose: string; corridors: readonly GridPoint[] };
const cells = (...coordinates: [number, number][]) => coordinates.map(([row, col]) => ({ row, col }));
/** Authored side alcoves preserve the prologue spine and each lesson's build budget. */
export const scenarioLayouts: Record<Exclude<MissionLayoutKey, 'planned-chapter-one-layout'>, Layout> = {
  'current-prologue-root-cellar': { purpose: 'Unchanged teaching baseline: expand by digging.', corridors: [] },
  'treasury-temptation-cellar': { purpose: 'A side vault offers reachable bait and a defendable escape neck.', corridors: cells([1, 6], [1, 7], [2, 7]) },
  'trap-workshop-cellar': { purpose: 'A work alcove gives a defender room beside the trapped main route.', corridors: cells([1, 4], [2, 4], [2, 5]) },
  'evidence-office-cellar': { purpose: 'An inspection alcove exposes a single guarded return corridor.', corridors: cells([1, 6], [2, 6], [2, 7], [3, 6]) },
  'door-delay-cellar': { purpose: 'A ready-made bypass makes the first Door legal without a digging tax.', corridors: cells([1, 0], [1, 1], [1, 2]) },
  'chapter-one-finale-cellar': { purpose: 'A bait alcove and rear habitat pocket support combined defenses.', corridors: cells([1, 6], [2, 6], [1, 11], [2, 11]) },
  'delivery-cellar': { purpose: 'Two required crates: a short side branch and a long main route, with three wet stepping tiles.', corridors: cells([1,5],[2,5],[2,6],[2,7],[1,4],[3,5]) },
  'maintenance-cellar': { purpose: 'An extended rear storage pocket leaves room for twenty-wave maintenance.', corridors: cells([1, 11], [1, 12], [2, 12], [3, 12], [3, 11]) },
};
export function createScenarioTiles(key: MissionLayoutKey): Tile[][] {
  if (key === 'planned-chapter-one-layout') throw new Error('A planned layout is not playable');
  const layout = scenarioLayouts[key];
  if (!layout) throw new Error(`Unknown scenario layout: ${key}`);
  const tiles = createInitialTiles();
  for (const { row, col } of layout.corridors) tiles[row][col].kind = 'dug';
  return tiles;
}
