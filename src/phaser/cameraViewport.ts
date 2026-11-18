import { clampCameraZoom } from '../gameLogic';

export type CameraViewport = {
  x: number; y: number; width: number; height: number;
  scrollX: number; scrollY: number; zoom: number;
};

/** Uniform, unrotated camera zoom around a screen point, including viewport offsets. */
export function zoomCameraAt(camera: CameraViewport, point: { x: number; y: number }, requestedZoom: number,minimumZoom=.55) {
  const zoom = clampCameraZoom(requestedZoom,minimumZoom);
  const offsetX = point.x - camera.x - camera.width / 2;
  const offsetY = point.y - camera.y - camera.height / 2;
  return {
    zoom,
    scrollX: camera.scrollX + offsetX / camera.zoom - offsetX / zoom,
    scrollY: camera.scrollY + offsetY / camera.zoom - offsetY / zoom,
  };
}
