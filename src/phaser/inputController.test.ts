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
  it('ignores held confirmation, pause, reset and modal keys while preserving zoom repetition',()=>{
    for(const key of ['SPACE','K','C','E','N','O','M'])expect(getKeyboardAction(`keydown-${key}`,true)).toEqual({type:'none'});
    expect(getKeyboardAction('keydown-PLUS',true)).toEqual({type:'zoom-in'});
    expect(getKeyboardAction('keydown-K')).toEqual({type:'toggle-pause'});
    expect(getKeyboardAction('keydown-E')).toEqual({type:'show-time'});
    expect(getKeyboardAction('keydown-N')).toEqual({type:'show-units'});
  });
});
