import { describe, expect, it } from 'vitest';
import { createCreaturePresentationSpec, createHeroPresentationSpec, createMovePresentationSpec } from './entityPresentation';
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
});
