import { describe, expect, it } from 'vitest';
import { beginTouchMapGesture, cancelTouchMapGesture, createTouchMapGesture, endTouchMapGesture, moveTouchMapGesture } from './touchMapGesture';

describe('touch map gesture intent', () => {
  it('defers a tap until release', () => {
    const state = createTouchMapGesture();
    beginTouchMapGesture(state, 1, { x: 100, y: 100 }, 1);
    expect(moveTouchMapGesture(state, 1, { x: 103, y: 102 }, 1)).toEqual({ type: 'none' });
    expect(endTouchMapGesture(state, 1, 0)).toBe('tap');
    expect(state).toEqual(createTouchMapGesture());
  });
  it('commits the start of a single-finger drag exactly once', () => {
    const state = createTouchMapGesture();
    beginTouchMapGesture(state, 1, { x: 100, y: 100 }, 1);
    expect(moveTouchMapGesture(state, 1, { x: 112, y: 100 }, 1)).toEqual({ type: 'drag', start: { x: 100, y: 100 } });
    expect(moveTouchMapGesture(state, 1, { x: 120, y: 100 }, 1)).toEqual({ type: 'drag' });
    expect(endTouchMapGesture(state, 1, 0)).toBe('none');
  });
  it('cancels pending construction for both fingers and the remaining finger after a pinch', () => {
    const state = createTouchMapGesture();
    beginTouchMapGesture(state, 1, { x: 100, y: 100 }, 1);
    beginTouchMapGesture(state, 2, { x: 160, y: 100 }, 2);
    expect(moveTouchMapGesture(state, 1, { x: 90, y: 100 }, 2)).toEqual({ type: 'pinch' });
    expect(endTouchMapGesture(state, 1, 1)).toBe('none');
    expect(moveTouchMapGesture(state, 2, { x: 180, y: 100 }, 1)).toEqual({ type: 'none' });
    expect(endTouchMapGesture(state, 2, 0)).toBe('none');
    expect(state).toEqual(createTouchMapGesture());
  });
  it('cancels a pending edit and accepts the next fresh tap', () => {
    const state = createTouchMapGesture();
    beginTouchMapGesture(state, 1, { x: 100, y: 100 }, 1);
    cancelTouchMapGesture(state);
    expect(endTouchMapGesture(state, 1, 0)).toBe('none');
    beginTouchMapGesture(state, 2, { x: 100, y: 100 }, 1);
    expect(endTouchMapGesture(state, 2, 0)).toBe('tap');
  });

  it('snapshots prototype coordinate getters without copying renderer references', () => {
    class PointerLike {
      position = { x: 100, y: 100 };
      manager = { renderer: 'not interaction state' };
      get x() { return this.position.x; }
      get y() { return this.position.y; }
    }
    const pointer = new PointerLike(), state = createTouchMapGesture();
    beginTouchMapGesture(state, 1, pointer, 1);
    expect(state.origin).toStrictEqual({ x: 100, y: 100 });
    pointer.position.x = 103;
    expect(moveTouchMapGesture(state, 1, pointer, 1)).toEqual({ type: 'none' });
    expect(state.origin).toStrictEqual({ x: 100, y: 100 });
  });

});
