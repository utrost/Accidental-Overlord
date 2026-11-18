import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../simulation/state';
import { chooseCameraFocus } from './cameraFocus';

describe('optional combat focus', () => {
  it('prefers a current engagement and keeps it stable while enemies arrive', () => {
    const state = createInitialGameState();
    const hero = (id: string, row: number, col: number) => ({ id, kind: 'fighter' as const, row, col, hp: 6, progress: 0, objective: { row: 10, col: 10 } });
    state.heroes = [hero('entry',0,0),hero('fight',0,5)];
    state.creatures = [{ id:'rat',kind:'rat',row:0,col:4,hp:8,cooldown:0 }];
    expect(chooseCameraFocus(state)?.id).toBe('fight');
    state.heroes.push(hero('other',0,4));
    expect(chooseCameraFocus(state,'fight')?.id).toBe('fight');
  });
  it('holds the last camera position when no actor remains', () => {
    expect(chooseCameraFocus(createInitialGameState())).toBeUndefined();
  });
});
