import { describe, expect, it } from 'vitest';
import { getKeyboardAction } from './inputController';

describe('input controller helpers', () => {
  it('maps keyboard shortcuts to mode and scene actions', () => {
    expect(getKeyboardAction('keydown-D')).toEqual({ type: 'set-mode', mode: 'dig' });
    expect(getKeyboardAction('keydown-V')).toEqual({ type: 'set-mode', mode: 'seal' });
    expect(getKeyboardAction('keydown-S')).toEqual({ type: 'set-mode', mode: 'trap' });
    expect(getKeyboardAction('keydown-SPACE')).toEqual({ type: 'start-wave' });
    expect(getKeyboardAction('keydown-M')).toEqual({ type: 'toggle-audio' });
    expect(getKeyboardAction('keydown-C')).toEqual({ type: 'reset-scene' });
  });

  it('keeps unsupported keys explicit no-ops', () => {
    expect(getKeyboardAction('keydown-X')).toEqual({ type: 'none' });
  });
});
