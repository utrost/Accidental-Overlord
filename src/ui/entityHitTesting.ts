import type { GridPoint } from '../gameLogic';
export type InspectionHitTarget = {
  tile: GridPoint; x: number; y: number; halfWidth: number; height: number; depth: number;
};

/** Visible bodies take precedence; otherwise expanded touch areas choose the closest body. */
export function pickInspectionTile(point: { x: number; y: number }, targets: readonly InspectionHitTarget[], minimumWorldSize = 0): GridPoint | undefined {
  let precise: InspectionHitTarget | undefined, nearby: InspectionHitTarget | undefined;
  let closest = Infinity;
  for (const target of targets) {
    const dx = Math.abs(point.x - target.x);
    const centerY = target.y + (6 - target.height) / 2;
    const dy = Math.abs(point.y - centerY);
    const halfHeight = (target.height + 6) / 2;
    if (dx <= target.halfWidth && dy <= halfHeight) {
      if (!precise || target.depth > precise.depth) precise = target;
    } else if (dx <= Math.max(target.halfWidth, minimumWorldSize / 2)
      && dy <= Math.max(halfHeight, minimumWorldSize / 2)) {
      const distance = dx * dx + dy * dy;
      if (distance < closest || (distance === closest && target.depth > (nearby?.depth ?? -Infinity))) {
        nearby = target; closest = distance;
      }
    }
  }
  return (precise ?? nearby)?.tile;
}
