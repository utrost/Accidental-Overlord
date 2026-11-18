import { describe, expect, it } from 'vitest';
import { zoomCameraAt } from './cameraViewport';

function worldAt(camera: { x: number; y: number; width: number; height: number; scrollX: number; scrollY: number; zoom: number }, point: { x: number; y: number }) {
  return { x: camera.scrollX + camera.width / 2 + (point.x - camera.x - camera.width / 2) / camera.zoom,
    y: camera.scrollY + camera.height / 2 + (point.y - camera.y - camera.height / 2) / camera.zoom };
}

describe('camera focal zoom after viewport changes', () => {
  it.each([{ x: 0, y: 180, width: 390, height: 548 }, { x: 330, y: 0, width: 514, height: 274 }])('preserves the world point under a pointer in $width×$height', viewport => {
    const camera = { ...viewport, scrollX: -240, scrollY: 120, zoom: 0.65 };
    const pointer = { x: viewport.x + 42, y: viewport.y + 31 };
    const next = { ...camera, ...zoomCameraAt(camera, pointer, 1.2) };
    expect(worldAt(next, pointer).x).toBeCloseTo(worldAt(camera, pointer).x, 10);
    expect(worldAt(next, pointer).y).toBeCloseTo(worldAt(camera, pointer).y, 10);
  });
  it('keeps the camera center fixed for keyboard zoom', () => {
    const camera = { x: 520, y: 0, width: 920, height: 834, scrollX: -460, scrollY: -167, zoom: 0.95 };
    const next = zoomCameraAt(camera, { x: 980, y: 417 }, 1.05);
    expect(next.scrollX).toBe(camera.scrollX);
    expect(next.scrollY).toBe(camera.scrollY);
  });
});
