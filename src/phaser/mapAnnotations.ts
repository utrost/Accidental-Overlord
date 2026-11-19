export type MapAnnotation = { id: string; x: number; y: number; text: string; color: string; priority: number };
export type AnnotationViewport = { x: number; y: number; width: number; height: number; scrollX: number; scrollY: number; zoom: number; topInset?: number };
export type PlacedAnnotation = MapAnnotation & { labelX: number; labelY: number; width: number; height: number };

/** Screen-size labels, with deterministic culling and a small readable budget. */
export function placeMapAnnotations(candidates: readonly MapAnnotation[], camera: AnnotationViewport): PlacedAnnotation[] {
  const placed: PlacedAnnotation[] = [];
  const boxes: { x: number; y: number; width: number; height: number }[] = [];
  const budget = Math.max(2, Math.min(10, Math.floor(camera.width * camera.height / 30_000)));
  for (const annotation of [...candidates].sort((a, b) => b.priority - a.priority || a.id.localeCompare(b.id))) {
    if (placed.length >= budget) break;
    const anchor = {
      x: camera.x + camera.width / 2 + (annotation.x - camera.scrollX - camera.width / 2) * camera.zoom,
      y: camera.y + camera.height / 2 + (annotation.y - camera.scrollY - camera.height / 2) * camera.zoom,
    };
    if (anchor.x < camera.x + 8 || anchor.x > camera.x + camera.width - 8 || anchor.y < camera.y + 8 || anchor.y > camera.y + camera.height - 8) continue;
    const width = Math.min(132, Math.max(55, annotation.text.length * 6 + 10));
    const height = annotation.text.length > 19 ? Math.ceil(annotation.text.length * 6 / 110) * 14 + 6 : 19;
    const positions = [
      { x: -width / 2, y: -25 - height },
      { x: 24, y: -height / 2 },
      { x: -24 - width, y: -height / 2 },
      { x: -width / 2, y: 22 },
      { x: -width / 2, y: -46 - height },
      { x: -width / 2, y: -67 - height },
    ];
    for (const offset of positions) {
      const box = { x: anchor.x + offset.x, y: anchor.y + offset.y, width, height };
      if (box.x < camera.x + 4 || box.x + width > camera.x + camera.width - 4 || box.y < camera.y + (camera.topInset??56) || box.y + height > camera.y + camera.height - 4) continue;
      if (boxes.some(other => box.x < other.x + other.width + 6 && box.x + width + 6 > other.x && box.y < other.y + other.height + 6 && box.y + height + 6 > other.y)) continue;
      boxes.push(box);
      placed.push({ ...annotation, labelX: annotation.x + (box.x + width / 2 - anchor.x) / camera.zoom, labelY: annotation.y + (box.y - anchor.y) / camera.zoom, width, height });
      break;
    }
  }
  return placed;
}
