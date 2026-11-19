import { describe, expect, it } from 'vitest';
import { createRunInteractionState, finishPointerGesture } from './runInteraction';
import { getMission, resolveMissionUnlockedActions } from '../simulation/missions';
import { isModeUnlocked } from './modeView';

describe('new-run interaction state', () => {
  it('starts every mission in a valid mode with fresh confirmations, focus and tutorial history', () => {
    const previous = createRunInteractionState();
    previous.mode = 'trap';
    previous.waveStartConfirmationPending = true;
    previous.resetConfirmationPending = true;
    previous.shownMechanicIntroWaves.add(1);
    previous.focusedTile = { row: 0, col: 3 };
    previous.pointerGestureConsumed = true;
    previous.playback={paused:true,battleSpeed:2};previous.tacticalLens='scout';
    const next = createRunInteractionState();
    const mission = getMission('visible-wealth-was-a-mistake')!;
    expect(isModeUnlocked(next.mode, resolveMissionUnlockedActions(mission, 0))).toBe(true);
    expect(next.waveStartConfirmationPending || next.resetConfirmationPending || next.pointerGestureConsumed).toBe(false);
    expect(next.shownMechanicIntroWaves.has(1)).toBe(false);
    expect(next.focusedTile).toBeUndefined();
    expect(next.playback).toEqual({paused:false,battleSpeed:1});expect(next.playback).not.toBe(previous.playback);
    expect(next.tacticalLens).toBe('all');
    expect(next.shownMechanicIntroWaves).not.toBe(previous.shownMechanicIntroWaves);
  });
  it('keeps a consumed gesture blocked until the final touch or outside release', () => {
    const state = createRunInteractionState();
    state.pointerGestureConsumed = true;
    state.panPointer = { x: 20, y: 50 };
    state.previousPinchDistance = 120;
    finishPointerGesture(state, 1);
    expect(state.pointerGestureConsumed).toBe(true);
    finishPointerGesture(state, 0);
    expect(state.pointerGestureConsumed).toBe(false);
    expect(state.panPointer).toBeUndefined();
    expect(state.previousPinchDistance).toBe(0);
  });

});
