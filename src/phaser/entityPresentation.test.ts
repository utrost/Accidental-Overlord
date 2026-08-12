import { describe, expect, it } from 'vitest';
import { createCreaturePresentationSpec, createEntitySilhouettePlan, createHeroPresentationSpec, createMovePresentationSpec } from './entityPresentation';
import { HERO_ENTRY } from '../gameLogic';

describe('entity presentation specs', () => {
  it('describes hero sprite and label presentation from content and intent data', () => {
    const spec = createHeroPresentationSpec({
      id: 'hero-1',
      kind: 'thief',
      row: HERO_ENTRY.row,
      col: HERO_ENTRY.col,
      hp: 5,
      progress: 0,
      objective: { row: 0, col: 1 },
    });

    expect(spec.sprite).toMatchObject({ radius: 8, yOffset: -12, fillColor: 0xffd166, strokeColor: 0xfff0b3, silhouette: 'hooded-diamond' });
    expect(spec.label).toMatchObject({ text: 'T', color: '#fff0b3', yOffset: -25 });
  });

  it('describes creature sprite presentation and idle pulse tuning by kind', () => {
    expect(createCreaturePresentationSpec('rat')).toMatchObject({ radius: 9, yOffset: -10, pulseScale: 1.12, pulseDurationMs: 720, silhouette: 'low-slung-rat' });
    expect(createCreaturePresentationSpec('goblin')).toMatchObject({ radius: 8, yOffset: -10, pulseScale: 1.08, pulseDurationMs: 520, silhouette: 'pointed-goblin' });
  });

  it('describes move offsets and depth offsets for hero and creature sprites', () => {
    expect(createMovePresentationSpec('hero')).toMatchObject({ yOffset: -11, depthOffset: 2500, durationMs: 180 });
    expect(createMovePresentationSpec('hero-label')).toMatchObject({ yOffset: -25, depthOffset: 2600, durationMs: 180 });
    expect(createMovePresentationSpec('creature')).toMatchObject({ yOffset: -10, depthOffset: 2500, durationMs: 180 });
  });

  it('creates low-poly silhouette drawing plans for distinct hero roles', () => {
    expect(createEntitySilhouettePlan('shield-kite', 8)).toEqual({
      body: [
        { x: 0, y: -8 },
        { x: 7, y: -3 },
        { x: 4, y: 7 },
        { x: 0, y: 10 },
        { x: -4, y: 7 },
        { x: -7, y: -3 },
      ],
      accent: { kind: 'line', from: { x: 0, y: -6 }, to: { x: 0, y: 7 } },
    });
    expect(createEntitySilhouettePlan('hooded-diamond', 8).body).toEqual([
      { x: 0, y: -10 },
      { x: 7, y: -1 },
      { x: 0, y: 10 },
      { x: -7, y: -1 },
    ]);
    expect(createEntitySilhouettePlan('scout-triangle', 8).accent).toMatchObject({ kind: 'dot', at: { x: 0, y: -1 }, radius: 2 });
  });

  it('creates squat creature silhouettes with kind-specific stance', () => {
    expect(createEntitySilhouettePlan('low-slung-rat', 9)).toMatchObject({
      body: [
        { x: -10, y: 2 },
        { x: -3, y: -6 },
        { x: 8, y: -4 },
        { x: 11, y: 3 },
        { x: 2, y: 8 },
        { x: -8, y: 7 },
      ],
      accent: { kind: 'tail', from: { x: -9, y: 4 }, to: { x: -15, y: 7 } },
    });
    expect(createEntitySilhouettePlan('pointed-goblin', 8)).toMatchObject({
      body: [
        { x: 0, y: -12 },
        { x: 8, y: -2 },
        { x: 5, y: 8 },
        { x: -5, y: 8 },
        { x: -8, y: -2 },
      ],
      accent: { kind: 'line', from: { x: -4, y: -1 }, to: { x: 4, y: -1 } },
    });
  });
});
