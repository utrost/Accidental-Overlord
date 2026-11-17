import type { GridPoint } from '../gameLogic';
import type { Mode, MobileCommandCategory } from './modeView';
import type { TitleOverlayAction } from './titleView';

export type RunInteractionState = {
  mode: Mode;
  activeTouchCategory: MobileCommandCategory;
  focusedTile?: GridPoint;
  lastDugKey: string;
  waveStartConfirmationPending: boolean;
  resetConfirmationPending: boolean;
  postWaveDialogueCollapsed: boolean;
  postWaveDialogueKey: string;
  titleOverlayAction: TitleOverlayAction;
  titleOverlayVisible: boolean;
  shownMechanicIntroWaves: Set<number>;
  panPointer?: { x: number; y: number };
  previousPinchDistance: number;
  previousPinchCenter?: { x: number; y: number };
  pointerGestureConsumed: boolean;
};

/** Run-local input state is recreated independently of persistent audio preferences. */
export function createRunInteractionState(): RunInteractionState {
  return {
    mode: 'dig', activeTouchCategory: 'build', lastDugKey: '',
    waveStartConfirmationPending: false, resetConfirmationPending: false,
    postWaveDialogueCollapsed: false, postWaveDialogueKey: '',
    titleOverlayAction: 'start', titleOverlayVisible: false,
    shownMechanicIntroWaves: new Set(), previousPinchDistance: 0,
    pointerGestureConsumed: false,
  };
}

/** A UI-started multi-touch gesture stays consumed until its last pointer ends. */
export function finishPointerGesture(state: RunInteractionState, pointersStillDown: number): void {
  if (pointersStillDown > 0) return;
  state.pointerGestureConsumed = false;
  state.lastDugKey = '';
  state.panPointer = undefined;
  state.previousPinchDistance = 0;
  state.previousPinchCenter = undefined;
}
