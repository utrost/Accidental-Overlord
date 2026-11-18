type Point = { x: number; y: number };
export type TouchMapGesture = { pointerId?: number; origin?: Point; dragging: boolean; multi: boolean };
export function createTouchMapGesture(): TouchMapGesture {
  return { pointerId: undefined, origin: undefined, dragging: false, multi: false };
}
export function cancelTouchMapGesture(state: TouchMapGesture): void {
  Object.assign(state, createTouchMapGesture(), { multi: true });
}
/** Construction waits for release or a clear single-finger drag, so a pinch starts free. */
export function beginTouchMapGesture(state: TouchMapGesture, pointerId: number, point: Point, pointersDown: number): void {
  if (pointersDown > 1 || state.multi) { cancelTouchMapGesture(state); return; }
  Object.assign(state, { pointerId, origin: { x: point.x, y: point.y }, dragging: false, multi: false });
}
export function moveTouchMapGesture(state: TouchMapGesture, pointerId: number, point: Point, pointersDown: number): { type: 'none' | 'pinch' } | { type: 'drag'; start?: Point } {
  if (pointersDown > 1) { cancelTouchMapGesture(state); return { type: 'pinch' }; }
  if (state.multi || pointerId !== state.pointerId || !state.origin) return { type: 'none' };
  if (state.dragging) return { type: 'drag' };
  if (Math.hypot(point.x - state.origin.x, point.y - state.origin.y) < 8) return { type: 'none' };
  state.dragging = true;
  return { type: 'drag', start: { x: state.origin.x, y: state.origin.y } };
}
export function endTouchMapGesture(state: TouchMapGesture, pointerId: number, pointersDown: number): 'tap' | 'none' {
  const tap = !state.multi && !state.dragging && pointerId === state.pointerId;
  if (pointersDown === 0) Object.assign(state, createTouchMapGesture());
  return tap ? 'tap' : 'none';
}
