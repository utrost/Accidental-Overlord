import { describe, expect, it } from 'vitest';
import type { TrapCell } from '../gameLogic';
import { createTrapMarkerView } from './trapView';

describe('trap marker view model', () => {
  it('labels armed and fired spike traps with distinct presentation', () => {
    const armed: TrapCell = { kind: 'spike-trap', usesRemaining: 1 };
    const fired: TrapCell = { kind: 'spike-trap', usesRemaining: 0 };

    expect(createTrapMarkerView(armed)).toMatchObject({
      label: 'ARMED',
      fillAlpha: 0.76,
      strokeAlpha: 0.95,
      labelColor: '#ffe27a',
    });
    expect(createTrapMarkerView(fired)).toMatchObject({
      label: 'FIRED',
      fillAlpha: 0.22,
      strokeAlpha: 0.35,
      labelColor: '#9aa0ad',
    });
  });
});
