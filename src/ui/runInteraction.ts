import { createTouchMapGesture, type TouchMapGesture } from './touchMapGesture';
import type { GridPoint } from '../gameLogic';
import type { Mode, MobileCommandCategory } from './modeView';
import type { TitleOverlayAction } from './titleView';
import type { TacticalLens } from './tacticalView';
import { createCombatPlayback, type CombatPlayback } from '../phaser/playbackClock';

export type RunInteractionState = {
  guidanceTiles?:GridPoint[];
  guidanceRejected?:boolean;
  blueprint?:{commands:import('../simulation/constructionBlueprint').BlueprintCommand[];mode:'dig'|'lair'|'treasury'};
  historicalFocusNote?:string;
  inspectionSelection?:import('./contextualInspection').InspectionSelection;
  tacticalLayer:import('./tacticalLayers').TacticalLayer;
  cameraMode: 'start' | 'overview' | 'follow' | 'manual';
  cameraFocusId?: string;
  tacticalLens: TacticalLens;
  upgradePreviewId?: string;
  playback: CombatPlayback;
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
  touchGesture: TouchMapGesture;
};

/** Run-local input state is recreated independently of persistent audio preferences. */
export function createRunInteractionState(): RunInteractionState {
  return {
    cameraMode: 'start',
    tacticalLens: 'all',tacticalLayer:'all',
    playback: createCombatPlayback(),
    mode: 'dig', activeTouchCategory: 'build', lastDugKey: '',
    waveStartConfirmationPending: false, resetConfirmationPending: false,
    postWaveDialogueCollapsed: false, postWaveDialogueKey: '',
    titleOverlayAction: 'start', titleOverlayVisible: false,
    shownMechanicIntroWaves: new Set(), previousPinchDistance: 0,
    pointerGestureConsumed: false, touchGesture: createTouchMapGesture(),
  };
}

/** A UI-started multi-touch gesture stays consumed until its last pointer ends. */
export function finishPointerGesture(state: RunInteractionState, pointersStillDown: number): void {
  if (pointersStillDown > 0) return;
  state.pointerGestureConsumed = false;
  state.touchGesture = createTouchMapGesture();
  state.lastDugKey = '';
  state.panPointer = undefined;
  state.previousPinchDistance = 0;
  state.previousPinchCenter = undefined;
}

/** Context-changing actions must not leave a hidden lifecycle commitment armed. */
export function cancelRunConfirmations(state: RunInteractionState): void {
  state.waveStartConfirmationPending = false;
  state.resetConfirmationPending = false;
}
