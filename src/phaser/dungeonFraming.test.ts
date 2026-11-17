import { describe, expect, it } from 'vitest';
import { playableMissionDefinitions, createGameStateForMission } from '../simulation/missions';
import { createViewportLayout } from '../ui/viewportLayout';
import { createDungeonFraming } from './dungeonFraming';

describe('initial dungeon framing', () => {
  it.each([[320, 568], [390, 844], [844, 390], [1440, 900]])('shows every starting floor and its props at %sx%s', (width, height) => {
    const viewport = createViewportLayout(width, height);
    for (const mission of playableMissionDefinitions()) {
      const frame = createDungeonFraming(createGameStateForMission(mission.id)!.tiles, viewport.map, viewport.defaultZoom);
      expect(frame.zoom).toBeGreaterThanOrEqual(.55);
      expect(frame.zoom).toBeLessThanOrEqual(viewport.defaultZoom);
      const { bounds, center, zoom } = frame;
      expect(viewport.map.width / 2 + (bounds.left - center.x) * zoom).toBeGreaterThanOrEqual(5);
      expect(viewport.map.width / 2 + (bounds.right - center.x) * zoom).toBeLessThanOrEqual(viewport.map.width - 5);
      expect(viewport.map.height / 2 + (bounds.top - center.y) * zoom).toBeGreaterThanOrEqual(5);
      expect(viewport.map.height / 2 + (bounds.bottom - center.y) * zoom).toBeLessThanOrEqual(viewport.map.height - 5);
    }
  });
});
