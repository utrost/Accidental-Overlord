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
describe('larger text reflow',()=>{
 it.each([1.2,1.4])('reserves more rows and minimum targets at scale %s',scale=>{for(const [w,h]of [[320,568],[390,844],[844,390]]){const l=createTouchTrayLayout(w,h,7,5,scale);for(const b of [...l.actions,...l.tabs])expect(b.width>=44&&b.height>=44&&b.y+b.height<=h).toBe(true);expect(l.actions[0].y).toBeLessThanOrEqual(createTouchTrayLayout(w,h,7).actions[0].y);}});
});
