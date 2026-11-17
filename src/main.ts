import Phaser from 'phaser';
import {
  COLS,
  HEART,
  HERO_ENTRY,
  ROWS,
  Tile,
  applyCameraPan,
  createInitialRunStats,
  findPath,
  nextCameraZoomFromPinch,
  nextCameraZoomFromWheel,
  type GridPoint,
  type GuardZoneGrid,
  type DoorGrid,
  type HeroKind,
  type Resources,
  type RoomGrid,
  type RunStats,
  type TrapGrid,
} from './gameLogic';
import { balance } from './content/balance';
import { creatureDefinitions } from './content/creatures';
import { heroDefinitions } from './content/heroes';
import { roomDefinitions } from './content/rooms';
import { tileDefinitions } from './content/tiles';
import { trapDefinitions } from './content/traps';
import { screenToTile as isoScreenToTile, tileDepth, tileToScreen as isoTileToScreen, type IsoConfig } from './iso/coordinates';
import { createDogfoodScenarioState, resolveDogfoodScenarioId, type DogfoodScenarioId } from './simulation/dogfoodScenarios';
import { getMission, playableMissionDefinitions, resolveRunUnlockedActions, type MissionDefinition, type MissionUnlockedAction } from './simulation/missions';
import { advanceRuntimeToTime, createRuntimeClock, runtimeOptionsForMission, spawnRuntimeHero, startRuntimeWave } from './simulation/runtime';
import type { SimEvent } from './simulation/events';
import type { CreatureKind, CreatureState, GamePhase, GameState, HeroState } from './simulation/state';
import { createCreaturePresentationSpec, createEntitySilhouettePlan, createHeroPresentationSpec, createMovePresentationSpec, type EntitySpriteSpec, type MovePresentationTarget } from './phaser/entityPresentation';
import { resolveAudioCue, type AudioCue, type AudioSettings } from './phaser/audioPresenter';
import { resolvePublicAssetPath } from './phaser/assetPaths';
import { getKeyboardAction, keyboardActionEvents } from './phaser/inputController';
import { zoomCameraAt } from './phaser/cameraViewport';
import { SpriteRegistry } from './phaser/spriteRegistry';
import { createSceneRunStateForMission } from './phaser/sceneState';
import { createTileFacetPlan, type TileFacetSide } from './phaser/tileFacetRenderer';
import { createCommandLegendLines, createHudLines } from './ui/hudView';
import { createEscapeAftermathView } from './ui/heroIntentView';
import { createGuardZonePreviewView, createRatStationPreviewView } from './ui/guardZoneView';
import { createMechanicIntroView, shouldShowMechanicIntro } from './ui/mechanicIntroView';
import { createChallengeMilestoneOverlayView } from './ui/challengeMilestoneView';
import { createMobileCommandTrayView, createModeMessage, createModeMessageContext, createTouchControlView, inferMobileCommandCategory, isModeUnlocked, resolveTouchControlAction, toPlacementMode, type Mode } from './ui/modeView';
import { createPlacementAffordanceView } from './ui/placementAffordanceView';
import { createSelectedTileActionsView } from './ui/selectedTileActionsView';
import { createTileOverlayRenderPlan } from './phaser/tileOverlayRenderer';
import { createTrapMarkerView } from './ui/trapView';
import { applyPlayerPlacementCommand, createPlayerPlacementCommand, describePlayerPlacementResult, type PlayerPlacementMode } from './ui/playerPlacementCommand';
import { createViewportLayout } from './ui/viewportLayout';
import { mountModal, type ModalHandle, type ModalView } from './phaser/modalPresenter';
import { createRunInteractionState, finishPointerGesture } from './ui/runInteraction';
import { shouldBlockMapPointer } from './ui/inputProtection';
import { createTileFocusView } from './ui/tileFocusView';
import { createTitleOverlayView, type TitleOverlayAction } from './ui/titleView';
import { toggleAudioSettings } from './ui/audioSettingsView';
import { createBannerMessageView } from './ui/bannerView';
import { createWaveConfirmationPrompt, shouldRequestWaveConfirmation } from './ui/waveConfirmationView';
import { createResetConfirmationPrompt, shouldRequestResetConfirmation } from './ui/resetConfirmationView';
import { createPostWaveDialogueLines } from './ui/postWaveDialogueView';
import './style.css';

type Rat = CreatureState;
type Hero = HeroState;

const TILE_W = 58;
const TILE_H = 30;
const ACTIVE_MISSION_ID = 'root-cellar-allegedly';

class GameScene extends Phaser.Scene {
  private interaction = createRunInteractionState();
  private tiles: Tile[][] = [];
  private rooms: RoomGrid = [];
  private traps: TrapGrid = [];
  private guardZones: GuardZoneGrid = [];
  private doors: DoorGrid = [];
  private tileGraphics!: Phaser.GameObjects.Graphics;
  private pathGraphics!: Phaser.GameObjects.Graphics;
  private focusGraphics!: Phaser.GameObjects.Graphics;
  private tileSprites: Phaser.GameObjects.GameObject[] = [];
  private hud!: Phaser.GameObjects.Text;
  private banner!: Phaser.GameObjects.Text;
  private dialogue!: Phaser.GameObjects.Text;
  private commandLegend!: Phaser.GameObjects.Text;
  private titleOverlay?: ModalHandle;
  private uiCamera!: Phaser.Cameras.Scene2D.Camera;
  private touchButtons: Phaser.GameObjects.Text[] = [];
  private touchHelper?: Phaser.GameObjects.Text;
  private rats: Rat[] = [];
  private heroes: Hero[] = [];
  private ratSprites = new SpriteRegistry<Phaser.GameObjects.Graphics>();
  private heroSprites = new SpriteRegistry<Phaser.GameObjects.Graphics>();
  private heroLabels = new Map<string, Phaser.GameObjects.Text>();
  private resources: Resources = { ...balance.initialResources };
  private stats: RunStats = createInitialRunStats();
  private phase: GamePhase = 'preparing';
  private wave = 0;
  private heroesScheduled = 0;
  private heroesSpawnedThisWave = 0;
  private heartHp: number = balance.heartHp;
  private nextRatId = 1;
  private runtimeClock = createRuntimeClock();
  private message = 'Dig a path, place rats, then press SPACE.';
  private activeMissionId: string = ACTIVE_MISSION_ID;
  private audioContext?: AudioContext;
  private audioEnabled = false;
  private audioSettings: AudioSettings = { enabled: true, volume: 1 };

  preload() {
    this.load.image('oga-rocks', resolvePublicAssetPath('assets/oga/iso-parts/rocks01.png'));
    this.load.image('oga-dug-hole', resolvePublicAssetPath('assets/oga/cave-extras/hole01.png'));
    this.load.image('oga-turnip-box', resolvePublicAssetPath('assets/oga/iso-parts/boxes01.png'));
    this.load.image('oga-treasury', resolvePublicAssetPath('assets/oga/iso-parts/chest01.png'));
    this.load.image('oga-lair', resolvePublicAssetPath('assets/oga/iso-parts/mushroom01.png'));
  }

  create() {
    this.cameras.main.setBackgroundColor('#151018');
    this.tileGraphics = this.add.graphics();
    this.pathGraphics = this.add.graphics().setDepth(1500);
    this.focusGraphics = this.add.graphics().setDepth(1900);
    this.uiCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height).setScroll(0, 0).setZoom(1);
    this.uiCamera.ignore([this.tileGraphics, this.pathGraphics, this.focusGraphics]);

