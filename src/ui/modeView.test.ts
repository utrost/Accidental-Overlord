import { describe, expect, it } from 'vitest';
import { createModeMessage, createTouchControlView, resolveTouchControlAction, toPlacementMode } from './modeView';

describe('mode view/controller helpers', () => {
  it('keeps mode messages out of the Phaser scene', () => {
    expect(createModeMessage('dig', { creatureCount: 1, creatureCapacity: 3 })).toBe('Dig mode: tap/drag rock to carve corridors.');
    expect(createModeMessage('rat', { creatureCount: 1, creatureCapacity: 3 })).toContain('Capacity 1/3');
    expect(createModeMessage('trap', { creatureCount: 0, creatureCapacity: 0 })).toContain('tap fired traps to rearm');
  });

  it('maps playable modes to placement command modes but rejects pan', () => {
    expect(toPlacementMode('trap')).toBe('trap');
    expect(toPlacementMode('lair')).toBe('lair');
    expect(toPlacementMode('seal')).toBe('seal');
    expect(toPlacementMode('pan')).toBeUndefined();
  });

  it('marks compact Treasury and Lair touch controls independently inside the Build submenu', () => {
    const treasury = createTouchControlView('treasury', 'build').find(button => button.id === 'treasury');
    const lair = createTouchControlView('lair', 'build').find(button => button.id === 'lair');
    const buildTab = createTouchControlView('treasury', 'build').find(button => button.id === 'build');
    const pan = createTouchControlView('treasury', 'info').find(button => button.id === 'pan');
    const trap = createTouchControlView('trap', 'build').find(button => button.id === 'trap');
    const seal = createTouchControlView('seal', 'build').find(button => button.id === 'seal');

    expect(treasury).toMatchObject({ label: 'TRES', active: true, nextMode: 'treasury' });
    expect(lair).toMatchObject({ label: 'LAIR', active: true, nextMode: 'lair' });
    expect(buildTab).toMatchObject({ label: 'BUILD', active: true });
    expect(pan).toMatchObject({ active: false });
    expect(trap).toMatchObject({ active: true });
    expect(seal).toMatchObject({ label: 'SEAL', active: true, nextMode: 'seal' });
  });

  it('turns compact room guidance into a direct Lair touch-control action', () => {
    expect(resolveTouchControlAction('lair')).toEqual({ type: 'mode', mode: 'lair' });
    expect(resolveTouchControlAction('seal')).toEqual({ type: 'mode', mode: 'seal' });
    expect(resolveTouchControlAction('treasury')).toEqual({ type: 'mode', mode: 'treasury' });
    expect(resolveTouchControlAction('wave')).toEqual({ type: 'wave' });
    expect(resolveTouchControlAction('reset')).toEqual({ type: 'reset' });
  });
});
