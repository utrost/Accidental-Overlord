import { describe, expect, it } from 'vitest';
import { makeMessageEvent, type GameCommand, type SimEvent } from './events';

describe('simulation events and commands', () => {
  it('represents player intent without renderer objects', () => {
    const command: GameCommand = { type: 'place-guard-zone', row: 0, col: 2 };

    expect(command).toEqual({ type: 'place-guard-zone', row: 0, col: 2 });
  });

  it('includes trap placement as renderer-independent player intent', () => {
    const command: GameCommand = { type: 'place-trap', row: 0, col: 3, trap: 'spike-trap' };

    expect(command).toEqual({ type: 'place-trap', row: 0, col: 3, trap: 'spike-trap' });
  });

  it('represents simulation outcomes as plain data', () => {
    const event: SimEvent = makeMessageEvent('Guard zone built.');

    expect(event).toEqual({ type: 'message', text: 'Guard zone built.' });
  });
});
