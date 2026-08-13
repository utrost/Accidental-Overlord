import { describe, expect, it } from 'vitest';
import { createModeMessage, createTouchControlView, nextRoomMode, resolveTouchControlAction, toPlacementMode } from './modeView';

describe('mode view/controller helpers', () => {
  it('cycles the shared ROOM touch control between Treasury and Lair', () => {
    expect(nextRoomMode('dig')).toBe('treasury');
    expect(nextRoomMode('treasury')).toBe('lair');
    expect(nextRoomMode('lair')).toBe('treasury');
  });

  it('keeps mode messages out of the Phaser scene', () => {
    expect(createModeMessage('dig', { creatureCount: 1, creatureCapacity: 3 })).toBe('Dig mode: tap/drag rock to carve corridors.');
    expect(createModeMessage('rat', { creatureCount: 1, creatureCapacity: 3 })).toContain('Capacity 1/3');
    expect(createModeMessage('trap', { creatureCount: 0, creatureCapacity: 0 })).toContain('tap fired traps to rearm');
  });

  it('maps playable modes to placement command modes but rejects pan', () => {
    expect(toPlacementMode('trap')).toBe('trap');
    expect(toPlacementMode('lair')).toBe('lair');
    expect(toPlacementMode('pan')).toBeUndefined();
  });

  it('marks compact Treasury and Lair touch controls independently', () => {
    const treasury = createTouchControlView('treasury').find(button => button.id === 'treasury');
    const lair = createTouchControlView('lair').find(button => button.id === 'lair');
    const pan = createTouchControlView('treasury').find(button => button.id === 'pan');
    const trap = createTouchControlView('trap').find(button => button.id === 'trap');

    expect(treasury).toMatchObject({ label: 'TRES', active: true, nextMode: 'treasury' });
    expect(lair).toMatchObject({ label: 'LAIR', active: true, nextMode: 'lair' });
    expect(pan).toMatchObject({ active: false });
    expect(trap).toMatchObject({ active: true });
  });

  it('turns compact room guidance into a direct Lair touch-control action', () => {
    expect(resolveTouchControlAction('lair')).toEqual({ type: 'mode', mode: 'lair' });
    expect(resolveTouchControlAction('treasury')).toEqual({ type: 'mode', mode: 'treasury' });
    expect(resolveTouchControlAction('wave')).toEqual({ type: 'wave' });
    expect(resolveTouchControlAction('reset')).toEqual({ type: 'reset' });
  });
});
