import { describe, expect, it } from 'vitest';
import { pickInspectionTile, type InspectionHitTarget } from './entityHitTesting';
const first: InspectionHitTarget = { tile: { row: 0, col: 2 }, x: 0, y: 0, halfWidth: 18, height: 46, depth: 2000 };

describe('entity inspection targets', () => {
  it('keeps precise mouse hits while offering a 44-pixel touch target at a compact zoom', () => {
    const point = { x: 31, y: -20 }; // 20.15 screen pixels from the body center at 0.65 zoom
    expect(pickInspectionTile(point, [first])).toBeUndefined();
    expect(pickInspectionTile(point, [first], 44 / .65)).toEqual(first.tile);
    expect(pickInspectionTile({ x: 35, y: -20 }, [first], 44 / .65)).toBeUndefined();
  });
  it('prioritizes the front visible body where bodies overlap', () => {
    const front = { ...first, tile: { row: 0, col: 3 }, depth: 2500 };
    expect(pickInspectionTile({ x: 0, y: -20 }, [first, front], 44 / .65)).toEqual(front.tile);
  });
  it('chooses the closest body when expanded touch regions overlap', () => {
    const second = { ...first, tile: { row: 0, col: 4 }, x: 60, depth: 2500 };
    expect(pickInspectionTile({ x: 29, y: -20 }, [first, second], 44 / .65)).toEqual(first.tile);
  });
});
