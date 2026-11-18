import { describe, expect, it } from 'vitest';
import { createTouchTrayLayout } from './touchTrayLayout';
describe('touch action geometry', () => {
  it.each([[320, 568], [390, 844], [844, 390]])('keeps all seven actions and five tabs at least 44px at %sx%s', (width, height) => {
    const layout = createTouchTrayLayout(width, height, 7);
    const buttons = [...layout.actions, ...layout.tabs];
    for (const b of buttons) {
      expect(b.width).toBeGreaterThanOrEqual(44); expect(b.height).toBeGreaterThanOrEqual(44);
      expect(b.x + b.width).toBeLessThanOrEqual(width); expect(b.y + b.height).toBeLessThanOrEqual(height);
    }
    for (let i = 0; i < buttons.length; i++) for (let j = i + 1; j < buttons.length; j++) {
      const a = buttons[i], b = buttons[j];
      expect(a.x >= b.x + b.width || b.x >= a.x + a.width || a.y >= b.y + b.height || b.y >= a.y + a.height).toBe(true);
    }
  });
});
