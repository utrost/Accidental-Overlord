import { describe, expect, it } from 'vitest';
import { shouldBlockMapPointer } from './inputProtection';

describe('UI input shielding', () => {
  const panel = { x: 10, y: 100, width: 370, height: 200, visible: true };
  it('blocks map input inside visible panels and throughout gestures begun on UI', () => {
    expect(shouldBlockMapPointer({ x: 260, y: 132 }, [panel])).toBe(true);
    expect(shouldBlockMapPointer({ x: 0, y: 0 }, [panel])).toBe(false);
    expect(shouldBlockMapPointer({ x: 0, y: 0 }, [panel], true)).toBe(true);
  });
  it('does not block hidden or empty panels', () => {
    expect(shouldBlockMapPointer({ x: 260, y: 132 }, [{ ...panel, visible: false }])).toBe(false);
    expect(shouldBlockMapPointer({ x: 10, y: 100 }, [{ ...panel, width: 0 }])).toBe(false);
  });
});
