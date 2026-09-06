import { describe, expect, it } from 'vitest';
import { createMobileCommandTrayView, createModeMessage, createTouchControlView, isModeUnlocked, resolveTouchControlAction, toPlacementMode } from './modeView';

describe('mode view/controller helpers', () => {
  it('keeps mode messages out of the Phaser scene', () => {
    expect(createModeMessage('dig', { creatureCount: 1, creatureCapacity: 3 })).toBe('Dig mode: tap/drag rock to carve corridors.');
    expect(createModeMessage('rat', { creatureCount: 1, creatureCapacity: 3 })).toContain('Capacity 1/3');
    expect(createModeMessage('trap', { creatureCount: 0, creatureCapacity: 0 })).toContain('tap fired traps to rearm');
  });

  it('checks direct keyboard modes against mission unlocks', () => {
    const earlyUnlocks = ['dig', 'place-creature', 'start-wave'] as const;

    expect(isModeUnlocked('dig', earlyUnlocks)).toBe(true);
    expect(isModeUnlocked('rat', earlyUnlocks)).toBe(true);
    expect(isModeUnlocked('door', earlyUnlocks)).toBe(false);
    expect(isModeUnlocked('treasury', earlyUnlocks)).toBe(false);
    expect(isModeUnlocked('pan', earlyUnlocks)).toBe(true);
  });

  it('maps playable modes to placement command modes but rejects pan', () => {
    expect(toPlacementMode('trap')).toBe('trap');
    expect(toPlacementMode('lair')).toBe('lair');
    expect(toPlacementMode('seal')).toBe('seal');
    expect(toPlacementMode('pan')).toBeUndefined();
  });

  it('filters compact tray actions by mission unlocks while keeping tabs available', () => {
    const tray = createMobileCommandTrayView({
      mode: 'rat',
      activeCategory: 'build',
      unlockedActions: ['dig', 'place-creature', 'start-wave'],
    });

    expect(tray.tabs.map(tab => tab.id)).toEqual(['build', 'monsters', 'info', 'wave', 'reset']);
    expect(tray.actions.map(action => action.id)).toEqual(['dig']);
    expect(tray.helper).toBe('Build: choose an available action, then tap the map. More tools unlock after later lessons.');
  });

  it('does not promise later lessons when the compact build tray already exposes every Chapter 1 tool', () => {
    const tray = createMobileCommandTrayView({
      mode: 'guard',
      activeCategory: 'build',
      unlockedActions: ['dig', 'seal', 'place-creature', 'place-treasury', 'place-lair', 'place-guard-zone', 'place-trap', 'place-door', 'rearm-trap', 'start-wave'],
    });

    expect(tray.actions.map(action => action.id)).toEqual(['dig', 'seal', 'door', 'trap', 'guard', 'treasury', 'lair']);
    expect(tray.helper).toBe('Build: all Chapter 1 tools are available. Combine route, bait, delay, trap, guard, and beds before WAVE.');
  });

  it('keeps only unlocked monster actions in the compact tray', () => {
    const tray = createMobileCommandTrayView({
      mode: 'rat',
      activeCategory: 'monsters',
      unlockedActions: ['dig', 'start-wave'],
    });

    expect(tray.actions).toEqual([]);
    expect(tray.helper).toBe('Monsters: no creatures unlocked for this lesson yet.');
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
