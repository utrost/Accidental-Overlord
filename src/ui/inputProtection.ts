export type UiInputRegion = { x: number; y: number; width: number; height: number; visible?: boolean };

export function shouldBlockMapPointer(point: { x: number; y: number }, regions: UiInputRegion[], consumedGesture = false): boolean {
  return consumedGesture || regions.some(region => region.visible !== false && region.width > 0 && region.height > 0
    && point.x >= region.x && point.x <= region.x + region.width
    && point.y >= region.y && point.y <= region.y + region.height);
}