    this.loadActiveMissionState();
    this.configureCamera();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.heroSprites.destroyAll();
      this.heroLabels.forEach(label => label.destroy());
      this.heroLabels.clear();
      this.ratSprites.destroyAll();
      this.clearTitleOverlay();
    });

    const compact = this.isCompact();
    this.hud = this.add.text(10, 10, '', {
      fontFamily: 'monospace', fontSize: compact ? '12px' : '16px', color: '#f5e6c8',
      backgroundColor: '#241a20cc', padding: { x: compact ? 8 : 12, y: compact ? 7 : 10 },
      wordWrap: { width: createViewportLayout(this.scale.width, this.scale.height).hudWidth - 20 },
    }).setScrollFactor(0).setDepth(10_000);
    this.banner = this.add.text(10, compact ? 88 : 120, '', {
      fontFamily: 'monospace', fontSize: compact ? '12px' : '14px', color: '#dbc392',
      backgroundColor: '#241a20aa', padding: { x: compact ? 8 : 12, y: compact ? 6 : 8 },
      wordWrap: { width: createViewportLayout(this.scale.width, this.scale.height).hudWidth - 20 },
    }).setScrollFactor(0).setDepth(10_000);
    this.dialogue = this.add.text(10, compact ? 140 : 180, '', {
      fontFamily: 'monospace', fontSize: compact ? '12px' : '14px', color: '#f5e6c8',
      backgroundColor: '#2d1f2dcc', padding: { x: compact ? 8 : 12, y: compact ? 7 : 9 },
      wordWrap: { width: createViewportLayout(this.scale.width, this.scale.height).hudWidth - 20 },
      lineSpacing: compact ? 4 : 6,
    }).setScrollFactor(0).setDepth(10_000).setInteractive({ useHandCursor: true });
    this.commandLegend = this.add.text(10, this.scale.height - 54, '', {
      fontFamily: 'monospace', fontSize: '12px', color: '#f5e6c8',
      backgroundColor: '#1d151ccc', padding: { x: 10, y: 7 },
      wordWrap: { width: this.uiWidth() - 20 },
      lineSpacing: 3,
    }).setScrollFactor(0).setDepth(10_000);
    this.dialogue.on('pointerdown', (_pointer: Phaser.Input.Pointer, _localX: number, _localY: number, event: Phaser.Types.Input.EventData) => {
      this.consumeUiPointer(event);
      if (this.phase !== 'wave-complete' || !this.isCompact()) return;
      if (this.scale.height < 500) {
        const body = createPostWaveDialogueLines(this.toSimulationState(), { compact: true, mission: this.currentMission() }).slice(1);
        this.clearTitleOverlay();
        this.interaction.titleOverlayVisible = true;
        this.interaction.titleOverlayAction = 'prepare-wave';
        this.presentModal({ title: 'Maintenance planning', subtitle: 'Prepare before starting the next wave.', body, buttonLabel: 'RETURN TO THE CELLAR' });
        return;
      }
      this.interaction.postWaveDialogueCollapsed = !this.interaction.postWaveDialogueCollapsed;
      this.updateHud();
    });
    this.cameras.main.ignore([this.hud, this.banner, this.dialogue, this.commandLegend]);

    const missingPointers = Math.max(0, 3 - this.input.manager.pointers.length);
    if (missingPointers) this.input.addPointer(missingPointers);
    const onBlur = () => {
      this.input.resetPointers();
      finishPointerGesture(this.interaction, 0);
    };
    const onResume = () => { this.runtimeClock.lastUpdatedAtMs = performance.now(); };
    this.game.events.on(Phaser.Core.Events.VISIBLE, onResume);
    this.game.events.on(Phaser.Core.Events.RESUME, onResume);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off(Phaser.Core.Events.VISIBLE, onResume);
      this.game.events.off(Phaser.Core.Events.RESUME, onResume);
    });
    this.game.events.on(Phaser.Core.Events.BLUR, onBlur);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.game.events.off(Phaser.Core.Events.BLUR, onBlur));
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => this.handlePointer(pointer));
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.isPointerOverUi(pointer)) {
        if (pointer.isDown) this.interaction.pointerGestureConsumed = true;
        return;
      }
      if (this.handlePinch()) return;
      if (pointer.isDown) this.handlePointer(pointer);
      else this.updateTileFocus(pointer);
    });
    const onPointerUp = () => finishPointerGesture(this.interaction, this.input.manager.pointers.filter(pointer => pointer.isDown).length);
    this.input.on('pointerup', onPointerUp);
    this.input.on('pointerupoutside', onPointerUp);
    this.input.on('wheel', (pointer: Phaser.Input.Pointer, _gameObjects: unknown, _dx: number, dy: number) => {
      if (this.isPointerOverUi(pointer)) return;
      this.zoomAt(pointer.x, pointer.y, nextCameraZoomFromWheel(this.cameras.main.zoom, dy));
    });
    for (const eventName of keyboardActionEvents) {
      this.input.keyboard?.on(eventName, (event: KeyboardEvent) => this.applyKeyboardAction(eventName, event.timeStamp));
    }
    this.relayoutViewport();
    const onResize = () => this.relayoutViewport(true);
    this.scale.on(Phaser.Scale.Events.RESIZE, onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off(Phaser.Scale.Events.RESIZE, onResize));

    const dogfoodScenarioId = resolveDogfoodScenarioId(window.location.search);
    if (dogfoodScenarioId) this.applyDogfoodScenario(dogfoodScenarioId);

    this.redrawTiles();
    this.updateHud();
    if (!dogfoodScenarioId) this.showTitleOverlay('start');
  }

  private loadActiveMissionState(missionId = ACTIVE_MISSION_ID) {
    this.interaction = createRunInteractionState();
    this.input.resetPointers();
    const state = createSceneRunStateForMission(missionId);
    if (!state) throw new Error(`Missing active mission: ${missionId}`);

    this.activeMissionId = state.missionId;
    this.tiles = state.tiles;
    this.rooms = state.rooms;
    this.traps = state.traps;
    this.doors = state.doors;
    this.guardZones = state.guardZones;
    this.resources = state.resources;
    this.stats = state.stats;
    this.phase = state.phase;
    this.wave = state.wave;
    this.heartHp = state.heartHp;
    this.heroesScheduled = state.heroesScheduled;
    this.heroesSpawnedThisWave = state.heroesSpawnedThisWave;
    this.heroes = state.heroes as Hero[];
    this.rats = state.creatures as Rat[];
    this.nextRatId = state.nextCreatureId;
    this.runtimeClock = createRuntimeClock(state.nextHeroId, performance.now());
    this.message = state.message;
  }

  private applyDogfoodScenario(id: DogfoodScenarioId) {
    const state = createDogfoodScenarioState(id);
    this.tiles = state.tiles;
    this.rooms = state.rooms;
    this.traps = state.traps;
    this.doors = state.doors;
    this.guardZones = state.guardZones;
    this.resources = state.resources;
    this.stats = state.stats;
    this.phase = state.phase;
    this.wave = state.wave;
    this.heartHp = state.heartHp;
    this.heroesScheduled = state.heroesScheduled;
    this.heroesSpawnedThisWave = state.heroesSpawnedThisWave;
    this.heroes = state.heroes as Hero[];
    this.rats = state.creatures as Rat[];
    this.nextRatId = 100;
    this.runtimeClock = createRuntimeClock(100, performance.now());
    this.message = id === 'route-screen'
      ? 'Dogfood route-screen: inspect the Lair support lesson before starting wave 4.'
      : 'Dogfood final hold: inspect Trap/Scout counterplay before starting wave 5.';
    for (const rat of this.rats) this.createCreaturePresentation(rat.id, rat.kind, rat.row, rat.col);
  }

  update(timeMs: number) {
    this.synchronizeRunAt(timeMs);
  }

  private synchronizeRunAt(timeMs: number, beforeInput = false) {
    const state = this.toSimulationState();
    const events = advanceRuntimeToTime(state, this.runtimeClock, timeMs, runtimeOptionsForMission(this.currentMission()), beforeInput);

    this.phase = state.phase;
    this.heartHp = state.heartHp;
    this.heroesScheduled = state.heroesScheduled;
    this.heroesSpawnedThisWave = state.heroesSpawnedThisWave;
    this.heroes = state.heroes as Hero[];
    this.rats = state.creatures as Rat[];

    this.applySimulationEvents(events);
    this.showChallengeMilestoneOverlayIfReady(events);
    this.updateHud();
  }
  private inputTime(timeMs: number): number {
    const normalized = timeMs > 1e12 ? timeMs - performance.timeOrigin : timeMs;
    return Number.isFinite(normalized) && normalized >= 0 ? normalized : performance.now();
  }

  private consumeUiPointer(event: Phaser.Types.Input.EventData) {
    this.interaction.pointerGestureConsumed = true;
    event.stopPropagation();
  }

  private isPointerOverUi(pointer: Phaser.Input.Pointer): boolean {
    if (this.interaction.titleOverlayVisible) return true;
    const controls = [this.hud, this.banner, this.dialogue, this.commandLegend, this.touchHelper, ...this.touchButtons];
    const regions = controls.filter((control): control is Phaser.GameObjects.Text => Boolean(control?.visible && control.text))
      .map(control => control.getBounds());
    return shouldBlockMapPointer(pointer, regions, this.interaction.pointerGestureConsumed);
  }

  private handlePointer(pointer: Phaser.Input.Pointer) {
    this.synchronizeRunAt(this.inputTime(pointer.event.timeStamp), true);
    if (this.isPointerOverUi(pointer)) {
      this.interaction.pointerGestureConsumed = true;
      return;
    }
    if (this.interaction.mode === 'pan') {
      this.panCamera(pointer);
      return;
    }

    if (!new Phaser.Geom.Rectangle(this.cameras.main.x, this.cameras.main.y, this.cameras.main.width, this.cameras.main.height).contains(pointer.x, pointer.y)) return;
    const world = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
    const tile = this.screenToTile(world.x, world.y);
    if (!this.inBounds(tile.row, tile.col)) return;
    this.focusTile(tile);
    if (this.interaction.mode === 'dig') {
      const key = `${tile.row},${tile.col}`;
      if (key === this.interaction.lastDugKey) return;
      this.interaction.lastDugKey = key;
    }
    const placementMode = toPlacementMode(this.interaction.mode);
    if (placementMode) this.executePlayerPlacementCommand(placementMode, tile);
  }

  private applyKeyboardAction(eventName: string, timeMs = performance.now()) {
    this.synchronizeRunAt(this.inputTime(timeMs), true);
    const action = getKeyboardAction(eventName);
    if (this.interaction.titleOverlayVisible) {
      if (action.type === 'start-wave' || (action.type === 'reset-scene' && this.interaction.titleOverlayAction === 'reset')) {
        this.activateTitleOverlayAction();
      }
      return;
    }
    if (action.type === 'set-mode') this.setMode(action.mode);
    else if (action.type === 'spawn-hero') this.spawnHero();
    else if (action.type === 'toggle-audio') this.toggleAudio();
    else if (action.type === 'zoom-in') this.zoomAt(this.cameras.main.x + this.cameras.main.width / 2, this.cameras.main.y + this.cameras.main.height / 2, this.cameras.main.zoom + 0.1);
    else if (action.type === 'zoom-out') this.zoomAt(this.cameras.main.x + this.cameras.main.width / 2, this.cameras.main.y + this.cameras.main.height / 2, this.cameras.main.zoom - 0.1);
    else if (action.type === 'start-wave') this.requestStartWave();
    else if (action.type === 'reset-scene') this.requestResetScene();
  }

  private updateTileFocus(pointer: Phaser.Input.Pointer) {
    if (this.isPointerOverUi(pointer)) return;
    if (!new Phaser.Geom.Rectangle(this.cameras.main.x, this.cameras.main.y, this.cameras.main.width, this.cameras.main.height).contains(pointer.x, pointer.y)) return;
    const world = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
    const tile = this.screenToTile(world.x, world.y);
    if (!this.inBounds(tile.row, tile.col)) {
      this.interaction.focusedTile = undefined;
      this.focusGraphics.clear();
      return;
    }
    this.focusTile(tile);
  }

  private focusTile(tile: GridPoint) {
    if (this.interaction.focusedTile?.row === tile.row && this.interaction.focusedTile.col === tile.col) return;
    this.interaction.focusedTile = tile;
    const state = this.toSimulationState();
    if (state.phase === 'run-won' || state.phase === 'game-over') {
      this.drawTileFocus(tile, 0xffd86b);
      this.updateHud();
      return;
    }
    if (this.interaction.mode === 'guard') {
      const focus = createGuardZonePreviewView(state, tile);
      this.message = this.contextualTileMessage(state, tile, focus.message);
      this.drawTileFocus(tile, focus.highlightColor);
      this.drawGuardZoneCoveragePreview(focus.coveredTiles);
      this.updateHud();
      return;
    }
    if (this.interaction.mode === 'rat') {
      const focus = createRatStationPreviewView(state, tile);
      this.message = this.contextualTileMessage(state, tile, focus.message);
      this.drawTileFocus(tile, focus.highlightColor);
      this.updateHud();
      return;
    }
    if (this.interaction.mode === 'dig') {
      const focus = createPlacementAffordanceView(state, { type: 'dig', row: tile.row, col: tile.col });
      this.message = this.contextualTileMessage(state, tile, focus.message);
      this.drawTileFocus(tile, focus.highlightColor);
      this.updateHud();
      return;
    }
    if (this.interaction.mode === 'seal') {
      const focus = createPlacementAffordanceView(state, { type: 'seal', row: tile.row, col: tile.col });
      this.message = this.contextualTileMessage(state, tile, focus.message);
      this.drawTileFocus(tile, focus.highlightColor);
      this.updateHud();
      return;
    }
    if (this.interaction.mode === 'trap') {
      const focus = createPlacementAffordanceView(state, createPlayerPlacementCommand(state, 'trap', tile));
      this.message = this.contextualTileMessage(state, tile, focus.message);
      this.drawTileFocus(tile, focus.highlightColor);
      this.updateHud();
      return;
    }
    if (this.interaction.mode === 'treasury' || this.interaction.mode === 'lair') {
      const focus = createPlacementAffordanceView(state, { type: 'place-room', row: tile.row, col: tile.col, room: this.interaction.mode });
      this.message = this.contextualTileMessage(state, tile, focus.message);
      this.drawTileFocus(tile, focus.highlightColor);
      this.updateHud();
      return;
    }
    const focus = createTileFocusView(state, tile);
    this.message = this.contextualTileMessage(state, tile, focus.message);
    this.drawTileFocus(tile, focus.highlightColor);
    this.updateHud();
  }

  private contextualTileMessage(state: GameState, tile: GridPoint, message: string): string {
    const actions = createSelectedTileActionsView(state, tile, { compact: this.isCompact(), unlockedActions: this.currentUnlockedActions() });
    return `${message}\n${actions.summary}`;
  }

  private currentUnlockedActions(): MissionUnlockedAction[] | undefined {
    const mission = this.currentMission();
    if (!mission) return undefined;
    return resolveRunUnlockedActions(mission, { stats: this.stats });
  }

  private currentMission(): MissionDefinition | null {
    return getMission(this.activeMissionId);
  }

  private drawTileFocus(tile: GridPoint, color: number) {
    this.focusGraphics.clear();
    const pos = this.tileToScreen(tile.row, tile.col);
    this.focusGraphics.lineStyle(3, color, 0.95);
    this.drawDiamond(this.focusGraphics, pos.x, pos.y - 1, TILE_W * 1.08, TILE_H * 1.08);
    this.focusGraphics.lineStyle(1, 0xffffff, 0.55);
    this.drawDiamond(this.focusGraphics, pos.x, pos.y - 1, TILE_W * 0.82, TILE_H * 0.82);
  }

  private drawGuardZoneCoveragePreview(coveredTiles: GridPoint[]) {
    this.focusGraphics.lineStyle(1, 0xb8b1ff, 0.3).fillStyle(0x6d5dff, 0.08);
    for (const point of coveredTiles) {
      const pos = this.tileToScreen(point.row, point.col);
      this.drawDiamond(this.focusGraphics, pos.x, pos.y - 1, TILE_W * 0.58, TILE_H * 0.58);
    }
  }

  private panCamera(pointer: Phaser.Input.Pointer) {
    if (!this.interaction.panPointer) {
      this.interaction.panPointer = { x: pointer.x, y: pointer.y };
      this.message = 'Pan mode: drag the map. Mouse wheel or pinch to zoom.';
      return;
    }

    const next = applyCameraPan(
      { scrollX: this.cameras.main.scrollX, scrollY: this.cameras.main.scrollY },
      { dx: pointer.x - this.interaction.panPointer.x, dy: pointer.y - this.interaction.panPointer.y },
      this.cameras.main.zoom,
    );
    this.cameras.main.setScroll(next.scrollX, next.scrollY);
    this.interaction.panPointer = { x: pointer.x, y: pointer.y };
  }

  private requestStartWave() {
    this.interaction.resetConfirmationPending = false;
    if (!shouldRequestWaveConfirmation(this.phase)) {
      this.startWave();
      return;
    }
    if (!this.interaction.waveStartConfirmationPending) {
      this.interaction.waveStartConfirmationPending = true;
      this.message = createWaveConfirmationPrompt({ compact: this.isCompact() });
      this.updateHud();
      return;
    }
    this.interaction.waveStartConfirmationPending = false;
    const nextWave = this.wave + 1;
    if (shouldShowMechanicIntro(nextWave, this.interaction.shownMechanicIntroWaves, this.currentMission())) {
      this.showMechanicIntroOverlay(nextWave);
      return;
    }
    this.startWave();
  }

  private requestResetScene() {
    this.interaction.waveStartConfirmationPending = false;
    if (!shouldRequestResetConfirmation(this.phase)) {
      this.scene.restart();
      return;
    }
    if (!this.interaction.resetConfirmationPending) {
      this.interaction.resetConfirmationPending = true;
      this.message = createResetConfirmationPrompt({ compact: this.isCompact() });
      this.updateHud();
      return;
    }
    this.interaction.resetConfirmationPending = false;
    this.scene.restart();
  }

  private startWave() {
    if (this.phase === 'game-over' || this.phase === 'run-won') return;
    if (this.phase === 'wave-active') {
      this.message = 'A wave is already in the cellar. Let the system resolve first.';
      return;
    }

    const path = findPath(this.tiles, HERO_ENTRY.row, HERO_ENTRY.col, HEART.row, HEART.col);
    if (path.length === 0) {
      this.resources.rumor += 1;
      this.message = 'No known route to the turnip box. Heroes argue outside; rumor still rises by 1.';
      return;
    }

    const state = this.toSimulationState();
    const plan = startRuntimeWave(state, this.runtimeClock, this.currentMission());
    if (!plan) return;
    this.wave = state.wave;
    this.phase = state.phase;
    this.heroesScheduled = state.heroesScheduled;
    this.heroesSpawnedThisWave = state.heroesSpawnedThisWave;
    this.playAudioCue(resolveAudioCue({ type: 'action', action: 'wave-start' }, this.audioSettings));
    const thiefCount = plan.heroKinds.filter(kind => kind === 'thief').length;
    const scoutCount = plan.heroKinds.filter(kind => kind === 'scout').length;
    const inspectorCount = plan.heroKinds.filter(kind => kind === 'inspector').length;
    const specialistSummary = [
      thiefCount > 0 ? `${thiefCount} ${thiefCount === 1 ? 'thief' : 'thieves'}` : '',
      scoutCount > 0 ? `${scoutCount} ${scoutCount === 1 ? 'scout' : 'scouts'}` : '',
      inspectorCount > 0 ? `${inspectorCount} ${inspectorCount === 1 ? 'inspector' : 'inspectors'}` : '',
    ].filter(Boolean).join(' and ');
    this.message = specialistSummary
      ? `Wave ${this.wave}: ${plan.heroesToSpawn} heroes, including ${specialistSummary}. The village has sent specialists.`
      : `Wave ${this.wave}: ${plan.heroesToSpawn} heroes heard the cellar contains the First Turnip.`;
  }

  private spawnHero(fromWave = false, kind: HeroKind = 'fighter') {
    if (this.phase === 'game-over' || this.phase === 'run-won') return;
    const state = this.toSimulationState();
    const hero = spawnRuntimeHero(state, this.runtimeClock, kind, fromWave);
    this.heroesSpawnedThisWave = state.heroesSpawnedThisWave;
    this.createHeroPresentation(hero);
  }

  private createHeroPresentation(hero: Hero) {
    if (this.heroSprites.get(hero.id)) return;
    const presentation = createHeroPresentationSpec(hero);
    const pos = this.tileToScreen(HERO_ENTRY.row, HERO_ENTRY.col);
    const sprite = this.createEntitySprite(pos.x, pos.y + presentation.sprite.yOffset, presentation.sprite);
    sprite.setDepth(tileDepth(HERO_ENTRY, presentation.sprite.depthOffset));
    this.uiCamera.ignore(sprite);
    const label = this.add.text(pos.x, pos.y + presentation.label.yOffset, presentation.label.text, {
      fontFamily: 'monospace',
      fontSize: '11px',
      color: presentation.label.color,
      stroke: '#120f16',
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(tileDepth(HERO_ENTRY, presentation.label.depthOffset));
    this.uiCamera.ignore(label);
    this.heroSprites.set(hero.id, sprite);
    this.heroLabels.set(hero.id, label);
    this.redrawTiles();
  }

  private executePlayerPlacementCommand(mode: PlayerPlacementMode, tile: GridPoint) {
    this.interaction.waveStartConfirmationPending = false;
    this.interaction.resetConfirmationPending = false;
    if (this.phase === 'game-over' || this.phase === 'run-won') return;
    const state = this.toSimulationState();
    const command = createPlayerPlacementCommand(state, mode, tile);
    const options = command.type === 'place-creature'
      ? { entityId: `rat-${this.nextRatId}` }
      : undefined;
    const result = applyPlayerPlacementCommand(state, command, this.currentUnlockedActions(), options);
    this.message = describePlayerPlacementResult(state, command, result);

    if (!result.ok) return;
    if (command.type === 'dig') this.playAudioCue(resolveAudioCue({ type: 'action', action: 'dig' }, this.audioSettings));
    if (result.placedCreature) {
      this.createCreaturePresentation(result.placedCreature.id, result.placedCreature.kind, tile.row, tile.col);
      this.nextRatId += 1;
      return;
    }
    this.redrawTiles();
  }


  private createCreaturePresentation(creatureId: string, kind: CreatureKind, row: number, col: number) {
    const presentation = createCreaturePresentationSpec(kind);
    const pos = this.tileToScreen(row, col);
    const sprite = this.createEntitySprite(pos.x, pos.y + presentation.yOffset, presentation);
    sprite.setDepth(tileDepth({ row, col }, presentation.depthOffset));
    this.tweens.add({ targets: sprite, scale: presentation.pulseScale, duration: presentation.pulseDurationMs, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.uiCamera.ignore(sprite);
    this.ratSprites.set(creatureId, sprite);
  }

  private toSimulationState(): GameState {
    return {
      tiles: this.tiles,
      rooms: this.rooms,
      traps: this.traps,
      doors: this.doors,
      guardZones: this.guardZones,
      resources: this.resources,
      stats: this.stats,
      phase: this.phase,
      wave: this.wave,
      heartHp: this.heartHp,
      heroesScheduled: this.heroesScheduled,
      heroesSpawnedThisWave: this.heroesSpawnedThisWave,
      heroes: this.heroes,
      creatures: this.rats,
    };
  }

  private applySimulationEvents(events: SimEvent[]) {
    for (const event of events) {
      this.playAudioCue(resolveAudioCue({ type: 'event', event }, this.audioSettings));
      if (event.type === 'hero-spawned') {
        const hero = this.heroes.find(candidate => candidate.id === event.heroId);
        if (hero) this.createHeroPresentation(hero);
      } else if (event.type === 'creature-moved') {
        const sprite = this.ratSprites.get(event.creatureId);
        if (sprite) {
          this.tweenEntityToTile(sprite, event.to.row, event.to.col, 'creature');
          this.showAlert(event.to.row, event.to.col, '!');
        }
      } else if (event.type === 'hero-moved') {
        const sprite = this.heroSprites.get(event.heroId);
        if (sprite) this.tweenEntityToTile(sprite, event.to.row, event.to.col, 'hero');
        const label = this.heroLabels.get(event.heroId);
        if (label) this.tweenHeroLabelToTile(label, event.to.row, event.to.col);
        this.drawPathPreview();
      } else if (event.type === 'hero-defeated') {
        this.destroyHeroPresentation(event.heroId);
        this.message = event.cause === trapDefinitions['spike-trap'].label
          ? `Hero defeated by ${event.cause}. No loot recovered from the trap.`
          : `Hero defeated by ${event.cause}. +3 loot, +2 rumor.`;
      } else if (event.type === 'hero-fleeing') {
        const sprite = this.heroSprites.get(event.heroId);
        if (sprite) this.repaintHeroSprite(event.heroId, { fillColor: 0xff8f66, strokeColor: 0xffffff });
        this.showAlert(event.at.row, event.at.col, 'FLEE');
        this.message = 'A badly hurt fighter is fleeing. Stop them before panic becomes rumor.';
      } else if (event.type === 'trap-triggered') {
        this.showAlert(event.at.row, event.at.col, `-${event.damage}`);
        this.cameras.main.shake(50, 0.002);
        this.redrawTiles();
      } else if (event.type === 'door-opened') {
        this.showAlert(event.at.row, event.at.col, 'OPEN');
        this.message = event.heroKind === 'thief'
          ? 'Thief picked open a Door. It stays open until the wave ends.'
          : 'Veteran fighter bashed open a Door. It stays open until the wave ends.';
        this.redrawTiles();
        this.drawPathPreview();
      } else if (event.type === 'trap-disarmed') {
        const sprite = this.heroSprites.get(event.heroId);
        if (sprite) this.repaintHeroSprite(event.heroId, { fillColor: heroDefinitions.scout.presentation.color, strokeColor: 0xffffff });
        this.showAlert(event.at.row, event.at.col, 'DISARM');
        this.message = 'Scout disarmed a Spike Trap and is running back to spread the story.';
        this.redrawTiles();
        this.drawPathPreview();
      } else if (event.type === 'evidence-inspected') {
        const sprite = this.heroSprites.get(event.heroId);
        if (sprite) this.repaintHeroSprite(event.heroId, { fillColor: heroDefinitions.inspector.presentation.color, strokeColor: 0xffffff });
        this.showAlert(event.at.row, event.at.col, 'FILED');
        this.message = `Inspector filed a citation. Rumor +${event.rumorDelta} now; stop the escape before it becomes official.`;
        this.drawPathPreview();
      } else if (event.type === 'loot-stolen') {
        const sprite = this.heroSprites.get(event.heroId);
        if (sprite) this.repaintHeroSprite(event.heroId, { fillColor: 0xffd86b, strokeColor: 0xffffff });
        if (event.amount > 0) this.showAlert(event.from.row, event.from.col, 'STEAL');
        else this.showAlert(event.from.row, event.from.col, '0');
        this.message = event.amount > 0
          ? `Thief stole ${event.amount} Loot — intercept them before they escape.`
          : 'Thief found no Loot, but still runs back to spread the story.';
        this.drawPathPreview();
      } else if (event.type === 'hero-escaped') {
        this.showAlert(HERO_ENTRY.row, HERO_ENTRY.col, 'ESCAPE');
        this.destroyHeroPresentation(event.heroId);
        this.message = createEscapeAftermathView(event).message;
      } else if (event.type === 'creature-lost') {
        this.ratSprites.destroy(event.creatureId);
        this.message = 'A defender died heroically, which is probably not a sentence the farmer expected.';
      } else if (event.type === 'creature-attracted') {
        this.createCreaturePresentation(event.creatureId, event.creature, event.at.row, event.at.col);
        this.showAlert(event.at.row, event.at.col, `+${creatureDefinitions[event.creature].label.split(' ')[0].toUpperCase()}`);
        this.message = event.creature === 'goblin'
          ? 'The dungeon looks organized enough to hire trouble. A goblin moved in for free.'
          : 'The dungeon smells promising. A rat moved in for free.';
      } else if (event.type === 'creature-ability-triggered') {
        this.showAlert(event.at.row, event.at.col, event.label);
        this.message = event.ability === 'guard-ambush'
          ? `AMBUSH: guarded goblin hit for +${event.damageBonus} damage inside its zone.`
          : `SWARM: rats surrounded a hero for +${event.damageBonus} bite damage.`;
      } else if (event.type === 'heart-damaged') {
        this.cameras.main.shake(80, 0.004);
      } else if (event.type === 'wave-complete') {
        this.updateTouchButtons();
        this.redrawTiles();
      } else if (event.type === 'run-won') {
        this.message = 'Seven lessons survived. The turnip box is safe, which is apparently how overlords are made. Press C or RESET.';
        this.showTitleOverlay('reset');
      } else if (event.type === 'game-over') {
        this.message = 'The turnip box is smashed. The heroes are confused but victorious. Press C or RESET.';
        this.showTitleOverlay('reset');
      } else if (event.type === 'message') {
        this.message = event.text;
      }
    }
  }

  private redrawTiles() {
    if (!this.tileGraphics) return;
    this.tileGraphics.clear();
    this.clearTileSprites();
    const overlayPlan = createTileOverlayRenderPlan({
      state: this.toSimulationState(),
      mode: this.interaction.mode,
      focusedTile: this.interaction.focusedTile,
      showPrepRiskLabels: this.shouldShowPrepRiskLabels(),
      mission: this.currentMission(),
    });
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const tile = this.tiles[row][col];
        const pos = this.tileToScreen(row, col);
        const tilePresentation = tileDefinitions[tile.kind].presentation;
        const color = tilePresentation.color;
        const outline = tilePresentation.strokeColor ?? 0xffffff;
        const isPreviewPath = overlayPlan.previewPathKeys.has(`${row},${col}`);
        this.tileGraphics.fillStyle(color, 1).lineStyle(1, outline, 0.75);
        this.drawDiamond(this.tileGraphics, pos.x, pos.y, TILE_W, TILE_H);
        this.drawTileFacets(pos.x, pos.y, createTileFacetPlan(tile.kind, isPreviewPath));

        if (tile.kind === 'rock' && (row * 7 + col * 11) % 5 === 0) {
          this.addTileSprite(tileDefinitions.rock.presentation.assetKey ?? 'oga-rocks', row, col, -4, 0.72, 80, 0.78);
        }
        if (tile.kind === 'dug' && !isPreviewPath && (row * 3 + col * 5) % 4 === 0) {
          this.addTileSprite(tileDefinitions.dug.presentation.assetKey ?? 'oga-dug-hole', row, col, -2, 0.68, 82, 0.7);
        }
        if (tile.kind === 'heart') {
          this.addTileSprite(tileDefinitions.heart.presentation.assetKey ?? 'oga-turnip-box', row, col, -12, 1.05, 180);
        }

        const guardZone = this.guardZones[row]?.[col];
        if (guardZone) {
          this.tileGraphics.fillStyle(0x6d5dff, 0.22).lineStyle(2, 0xb8b1ff, 0.92);
          this.drawDiamond(this.tileGraphics, pos.x, pos.y - 1, TILE_W * 0.78, TILE_H * 0.78);
          this.tileGraphics.lineStyle(1, 0x8d86ff, 0.24);
          this.drawDiamond(this.tileGraphics, pos.x, pos.y - 1, TILE_W * (1 + guardZone.radius * 0.34), TILE_H * (1 + guardZone.radius * 0.34));
        }

        const room = this.rooms[row]?.[col];
        if (room) {
          const roomDefinition = roomDefinitions[room];
          const roomColor = roomDefinition.presentation.color;
          const roomOutline = roomDefinition.presentation.strokeColor ?? 0xffffff;
          this.tileGraphics.fillStyle(roomColor, 0.5).lineStyle(2, roomOutline, 0.9);
          this.drawDiamond(this.tileGraphics, pos.x, pos.y - 2, TILE_W * 0.62, TILE_H * 0.62);
          this.addTileSprite(roomDefinition.presentation.assetKey ?? '', row, col, -12, 1, 160);
        }

        const door = this.doors[row]?.[col];
        if (door) {
          this.tileGraphics.fillStyle(door.state === 'closed' ? 0x7b4bc4 : 0xb889ff, door.state === 'closed' ? 0.62 : 0.34)
            .lineStyle(2, 0xf1ddff, door.state === 'closed' ? 0.95 : 0.64);
          this.drawDiamond(this.tileGraphics, pos.x, pos.y - 1, TILE_W * 0.46, TILE_H * 0.24);
          const label = this.add.text(pos.x, pos.y + 10, door.state === 'closed' ? 'DOOR' : 'OPEN', {
            fontFamily: 'monospace',
            fontSize: '9px',
            color: '#f1ddff',
            stroke: '#241a20',
            strokeThickness: 3,
          }).setOrigin(0.5).setDepth(tileDepth({ row, col }, 172));
          this.uiCamera.ignore(label);
          this.tileSprites.push(label);
        }

        const trap = this.traps[row]?.[col];
        if (trap) {
          const marker = createTrapMarkerView(trap);
          this.tileGraphics.fillStyle(marker.fillColor, marker.fillAlpha)
            .lineStyle(2, marker.strokeColor, marker.strokeAlpha);
          this.drawDiamond(this.tileGraphics, pos.x, pos.y - 1, TILE_W * 0.36, TILE_H * 0.36);
          this.tileGraphics.lineStyle(2, marker.strokeColor, marker.strokeAlpha)
            .lineBetween(pos.x - 8, pos.y + 1, pos.x, pos.y - 8)
            .lineBetween(pos.x, pos.y - 8, pos.x + 8, pos.y + 1);
          const label = this.add.text(pos.x, pos.y + 11, marker.label, {
            fontFamily: 'monospace',
            fontSize: '9px',
            color: marker.labelColor,
            stroke: '#241a20',
            strokeThickness: 3,
          }).setOrigin(0.5).setDepth(tileDepth({ row, col }, 175));
          this.uiCamera.ignore(label);
          this.tileSprites.push(label);
        }

        const prepRiskLabel = overlayPlan.prepRiskLabels.get(`${row},${col}`);
        if (prepRiskLabel) {
          const label = this.add.text(pos.x, pos.y - 27, prepRiskLabel.text, {
            fontFamily: 'monospace',
            fontSize: '9px',
            color: prepRiskLabel.color,
            stroke: '#241a20',
            strokeThickness: 3,
          }).setOrigin(0.5).setDepth(tileDepth({ row, col }, 320));
          this.uiCamera.ignore(label);
          this.tileSprites.push(label);
        }
      }
    }
    this.drawPathPreview();
    if (this.interaction.focusedTile && overlayPlan.focus) {
      this.drawTileFocus(this.interaction.focusedTile, overlayPlan.focus.highlightColor);
      if (overlayPlan.focus.coveredTiles.length > 0) {
        this.drawGuardZoneCoveragePreview(overlayPlan.focus.coveredTiles);
      }
    }
  }

  private clearTileSprites() {
    for (const sprite of this.tileSprites) sprite.destroy();
    this.tileSprites = [];
  }

  private shouldShowPrepRiskLabels() {
    return this.phase === 'preparing' || this.phase === 'wave-complete';
  }

  private addTileSprite(key: string, row: number, col: number, yOffset: number, scale: number, depthOffset: number, alpha = 1) {
    if (!this.textures.exists(key)) return;
    const pos = this.tileToScreen(row, col);
    const sprite = this.add.image(pos.x, pos.y + yOffset, key)
      .setOrigin(0.5, 0.5)
      .setScale(scale)
      .setAlpha(alpha)
      .setDepth(tileDepth({ row, col }, depthOffset));
    this.uiCamera?.ignore(sprite);
    this.tileSprites.push(sprite);
  }

  private drawPathPreview() {
    this.pathGraphics.clear();
    const path = findPath(this.tiles, HERO_ENTRY.row, HERO_ENTRY.col, HEART.row, HEART.col);
    if (path.length >= 2) {
      this.drawPathLine(path, 0x6db7ff, 0.44, -3);
    }

    const escapingHeroes = this.heroes.filter(hero => hero.escaping);
    for (const hero of escapingHeroes) {
      const escapePath = findPath(this.tiles, hero.row, hero.col, HERO_ENTRY.row, HERO_ENTRY.col);
      if (escapePath.length >= 2) this.drawPathLine(escapePath, 0xffc857, 0.62, -7, 3.2);
    }
  }

  private drawPathLine(path: GridPoint[], color: number, alpha: number, yOffset: number, dotRadius = 2.4) {
    this.pathGraphics.lineStyle(2, color, alpha);
    this.pathGraphics.beginPath();
    path.forEach((point, index) => {
      const pos = this.tileToScreen(point.row, point.col);
      if (index === 0) this.pathGraphics.moveTo(pos.x, pos.y + yOffset);
      else this.pathGraphics.lineTo(pos.x, pos.y + yOffset);
    });
    this.pathGraphics.strokePath();
    for (const point of path) {
      const pos = this.tileToScreen(point.row, point.col);
      this.pathGraphics.fillStyle(color, alpha * 0.78).fillCircle(pos.x, pos.y + yOffset, dotRadius);
    }
  }

  private configureCamera() {
    const layout = createViewportLayout(this.scale.width, this.scale.height);
    const camera = this.cameras.main;
    camera.setViewport(layout.map.x, layout.map.y, layout.map.width, layout.map.height);
    camera.setZoom(layout.defaultZoom);
    camera.centerOn(0, 250);
  }

  private relayoutViewport(preserveCamera = false) {
    const camera = this.cameras.main;
    const center = camera.getWorldPoint(camera.x + camera.width / 2, camera.y + camera.height / 2);
    const layout = createViewportLayout(this.scale.width, this.scale.height);
    camera.setViewport(layout.map.x, layout.map.y, layout.map.width, layout.map.height);
    if (preserveCamera) camera.centerOn(center.x, center.y);
    this.uiCamera.setViewport(0, 0, layout.width, layout.height);
    const fontSize = layout.compact ? 12 : 14;
    for (const text of [this.hud, this.banner, this.dialogue]) {
      text.setFontSize(fontSize).setWordWrapWidth(layout.hudWidth - 20);
    }
    this.hud.setMaxLines(0);
    this.banner.setMaxLines(layout.short ? 3 : layout.compact ? 4 : 0);
    this.dialogue.setMaxLines(layout.short ? 1 : 0);
    this.touchButtons.forEach(button => button.destroy());
    this.touchButtons = [];
    this.touchHelper?.destroy();
    this.touchHelper = undefined;
    if (layout.compact) this.rebuildTouchControls();
    this.interaction.panPointer = undefined;
    this.interaction.previousPinchDistance = 0;
    this.interaction.previousPinchCenter = undefined;
    this.redrawTiles();
    this.updateHud();
    this.setBackgroundHudVisible(!this.interaction.titleOverlayVisible);
  }

  private handlePinch() {
    const p1 = this.input.pointer1;
    const p2 = this.input.pointer2;
    if (!p1?.isDown || !p2?.isDown) return false;

    const distance = Phaser.Math.Distance.Between(p1.x, p1.y, p2.x, p2.y);
    const center = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };

    if (this.interaction.previousPinchDistance > 0) {
      this.zoomAt(center.x, center.y, nextCameraZoomFromPinch(this.cameras.main.zoom, this.interaction.previousPinchDistance, distance));
    }

    if (this.interaction.previousPinchCenter) {
      const next = applyCameraPan(
        { scrollX: this.cameras.main.scrollX, scrollY: this.cameras.main.scrollY },
        { dx: center.x - this.interaction.previousPinchCenter.x, dy: center.y - this.interaction.previousPinchCenter.y },
        this.cameras.main.zoom,
      );
      this.cameras.main.setScroll(next.scrollX, next.scrollY);
    }

    this.interaction.previousPinchDistance = distance;
    this.interaction.previousPinchCenter = center;
    this.message = 'Pinch zoom / two-finger pan active.';
    return true;
  }

  private zoomAt(screenX: number, screenY: number, zoom: number) {
    const camera = this.cameras.main;
    const next = zoomCameraAt(camera, { x: screenX, y: screenY }, zoom);
    camera.setZoom(next.zoom).setScroll(next.scrollX, next.scrollY);
  }

  private updateHud() {
    const compact = this.isCompact();
    const state = this.toSimulationState();
    this.hud.setText(createHudLines({ state, mode: this.interaction.mode, compact, condensed: true, short: this.scale.height < 500, audioSettings: this.audioSettings, mission: this.currentMission() }));
    this.banner.setY(this.hud.y + this.hud.height + (compact ? 8 : 12));
    this.banner.setText(createBannerMessageView(this.message, { compact }));
    this.commandLegend.setText(compact ? '' : createCommandLegendLines({ audioSettings: this.audioSettings }));
    this.commandLegend.setVisible(!compact && !this.interaction.titleOverlayVisible);
    this.commandLegend.setY(this.scale.height - this.commandLegend.height - 10);
    const dialogueKey = `${state.phase}:${state.wave}`;
    if (dialogueKey !== this.interaction.postWaveDialogueKey) {
      this.interaction.postWaveDialogueKey = dialogueKey;
      this.interaction.postWaveDialogueCollapsed = this.scale.height < 500;
    }
    const dialogueLines = createPostWaveDialogueLines(state, { compact, collapsed: this.interaction.postWaveDialogueCollapsed, mission: this.currentMission() });
    this.dialogue.setY(this.banner.y + (this.banner.text ? this.banner.height + (compact ? 8 : 12) : 0));
    this.dialogue.setText(dialogueLines.join('\n'));
    this.dialogue.setVisible(dialogueLines.length > 0 && !this.interaction.titleOverlayVisible);
  }

  private toggleAudio() {
    this.audioSettings = toggleAudioSettings(this.audioSettings);
    this.message = this.audioSettings.enabled
      ? 'Generated audio cues enabled. Press M to mute.'
      : 'Generated audio cues muted. Press M to unmute.';
    this.updateHud();
  }

  private setMode(mode: Mode) {
    const unlockedActions = this.currentUnlockedActions();
    if (!isModeUnlocked(mode, unlockedActions)) {
      this.interaction.waveStartConfirmationPending = false;
      this.interaction.resetConfirmationPending = false;
      this.message = 'That tool is still locked. Survive the next lesson to explain it to Jan.';
      this.updateTouchButtons();
      this.updateHud();
      return;
    }
    this.interaction.waveStartConfirmationPending = false;
    this.interaction.resetConfirmationPending = false;
    this.interaction.mode = mode;
    this.interaction.activeTouchCategory = inferMobileCommandCategory(mode);
    this.interaction.panPointer = undefined;
    if (this.phase !== 'run-won' && this.phase !== 'game-over') {
      this.message = createModeMessage(mode, createModeMessageContext(this.rooms, this.rats.length));
    }
    this.updateTouchButtons();
    if (this.interaction.focusedTile) {
      const focused = this.interaction.focusedTile;
      this.interaction.focusedTile = undefined;
      this.focusTile(focused);
    } else {
      this.updateHud();
    }
  }

  private rebuildTouchControls() {
    this.touchButtons.forEach(button => button.destroy());
    this.touchButtons = [];
    this.touchHelper?.destroy();
    this.touchHelper = undefined;

    const unlockedActions = this.currentUnlockedActions();
    const tray = createMobileCommandTrayView({ mode: this.interaction.mode, activeCategory: this.interaction.activeTouchCategory, unlockedActions });
    const controls = createTouchControlView(this.interaction.mode, this.interaction.activeTouchCategory, unlockedActions);
    const actionCount = tray.actions.length;
    const actionButtonWidth = Math.floor((this.uiWidth() - 20) / Math.max(1, actionCount));
    const tabButtonWidth = Math.floor((this.uiWidth() - 20) / tray.tabs.length);
    this.touchHelper = this.add.text(10, this.scale.height - 122, tray.helper, {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#dbc392',
      backgroundColor: '#241a20cc',
      padding: { x: 6, y: 4 },
      fixedWidth: this.uiWidth() - 20,
      wordWrap: { width: this.uiWidth() - 32 },
    }).setScrollFactor(0).setDepth(10_001);
    this.cameras.main.ignore(this.touchHelper);

    controls.forEach((control, index) => {
      const actionRow = index < actionCount;
      const rowIndex = actionRow ? index : index - actionCount;
      const buttonWidth = actionRow ? actionButtonWidth : tabButtonWidth;
      const y = actionRow ? this.scale.height - 94 : this.scale.height - 48;
      const button = this.add.text(10 + rowIndex * buttonWidth, y, control.label, {
        fontFamily: 'monospace',
        fontSize: control.label.length > 5 ? '10px' : '12px',
        color: '#f5e6c8',
        backgroundColor: control.active ? '#6b4d35ee' : '#352735dd',
        padding: { x: 4, y: 12 },
        align: 'center',
        fixedWidth: buttonWidth - 4,
      }).setScrollFactor(0).setDepth(10_001).setInteractive({ useHandCursor: true });
      this.cameras.main.ignore(button);
      button.on('pointerdown', (pointer: Phaser.Input.Pointer, _localX: number, _localY: number, event: Phaser.Types.Input.EventData) => {
        this.synchronizeRunAt(this.inputTime(pointer.event.timeStamp), true);
        this.consumeUiPointer(event);
        if (this.interaction.titleOverlayVisible) return;
        const action = resolveTouchControlAction(control.id);
        if (action.type === 'category') {
          this.interaction.waveStartConfirmationPending = false;
          this.interaction.resetConfirmationPending = false;
          this.interaction.activeTouchCategory = action.category;
          this.updateTouchButtons();
        } else if (action.type === 'mode') this.setMode(action.mode);
        else if (action.type === 'wave') this.requestStartWave();
        else if (action.type === 'reset') this.requestResetScene();
      });
      this.touchButtons.push(button);
    });
  }

  private showChallengeMilestoneOverlayIfReady(events: SimEvent[]) {
    const completed = events.find((event): event is Extract<SimEvent, { type: 'wave-complete' }> => event.type === 'wave-complete');
    if (!completed) return;
    const view = createChallengeMilestoneOverlayView({ missionId: this.activeMissionId, completedWave: completed.wave, compact: this.isCompact() });
    if (!view) return;

    this.clearTitleOverlay();
    this.interaction.titleOverlayAction = view.terminal ? 'reset' : 'prepare-wave';
    this.interaction.titleOverlayVisible = true;
    this.setBackgroundHudVisible(!view.suppressBackgroundHud);

    this.presentModal(view);
  }

  private showMechanicIntroOverlay(wave: number) {
    const view = createMechanicIntroView(wave, { compact: this.isCompact(), mission: this.currentMission() });
    if (!view) { this.startWave(); return; }
    this.clearTitleOverlay();
    this.interaction.shownMechanicIntroWaves.add(wave);
    this.interaction.titleOverlayAction = 'start-wave';
    this.interaction.titleOverlayVisible = true;
    this.setBackgroundHudVisible(!view.suppressBackgroundHud);
    this.presentModal(view);
  }

  private showTitleOverlay(action: TitleOverlayAction) {
    this.clearTitleOverlay();
    const view = createTitleOverlayView({ phase: this.phase, started: action === 'reset', compact: this.isCompact(), missions: playableMissionDefinitions(), mission: this.currentMission() });
    this.interaction.titleOverlayAction = view.action;
    this.interaction.titleOverlayVisible = true;
    this.setBackgroundHudVisible(!view.suppressBackgroundHud);
    this.presentModal(view);
  }

  private presentModal(view: ModalView) {
    this.titleOverlay = mountModal(document.getElementById('game')!, view,
      () => { this.synchronizeRunAt(performance.now(), true); this.activateTitleOverlayAction(); },
      id => { this.synchronizeRunAt(performance.now(), true); this.startSelectedMission(id); });
  }

  private startSelectedMission(missionId: string) {
    this.ensureAudioUnlocked();
    this.clearTitleOverlay();
    this.loadActiveMissionState(missionId);
    const mission = getMission(this.activeMissionId);
    this.message = mission?.id === 'visible-wealth-was-a-mistake'
      ? 'Mission 2: build a reachable Treasury, guard the shiny mistake, then start wave 1.'
      : mission?.id === 'suspicious-floor-technology'
        ? 'Mission 3: arm a Spike Trap on the route, keep a rat nearby, then rearm after it fires.'
        : mission?.id === 'municipal-dungeon-rating'
          ? 'Mission 4: create one suspicious evidence target, guard the exit route, and stop paperwork before it escapes.'
          : mission?.id === 'door-with-aspirations'
            ? 'Mission 5: build one Door on a redundant route, station rats nearby, and treat opened Doors as delayed trouble.'
            : mission?.id === 'known-nuisance'
              ? 'Mission 6: combine budget bait, Door delay, trap damage, and paperwork interception. This is how a misunderstanding gets minutes.'
              : mission?.id === 'hold-20'
                ? 'Challenge: hold 20 waves with all Chapter 1 tools. Milestone cards pause after waves 5, 10, 15, and 20.'
                : mission
            ? `Mission started: ${mission.title}. Dig, place rats, then press SPACE or WAVE when ready.`
            : 'Dig, place rats, then press SPACE or WAVE when ready.';
    this.redrawTiles();
    this.updateTouchButtons();
    this.updateHud();
  }

  private activateTitleOverlayAction() {
    this.ensureAudioUnlocked();
    if (this.interaction.titleOverlayAction === 'reset') {
      this.scene.restart();
      return;
    }
    if (this.interaction.titleOverlayAction === 'prepare-wave') {
      this.clearTitleOverlay();
      this.message = 'Maintenance planning: replace defenders and rearm traps, then confirm WAVE when ready.';
      this.updateHud();
      return;
    }
    if (this.interaction.titleOverlayAction === 'start-wave') {
      this.clearTitleOverlay();
      this.startWave();
      return;
    }
    this.clearTitleOverlay();
    this.message = 'Dig, place rats, then press SPACE or WAVE when ready.';
    this.updateHud();
  }

  private clearTitleOverlay() {
    this.titleOverlay?.destroy();
    this.titleOverlay = undefined;
    this.interaction.titleOverlayVisible = false;
    this.setBackgroundHudVisible(true);
  }

  private setBackgroundHudVisible(visible: boolean) {
    this.hud?.setVisible(visible);
    this.banner?.setVisible(visible);
    this.dialogue?.setVisible(visible && Boolean(this.dialogue.text));
    this.commandLegend?.setVisible(visible && !this.isCompact());
    this.touchButtons.forEach(button => button.setVisible(visible));
    this.touchHelper?.setVisible(visible);
  }

  private ensureAudioUnlocked() {
    this.audioEnabled = true;
    if (this.audioContext) return;
    const AudioContextCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextCtor) this.audioContext = new AudioContextCtor();
  }

  private playAudioCue(cue: AudioCue | null) {
    if (!cue || !this.audioEnabled) return;
    this.ensureAudioUnlocked();
    const context = this.audioContext;
    if (!context) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = cue.waveType;
    oscillator.frequency.value = cue.frequencyHz;
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(cue.gain, context.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + cue.durationMs / 1000);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + cue.durationMs / 1000 + 0.02);
  }

  private updateTouchButtons() {
    if (!this.isCompact()) return;
    this.rebuildTouchControls();
  }

  private uiWidth() {
    return this.scale.width;
  }

  private isCompact() {
    return this.scale.width < 700 || this.scale.height < 720;
  }

  private createEntitySprite(x: number, y: number, spec: EntitySpriteSpec) {
    const sprite = this.add.graphics({ x, y });
    this.drawEntitySprite(sprite, spec);
    return sprite;
  }

  private repaintHeroSprite(heroId: string, overrides: Partial<Pick<EntitySpriteSpec, 'fillColor' | 'strokeColor'>>) {
    const sprite = this.heroSprites.get(heroId);
    const hero = this.heroes.find(candidate => candidate.id === heroId);
    if (!sprite || !hero) return;
    const spec = createHeroPresentationSpec(hero).sprite;
    this.drawEntitySprite(sprite, { ...spec, ...overrides });
  }

  private drawEntitySprite(sprite: Phaser.GameObjects.Graphics, spec: EntitySpriteSpec) {
    const plan = createEntitySilhouettePlan(spec.silhouette, spec.radius);
    const points = plan.body.map(({ x, y }) => new Phaser.Math.Vector2(x, y));
    sprite.clear();
    sprite.lineStyle(2, spec.strokeColor, 0.95).fillStyle(spec.fillColor, 1);
    sprite.fillPoints(points, true);
    sprite.strokePoints(points, true);
    if (plan.accent?.kind === 'line' || plan.accent?.kind === 'tail') {
      sprite.lineStyle(plan.accent.kind === 'tail' ? 2 : 1, plan.accent.kind === 'tail' ? spec.fillColor : spec.strokeColor, 0.9);
      sprite.beginPath();
      sprite.moveTo(plan.accent.from.x, plan.accent.from.y);
      sprite.lineTo(plan.accent.to.x, plan.accent.to.y);
      sprite.strokePath();
    } else if (plan.accent?.kind === 'dot') {
      sprite.fillStyle(spec.strokeColor, 0.95).fillCircle(plan.accent.at.x, plan.accent.at.y, plan.accent.radius);
    }
    sprite.lineStyle(1, 0xffffff, 0.22);
    sprite.beginPath();
    sprite.moveTo(plan.body[0].x, plan.body[0].y);
    sprite.lineTo(plan.body[1].x, plan.body[1].y);
    sprite.strokePath();
  }

  private drawDiamond(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number) {
    g.beginPath();
    g.moveTo(x, y - h / 2);
    g.lineTo(x + w / 2, y);
    g.lineTo(x, y + h / 2);
    g.lineTo(x - w / 2, y);
    g.closePath();
    g.fillPath();
    g.strokePath();
  }

  private drawTileFacets(x: number, y: number, plan: ReturnType<typeof createTileFacetPlan>) {
    for (const facet of plan.facets) {
      this.tileGraphics.fillStyle(facet.color, facet.alpha).lineStyle(0, facet.color, 0);
      this.fillFacet(x, y, facet.side);
    }
  }

  private fillFacet(x: number, y: number, side: TileFacetSide) {
    const halfW = TILE_W / 2;
    const halfH = TILE_H / 2;
    const points: Phaser.Math.Vector2[] = side === 'left'
      ? [new Phaser.Math.Vector2(x, y), new Phaser.Math.Vector2(x - halfW, y), new Phaser.Math.Vector2(x, y + halfH)]
      : side === 'right'
        ? [new Phaser.Math.Vector2(x, y), new Phaser.Math.Vector2(x + halfW, y), new Phaser.Math.Vector2(x, y + halfH)]
        : [new Phaser.Math.Vector2(x, y), new Phaser.Math.Vector2(x - halfW, y), new Phaser.Math.Vector2(x, y - halfH), new Phaser.Math.Vector2(x + halfW, y)];
    this.tileGraphics.fillPoints(points, true);
  }

  private tileToScreen(row: number, col: number) {
    const point = isoTileToScreen({ row, col }, this.isoConfig());
    return new Phaser.Math.Vector2(point.x, point.y);
  }

  private screenToTile(x: number, y: number) {
    return isoScreenToTile({ x, y }, this.isoConfig());
  }

  private isoConfig(): IsoConfig {
    return { tileWidth: TILE_W, tileHeight: TILE_H, originX: 0, originY: 88 };
  }

  private tweenEntityToTile(sprite: Phaser.GameObjects.Graphics, row: number, col: number, target: MovePresentationTarget) {
    const presentation = createMovePresentationSpec(target);
    const pos = this.tileToScreen(row, col);
    sprite.setDepth(tileDepth({ row, col }, presentation.depthOffset));
    this.tweens.killTweensOf(sprite);
    this.tweens.add({ targets: sprite, x: pos.x, y: pos.y + presentation.yOffset, duration: presentation.durationMs, ease: 'Sine.easeOut' });
  }

  private tweenHeroLabelToTile(label: Phaser.GameObjects.Text, row: number, col: number) {
    const presentation = createMovePresentationSpec('hero-label');
    const pos = this.tileToScreen(row, col);
    label.setDepth(tileDepth({ row, col }, presentation.depthOffset));
    this.tweens.killTweensOf(label);
    this.tweens.add({ targets: label, x: pos.x, y: pos.y + presentation.yOffset, duration: presentation.durationMs, ease: 'Sine.easeOut' });
  }

  private destroyHeroPresentation(heroId: string) {
    this.heroSprites.destroy(heroId);
    this.heroLabels.get(heroId)?.destroy();
    this.heroLabels.delete(heroId);
  }

  private showAlert(row: number, col: number, text: string) {
    const pos = this.tileToScreen(row, col);
    const alert = this.add.text(pos.x + 6, pos.y - 34, text, {
      fontFamily: 'monospace', fontSize: '16px', color: '#ffe27a',
      stroke: '#241a20', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(tileDepth({ row, col }, 2600));
    this.uiCamera.ignore(alert);
    this.tweens.add({
      targets: alert,
      y: alert.y - 12,
      alpha: 0,
      duration: 520,
      ease: 'Quad.easeOut',
      onComplete: () => alert.destroy(),
    });
  }

  private inBounds(row: number, col: number) {
    return row >= 0 && row < ROWS && col >= 0 && col < COLS;
  }
}

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: window.innerWidth,
  height: window.innerHeight,
  parent: 'game',
  backgroundColor: '#151018',
  // Phaser otherwise caps/smooths long deltas before the fixed-step accumulator sees them.
  fps: { smoothStep: false },
  scene: [GameScene],
  scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH },
};

new Phaser.Game(config);
