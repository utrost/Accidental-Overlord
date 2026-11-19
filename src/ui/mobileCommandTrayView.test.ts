import { describe, expect, it } from 'vitest';
import { createMobileCommandTrayView, resolveTouchControlAction } from './modeView';

describe('mobile command tray view', () => {
  it('shows stable top-level categories instead of every action as a bottom button', () => {
    const tray = createMobileCommandTrayView({ mode: 'dig', activeCategory: 'build' });

    expect(tray.tabs.map(tab => tab.label)).toEqual(['BUILD', 'MON', 'INFO', 'WAVE', 'RESET']);
    expect(tray.tabs.find(tab => tab.id === 'build')).toMatchObject({ active: true });
    expect(tray.tabs).toHaveLength(5);
  });

  it('opens build actions as a submenu with direct digging, room, and defense chips', () => {
    const tray = createMobileCommandTrayView({ mode: 'lair', activeCategory: 'build' });

    expect(tray.helper).toContain('Build');
    expect(tray.actions.map(action => action.label)).toEqual(['DIG', 'SEAL', 'DOOR', 'TRAP', 'GUARD', 'TRES', 'LAIR']);
    expect(tray.actions.find(action => action.id === 'lair')).toMatchObject({ active: true, nextMode: 'lair' });
  });

  it('groups rats under Monsters and pan/inspection under Info', () => {
    expect(createMobileCommandTrayView({ mode: 'rat', activeCategory: 'monsters' }).actions.map(action => action.label)).toEqual(['RAT']);
    expect(createMobileCommandTrayView({ mode: 'pan', activeCategory: 'info' }).actions.map(action => action.label)).toEqual(['LOOK', 'PAN', 'VIEW', 'TIME', 'UNITS', 'AUDIO', 'GOAL']);
  });

  it('resolves category taps separately from mode and wave actions', () => {
    expect(resolveTouchControlAction('build')).toEqual({ type: 'category', category: 'build' });
    expect(resolveTouchControlAction('monsters')).toEqual({ type: 'category', category: 'monsters' });
    expect(resolveTouchControlAction('info')).toEqual({ type: 'category', category: 'info' });
    expect(resolveTouchControlAction('wave')).toEqual({ type: 'wave' });
    expect(resolveTouchControlAction('lair')).toEqual({ type: 'mode', mode: 'lair' });
    expect(resolveTouchControlAction('units')).toEqual({type:'units'});
  });
});
