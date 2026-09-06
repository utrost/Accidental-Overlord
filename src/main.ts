import Phaser from 'phaser';
import {
  COLS,
  HEART,
  HERO_ENTRY,
  ROWS,
  Tile,
  applyCameraPan,
  calculateRoomWaveRumor,
  clampCameraZoom,
  createInitialRunStats,
  createWavePlan,
  findPath,
  nextCameraZoomFromPinch,
  nextCameraZoomFromWheel,
  type GridPoint,
  type GuardZone,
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
import { applyGameCommand } from './simulation/commands';
import { createDogfoodScenarioState, resolveDogfoodScenarioId, type DogfoodScenarioId } from './simulation/dogfoodScenarios';
import { createMissionWavePlan, getMission, playableMissionDefinitions, resolveMissionUnlockedActions, type MissionDefinition, type MissionUnlockedAction } from './simulation/missions';
import { resolveSpawnObjective } from './simulation/objectives';
import { updateSimulation } from './simulation/updateSimulation';
import { createWaveTargetPressure } from './simulation/waveTargetPressure';
import type { SimEvent } from './simulation/events';
import type { CreatureKind, CreatureState, GamePhase, GameState, HeroState } from './simulation/state';
import { createCreaturePresentationSpec, createEntitySilhouettePlan, createHeroPresentationSpec, createMovePresentationSpec, type EntitySpriteSpec, type MovePresentationTarget } from './phaser/entityPresentation';
import { resolveAudioCue, type AudioCue, type AudioSettings } from './phaser/audioPresenter';
import { resolvePublicAssetPath } from './phaser/assetPaths';
import { getKeyboardAction, keyboardActionEvents } from './phaser/inputController';
import { SpriteRegistry } from './phaser/spriteRegistry';
import { createSceneRunStateForMission } from './phaser/sceneState';
import { createTileFacetPlan, type TileFacetSide } from './phaser/tileFacetRenderer';
import { createCommandLegendLines, createHudLines, type HudMode } from './ui/hudView';
import { createEscapeAftermathView } from './ui/heroIntentView';
import { createGuardZonePreviewView, createRatStationPreviewView } from './ui/guardZoneView';
import { createMechanicIntroView, shouldShowMechanicIntro } from './ui/mechanicIntroView';
import { createChallengeMilestoneOverlayView } from './ui/challengeMilestoneView';
import { createMobileCommandTrayView, createModeMessage, createModeMessageContext, createTouchControlView, inferMobileCommandCategory, isModeUnlocked, resolveTouchControlAction, toPlacementMode, type MobileCommandCategory, type Mode } from './ui/modeView';
import { createPlacementAffordanceView } from './ui/placementAffordanceView';
import { createSelectedTileActionsView } from './ui/selectedTileActionsView';
import { createTileOverlayRenderPlan } from './phaser/tileOverlayRenderer';
import { createTrapMarkerView } from './ui/trapView';
import { createPlayerPlacementCommand, describePlayerPlacementResult, type PlayerPlacementMode } from './ui/playerPlacementCommand';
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
  private tiles: Tile[][] = [];
  private rooms: RoomGrid = [];
  private traps: TrapGrid = [];
  private guardZones: GuardZoneGrid = [];
  private doors: DoorGrid = [];
  private tileGraphics!: Phaser.GameObjects.Graphics;
  private pathGraphics!: Phaser.GameObjects.Graphics;
  private focusGraphics!: Phaser.GameObjects.Graphics;
  private focusedTile?: GridPoint;
  private tileSprites: Phaser.GameObjects.GameObject[] = [];
  private hud!: Phaser.GameObjects.Text;
  private banner!: Phaser.GameObjects.Text;
  private dialogue!: Phaser.GameObjects.Text;
  private commandLegend!: Phaser.GameObjects.Text;
  private postWaveDialogueCollapsed = false;
  private postWaveDialogueKey = '';
  private titleOverlay: Phaser.GameObjects.GameObject[] = [];
  private titleOverlayAction: TitleOverlayAction = 'start';
  private titleOverlayVisible = false;
  private shownMechanicIntroWaves = new Set<number>();
  private uiCamera!: Phaser.Cameras.Scene2D.Camera;
  private touchButtons: Phaser.GameObjects.Text[] = [];
  private touchHelper?: Phaser.GameObjects.Text;
  private activeTouchCategory: MobileCommandCategory = 'build';
  private mode: Mode = 'dig';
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
  private nextHeroId = 1;
  private lastDugKey = '';
  private message = 'Dig a path, place rats, then press SPACE.';
  private waveStartConfirmationPending = false;
  private resetConfirmationPending = false;
  private activeMissionId: string = ACTIVE_MISSION_ID;
  private audioContext?: AudioContext;
  private audioEnabled = false;
  private audioSettings: AudioSettings = { enabled: true, volume: 1 };
  private panPointer?: { x: number; y: number };
  private previousPinchDistance = 0;
  private previousPinchCenter?: { x: number; y: number };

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
      wordWrap: { width: compact ? this.uiWidth() - 20 : 720 },
    }).setScrollFactor(0).setDepth(10_000);
    this.banner = this.add.text(10, compact ? 88 : 120, '', {
      fontFamily: 'monospace', fontSize: compact ? '12px' : '14px', color: '#dbc392',
      backgroundColor: '#241a20aa', padding: { x: compact ? 8 : 12, y: compact ? 6 : 8 },
      wordWrap: { width: compact ? this.uiWidth() - 20 : 560 },
    }).setScrollFactor(0).setDepth(10_000);
    this.dialogue = this.add.text(10, compact ? 140 : 180, '', {
      fontFamily: 'monospace', fontSize: compact ? '12px' : '14px', color: '#f5e6c8',
      backgroundColor: '#2d1f2dcc', padding: { x: compact ? 8 : 12, y: compact ? 7 : 9 },
      wordWrap: { width: compact ? this.uiWidth() - 20 : 560 },
      lineSpacing: compact ? 4 : 6,
    }).setScrollFactor(0).setDepth(10_000).setInteractive({ useHandCursor: true });
    this.commandLegend = this.add.text(10, this.scale.height - 54, '', {
      fontFamily: 'monospace', fontSize: '12px', color: '#f5e6c8',
      backgroundColor: '#1d151ccc', padding: { x: 10, y: 7 },
      wordWrap: { width: this.uiWidth() - 20 },
      lineSpacing: 3,
    }).setScrollFactor(0).setDepth(10_000);
    this.dialogue.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event.stopPropagation();
      if (this.phase !== 'wave-complete' || !this.isCompact()) return;
      this.postWaveDialogueCollapsed = !this.postWaveDialogueCollapsed;
      this.updateHud();
    });
    this.cameras.main.ignore([this.hud, this.banner, this.dialogue, this.commandLegend]);

    this.input.addPointer(2);
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => this.handlePointer(pointer));
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.titleOverlayVisible) return;
      if (this.handlePinch()) return;
      if (pointer.isDown) this.handlePointer(pointer);
      else this.updateTileFocus(pointer);
    });
    this.input.on('pointerup', () => {
      this.lastDugKey = '';
      this.panPointer = undefined;
      this.previousPinchDistance = 0;
      this.previousPinchCenter = undefined;
    });
    this.input.on('wheel', (pointer: Phaser.Input.Pointer, _gameObjects: unknown, _dx: number, dy: number) => {
      if (this.titleOverlayVisible) return;
      this.zoomAt(pointer.x, pointer.y, nextCameraZoomFromWheel(this.cameras.main.zoom, dy));
    });
    for (const eventName of keyboardActionEvents) {
      this.input.keyboard?.on(eventName, () => this.applyKeyboardAction(eventName));
    }
    if (compact) this.createTouchControls();

    const dogfoodScenarioId = resolveDogfoodScenarioId(window.location.search);
    if (dogfoodScenarioId) this.applyDogfoodScenario(dogfoodScenarioId);

    this.redrawTiles();
    this.updateHud();
    if (!dogfoodScenarioId) this.showTitleOverlay('start');
  }

  private loadActiveMissionState(missionId = ACTIVE_MISSION_ID) {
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
    this.nextHeroId = state.nextHeroId;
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
    this.nextHeroId = 100;
    this.message = id === 'route-screen'
      ? 'Dogfood route-screen: inspect the Lair support lesson before starting wave 4.'
      : 'Dogfood final hold: inspect Trap/Scout counterplay before starting wave 5.';
    for (const rat of this.rats) this.createCreaturePresentation(rat.id, rat.kind, rat.row, rat.col);
  }

  update(_: number, deltaMs: number) {
    const state = this.toSimulationState();
    const activeMission = this.currentMission();
    const events = updateSimulation(state, deltaMs / 1000, activeMission ? {
      winWave: activeMission.winCondition.wavesRequired,
      winMessage: activeMission.id === 'hold-20'
        ? 'Twenty held. Jan remains legally confused. Press C or RESET.'
        : undefined,
    } : undefined);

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
  private handlePointer(pointer: Phaser.Input.Pointer) {
    if (this.titleOverlayVisible) return;
    if (this.touchButtons.some(button => button.getBounds().contains(pointer.x, pointer.y))) return;
    if (this.mode === 'pan') {
      this.panCamera(pointer);
      return;
    }

    const world = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
    const tile = this.screenToTile(world.x, world.y);
    if (!this.inBounds(tile.row, tile.col)) return;
    this.focusTile(tile);
    if (this.mode === 'dig') {
      const key = `${tile.row},${tile.col}`;
      if (key === this.lastDugKey) return;
      this.lastDugKey = key;
    }
    const placementMode = toPlacementMode(this.mode);
    if (placementMode) this.executePlayerPlacementCommand(placementMode, tile);
  }

  private applyKeyboardAction(eventName: string) {
    const action = getKeyboardAction(eventName);
    if (this.titleOverlayVisible) {
      if (action.type === 'start-wave' || (action.type === 'reset-scene' && this.titleOverlayAction === 'reset')) {
        this.activateTitleOverlayAction();
      }
      return;
    }
    if (action.type === 'set-mode') this.setMode(action.mode);
    else if (action.type === 'spawn-hero') this.spawnHero();
    else if (action.type === 'toggle-audio') this.toggleAudio();
    else if (action.type === 'zoom-in') this.zoomAt(this.scale.width / 2, this.scale.height / 2, this.cameras.main.zoom + 0.1);
    else if (action.type === 'zoom-out') this.zoomAt(this.scale.width / 2, this.scale.height / 2, this.cameras.main.zoom - 0.1);
    else if (action.type === 'start-wave') this.requestStartWave();
    else if (action.type === 'reset-scene') this.requestResetScene();
  }

  private updateTileFocus(pointer: Phaser.Input.Pointer) {
    if (this.touchButtons.some(button => button.getBounds().contains(pointer.x, pointer.y))) return;
    const world = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
    const tile = this.screenToTile(world.x, world.y);
    if (!this.inBounds(tile.row, tile.col)) {
      this.focusedTile = undefined;
      this.focusGraphics.clear();
      return;
    }
    this.focusTile(tile);
  }

  private focusTile(tile: GridPoint) {
    if (this.focusedTile?.row === tile.row && this.focusedTile.col === tile.col) return;
    this.focusedTile = tile;
    const state = this.toSimulationState();
    if (state.phase === 'run-won' || state.phase === 'game-over') {
      this.drawTileFocus(tile, 0xffd86b);
      this.updateHud();
      return;
    }
    if (this.mode === 'guard') {
      const focus = createGuardZonePreviewView(state, tile);
      this.message = this.contextualTileMessage(state, tile, focus.message);
      this.drawTileFocus(tile, focus.highlightColor);
      this.drawGuardZoneCoveragePreview(focus.coveredTiles);
      this.updateHud();
      return;
    }
    if (this.mode === 'rat') {
      const focus = createRatStationPreviewView(state, tile);
      this.message = this.contextualTileMessage(state, tile, focus.message);
      this.drawTileFocus(tile, focus.highlightColor);
      this.updateHud();
      return;
    }
    if (this.mode === 'dig') {
      const focus = createPlacementAffordanceView(state, { type: 'dig', row: tile.row, col: tile.col });
      this.message = this.contextualTileMessage(state, tile, focus.message);
      this.drawTileFocus(tile, focus.highlightColor);
      this.updateHud();
      return;
    }
    if (this.mode === 'seal') {
      const focus = createPlacementAffordanceView(state, { type: 'seal', row: tile.row, col: tile.col });
      this.message = this.contextualTileMessage(state, tile, focus.message);
      this.drawTileFocus(tile, focus.highlightColor);
      this.updateHud();
      return;
    }
    if (this.mode === 'trap') {
      const focus = createPlacementAffordanceView(state, createPlayerPlacementCommand(state, 'trap', tile));
      this.message = this.contextualTileMessage(state, tile, focus.message);
      this.drawTileFocus(tile, focus.highlightColor);
      this.updateHud();
      return;
    }
    if (this.mode === 'treasury' || this.mode === 'lair') {
      const focus = createPlacementAffordanceView(state, { type: 'place-room', row: tile.row, col: tile.col, room: this.mode });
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
    return resolveMissionUnlockedActions(mission, this.wave);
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
    if (!this.panPointer) {
      this.panPointer = { x: pointer.x, y: pointer.y };
      this.message = 'Pan mode: drag the map. Mouse wheel or pinch to zoom.';
      return;
    }

    const next = applyCameraPan(
      { scrollX: this.cameras.main.scrollX, scrollY: this.cameras.main.scrollY },
      { dx: pointer.x - this.panPointer.x, dy: pointer.y - this.panPointer.y },
      this.cameras.main.zoom,
    );
    this.cameras.main.setScroll(next.scrollX, next.scrollY);
    this.panPointer = { x: pointer.x, y: pointer.y };
  }

  private requestStartWave() {
    this.resetConfirmationPending = false;
    if (!shouldRequestWaveConfirmation(this.phase)) {
      this.startWave();
      return;
    }
    if (!this.waveStartConfirmationPending) {
      this.waveStartConfirmationPending = true;
      this.message = createWaveConfirmationPrompt({ compact: this.isCompact() });
      this.updateHud();
      return;
    }
    this.waveStartConfirmationPending = false;
    const nextWave = this.wave + 1;
    if (shouldShowMechanicIntro(nextWave, this.shownMechanicIntroWaves)) {
      this.showMechanicIntroOverlay(nextWave);
      return;
    }
    this.startWave();
  }

  private requestResetScene() {
    this.waveStartConfirmationPending = false;
    if (!shouldRequestResetConfirmation(this.phase)) {
      this.scene.restart();
      return;
    }
    if (!this.resetConfirmationPending) {
      this.resetConfirmationPending = true;
      this.message = createResetConfirmationPrompt({ compact: this.isCompact() });
      this.updateHud();
      return;
    }
    this.resetConfirmationPending = false;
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

    this.wave += 1;
    this.playAudioCue(resolveAudioCue({ type: 'action', action: 'wave-start' }, this.audioSettings));
    const roomRumor = calculateRoomWaveRumor(this.rooms);
    if (roomRumor > 0) this.resources.rumor += roomRumor;
    this.phase = 'wave-active';
    this.heroesSpawnedThisWave = 0;
    const pressure = createWaveTargetPressure(this.toSimulationState());
    const activeMission = getMission(this.activeMissionId);
    const plan = activeMission
      ? createMissionWavePlan(activeMission, this.wave)
        ?? createWavePlan(this.wave, this.resources.rumor, pressure.reachableTreasuryCount, pressure.reachableArmedTrapCount, pressure.reachableEvidenceCount)
      : createWavePlan(this.wave, this.resources.rumor, pressure.reachableTreasuryCount, pressure.reachableArmedTrapCount, pressure.reachableEvidenceCount);
    this.heroesScheduled = plan.heroesToSpawn;
    for (let i = 0; i < plan.heroesToSpawn; i += 1) {
      this.time.delayedCall(i * balance.wave.spawnIntervalMs, () => this.spawnHero(true, plan.heroKinds[i]));
    }
    const thiefCount = plan.heroKinds.filter(kind => kind === 'thief').length;
    const scoutCount = plan.heroKinds.filter(kind => kind === 'scout').length;
    const inspectorCount = plan.heroKinds.filter(kind => kind === 'inspector').length;
    const specialistSummary = [
      thiefCount > 0 ? `${thiefCount} ${thiefCount === 1 ? 'thief' : 'thieves'}` : '',
      scoutCount > 0 ? `${scoutCount} ${scoutCount === 1 ? 'scout' : 'scouts'}` : '',
      inspectorCount > 0 ? `${inspectorCount} ${inspectorCount === 1 ? 'inspector' : 'inspectors'}` : '',
    ].filter(Boolean).join(' and ');
    this.message = specialistSummary
      ? `Wave ${this.wave}: ${plan.heroesToSpawn} heroes, including ${specialistSummary}. Rumor is drawing specialists.`
      : `Wave ${this.wave}: ${plan.heroesToSpawn} heroes heard the cellar contains the First Turnip.`;
  }

  private spawnHero(fromWave = false, kind: HeroKind = 'fighter') {
    if (this.phase === 'game-over' || this.phase === 'run-won') return;
    const objective = this.getHeroObjective(kind);
    const path = findPath(this.tiles, HERO_ENTRY.row, HERO_ENTRY.col, objective.row, objective.col);
    if (path.length === 0) {
      this.resources.rumor += 1;
      this.message = kind === 'thief'
        ? 'No known route to the Treasury. The thief spreads rumors about impossible wealth anyway.'
        : kind === 'scout'
          ? 'No known route to an armed trap. The scout reports suspicious cellar engineering anyway.'
          : kind === 'inspector'
            ? 'No known route to suspicious evidence. The inspector writes a memo anyway.'
            : 'No known route to the turnip box. The heroes argue outside; rumor still rises.';
      if (fromWave) this.heroesScheduled = this.heroesSpawnedThisWave;
      return;
    }
    if (fromWave) this.heroesSpawnedThisWave += 1;
    const definition = heroDefinitions[kind];
    const hero: Hero = {
      id: `hero-${this.nextHeroId}`,
      kind,
      row: HERO_ENTRY.row,
      col: HERO_ENTRY.col,
      hp: definition.hp + this.wave * definition.hpPerWave,
      progress: 0,
      objective,
    };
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
    this.heroes.push(hero);
    this.heroSprites.set(hero.id, sprite);
    this.heroLabels.set(hero.id, label);
    this.nextHeroId += 1;
    this.redrawTiles();
  }

  private getHeroObjective(kind: HeroKind): GridPoint {
    return resolveSpawnObjective(this.toSimulationState(), kind);
  }

  private executePlayerPlacementCommand(mode: PlayerPlacementMode, tile: GridPoint) {
    this.waveStartConfirmationPending = false;
    this.resetConfirmationPending = false;
    if (this.phase === 'game-over' || this.phase === 'run-won') return;
    const state = this.toSimulationState();
    const command = createPlayerPlacementCommand(state, mode, tile);
    const options = command.type === 'place-creature'
      ? { entityId: `rat-${this.nextRatId}` }
      : undefined;
    const result = applyGameCommand(state, command, options);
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
      if (event.type === 'creature-moved') {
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
      mode: this.mode,
      focusedTile: this.focusedTile,
      showPrepRiskLabels: this.shouldShowPrepRiskLabels(),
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
    if (this.focusedTile && overlayPlan.focus) {
      this.drawTileFocus(this.focusedTile, overlayPlan.focus.highlightColor);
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
    const camera = this.cameras.main;
    const initialZoom = this.isCompact() ? 0.72 : 0.95;
    camera.setZoom(initialZoom);
    camera.centerOn(this.scale.width / 2, this.scale.height / 2 + 160);
  }

  private handlePinch() {
    const p1 = this.input.pointer1;
    const p2 = this.input.pointer2;
    if (!p1?.isDown || !p2?.isDown) return false;

    const distance = Phaser.Math.Distance.Between(p1.x, p1.y, p2.x, p2.y);
    const center = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };

    if (this.previousPinchDistance > 0) {
      this.zoomAt(center.x, center.y, nextCameraZoomFromPinch(this.cameras.main.zoom, this.previousPinchDistance, distance));
    }

    if (this.previousPinchCenter) {
      const next = applyCameraPan(
        { scrollX: this.cameras.main.scrollX, scrollY: this.cameras.main.scrollY },
        { dx: center.x - this.previousPinchCenter.x, dy: center.y - this.previousPinchCenter.y },
        this.cameras.main.zoom,
      );
      this.cameras.main.setScroll(next.scrollX, next.scrollY);
    }

    this.previousPinchDistance = distance;
    this.previousPinchCenter = center;
    this.message = 'Pinch zoom / two-finger pan active.';
    return true;
  }

  private zoomAt(screenX: number, screenY: number, zoom: number) {
    const camera = this.cameras.main;
    const before = camera.getWorldPoint(screenX, screenY);
    camera.setZoom(clampCameraZoom(zoom));
    const after = camera.getWorldPoint(screenX, screenY);
    camera.scrollX += before.x - after.x;
    camera.scrollY += before.y - after.y;
  }

  private updateHud() {
    const compact = this.isCompact();
    const state = this.toSimulationState();
    this.hud.setText(createHudLines({ state, mode: this.mode, compact, audioSettings: this.audioSettings, mission: this.currentMission() }));
    this.banner.setY(this.hud.y + this.hud.height + (compact ? 8 : 12));
    this.banner.setText(createBannerMessageView(this.message, { compact }));
    this.commandLegend.setText(compact ? '' : createCommandLegendLines({ audioSettings: this.audioSettings }));
    this.commandLegend.setVisible(!compact && !this.titleOverlayVisible);
    this.commandLegend.setY(this.scale.height - this.commandLegend.height - 10);
    const dialogueKey = `${state.phase}:${state.wave}`;
    if (dialogueKey !== this.postWaveDialogueKey) {
      this.postWaveDialogueKey = dialogueKey;
      this.postWaveDialogueCollapsed = false;
    }
    const dialogueLines = createPostWaveDialogueLines(state, { compact, collapsed: this.postWaveDialogueCollapsed });
    this.dialogue.setY(this.banner.y + (this.banner.text ? this.banner.height + (compact ? 8 : 12) : 0));
    this.dialogue.setText(dialogueLines.join('\n'));
    this.dialogue.setVisible(dialogueLines.length > 0 && !this.titleOverlayVisible);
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
      this.waveStartConfirmationPending = false;
      this.resetConfirmationPending = false;
      this.message = 'That tool is still locked. Survive the next lesson to explain it to Jan.';
      this.updateTouchButtons();
      this.updateHud();
      return;
    }
    this.waveStartConfirmationPending = false;
    this.resetConfirmationPending = false;
    this.mode = mode;
    this.activeTouchCategory = inferMobileCommandCategory(mode);
    this.panPointer = undefined;
    if (this.phase !== 'run-won' && this.phase !== 'game-over') {
      this.message = createModeMessage(mode, createModeMessageContext(this.rooms, this.rats.length));
    }
    this.updateTouchButtons();
    if (this.focusedTile) {
      const focused = this.focusedTile;
      this.focusedTile = undefined;
      this.focusTile(focused);
    } else {
      this.updateHud();
    }
  }

  private createTouchControls() {
    this.rebuildTouchControls();
  }

  private rebuildTouchControls() {
    this.touchButtons.forEach(button => button.destroy());
    this.touchButtons = [];
    this.touchHelper?.destroy();
    this.touchHelper = undefined;

    const unlockedActions = this.currentUnlockedActions();
    const tray = createMobileCommandTrayView({ mode: this.mode, activeCategory: this.activeTouchCategory, unlockedActions });
    const controls = createTouchControlView(this.mode, this.activeTouchCategory, unlockedActions);
    const actionCount = tray.actions.length;
    const actionButtonWidth = Math.floor((this.uiWidth() - 20) / Math.max(1, actionCount));
    const tabButtonWidth = Math.floor((this.uiWidth() - 20) / tray.tabs.length);
    this.touchHelper = this.add.text(10, this.scale.height - 112, tray.helper, {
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
      const y = actionRow ? this.scale.height - 84 : this.scale.height - 46;
      const button = this.add.text(10 + rowIndex * buttonWidth, y, control.label, {
        fontFamily: 'monospace',
        fontSize: control.label.length > 5 ? '10px' : '12px',
        color: '#f5e6c8',
        backgroundColor: control.active ? '#6b4d35ee' : '#352735dd',
        padding: { x: 4, y: 8 },
        align: 'center',
        fixedWidth: buttonWidth - 4,
      }).setScrollFactor(0).setDepth(10_001).setInteractive({ useHandCursor: true });
      this.cameras.main.ignore(button);
      button.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event.stopPropagation();
        const action = resolveTouchControlAction(control.id);
        if (action.type === 'category') {
          this.waveStartConfirmationPending = false;
          this.resetConfirmationPending = false;
          this.activeTouchCategory = action.category;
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
    const compact = this.isCompact();
    this.titleOverlayAction = view.terminal ? 'reset' : 'start-wave';
    this.titleOverlayVisible = true;
    this.setBackgroundHudVisible(!view.suppressBackgroundHud);

    const width = compact ? this.uiWidth() - 28 : Math.min(600, this.uiWidth() - 80);
    const x = this.scale.width / 2;
    const y = compact ? 72 : 110;
    const cardHeight = compact ? 360 : 400;
    const backdrop = this.add.rectangle(this.scale.width / 2, this.scale.height / 2, this.scale.width, this.scale.height, 0x08050a, view.backdropAlpha)
      .setScrollFactor(0).setDepth(20_000).setInteractive();
    const card = this.add.rectangle(x, y + cardHeight / 2, width, cardHeight, 0x241a20, 0.95)
      .setStrokeStyle(2, 0xffd08a, 0.9).setScrollFactor(0).setDepth(20_001);
    const eyebrow = this.add.text(x, y + 18, view.eyebrow, {
      fontFamily: 'monospace', fontSize: compact ? '11px' : '13px', color: '#dbc392', align: 'center', fixedWidth: width - 36,
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(20_002);
    const title = this.add.text(x, y + (compact ? 44 : 48), view.title, {
      fontFamily: 'monospace', fontSize: compact ? '21px' : '30px', color: '#ffd08a', align: 'center', fixedWidth: width - 32,
      wordWrap: { width: width - 32 },
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(20_002);
    const subtitle = this.add.text(x, y + (compact ? 92 : 106), view.subtitle, {
      fontFamily: 'monospace', fontSize: compact ? '12px' : '15px', color: '#f5e6c8', align: 'center', fixedWidth: width - 44,
      wordWrap: { width: width - 44 },
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(20_002);
    const body = this.add.text(x, y + (compact ? 144 : 162), view.body.join('\n\n'), {
      fontFamily: 'monospace', fontSize: compact ? '12px' : '14px', color: '#dbc392', align: 'left', fixedWidth: width - 56,
      wordWrap: { width: width - 56 },
      lineSpacing: compact ? 4 : 6,
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(20_002);
    const button = this.add.text(x, y + cardHeight - 64, view.buttonLabel, {
      fontFamily: 'monospace', fontSize: compact ? '11px' : '13px', color: '#151018', backgroundColor: '#ffd08a', padding: { x: 14, y: 10 },
      align: 'center', fixedWidth: width - 74,
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(20_003).setInteractive({ useHandCursor: true });
    button.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event.stopPropagation();
      this.activateTitleOverlayAction();
    });
    this.titleOverlay = [backdrop, card, eyebrow, title, subtitle, body, button];
    this.cameras.main.ignore(this.titleOverlay);
  }

  private showMechanicIntroOverlay(wave: number) {
    this.clearTitleOverlay();
    const compact = this.isCompact();
    const view = createMechanicIntroView(wave, { compact });
    if (!view) {
      this.startWave();
      return;
    }
    this.shownMechanicIntroWaves.add(wave);
    this.titleOverlayAction = 'start-wave';
    this.titleOverlayVisible = true;
    this.setBackgroundHudVisible(!view.suppressBackgroundHud);

    const width = compact ? this.uiWidth() - 28 : Math.min(620, this.uiWidth() - 80);
    const x = this.scale.width / 2;
    const y = compact ? 62 : 92;
    const cardHeight = compact ? 430 : 460;
    const backdrop = this.add.rectangle(this.scale.width / 2, this.scale.height / 2, this.scale.width, this.scale.height, 0x08050a, view.backdropAlpha)
      .setScrollFactor(0).setDepth(20_000).setInteractive();
    const card = this.add.rectangle(x, y + cardHeight / 2, width, cardHeight, 0x241a20, 0.95)
      .setStrokeStyle(2, 0xc77dff, 0.9).setScrollFactor(0).setDepth(20_001);
    const eyebrow = this.add.text(x, y + 20, view.eyebrow, {
      fontFamily: 'monospace', fontSize: compact ? '11px' : '13px', color: '#dbc392', align: 'center', fixedWidth: width - 36,
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(20_002);
    const title = this.add.text(x, y + (compact ? 44 : 48), view.title, {
      fontFamily: 'monospace', fontSize: compact ? '21px' : '30px', color: '#ffd08a', align: 'center', fixedWidth: width - 32,
      wordWrap: { width: width - 32 },
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(20_002);
    const subtitle = this.add.text(x, y + (compact ? 94 : 105), view.subtitle, {
      fontFamily: 'monospace', fontSize: compact ? '12px' : '15px', color: '#f5e6c8', align: 'center', fixedWidth: width - 44,
      wordWrap: { width: width - 44 },
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(20_002);
    const body = this.add.text(x, y + (compact ? 150 : 168), view.body.join('\n\n'), {
      fontFamily: 'monospace', fontSize: compact ? '12px' : '14px', color: '#dbc392', align: 'left', fixedWidth: width - 56,
      wordWrap: { width: width - 56 },
      lineSpacing: compact ? 4 : 6,
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(20_002);
    const button = this.add.text(x, y + cardHeight - 66, view.buttonLabel, {
      fontFamily: 'monospace', fontSize: compact ? '11px' : '13px', color: '#151018', backgroundColor: '#ffd08a', padding: { x: 14, y: 10 },
      align: 'center', fixedWidth: width - 74,
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(20_003).setInteractive({ useHandCursor: true });
    button.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event.stopPropagation();
      this.activateTitleOverlayAction();
    });
    this.titleOverlay = [backdrop, card, eyebrow, title, subtitle, body, button];
    this.cameras.main.ignore(this.titleOverlay);
  }

  private showTitleOverlay(action: TitleOverlayAction) {
    this.clearTitleOverlay();
    const compact = this.isCompact();
    const view = createTitleOverlayView({ phase: this.phase, started: action === 'reset', compact, missions: playableMissionDefinitions(), mission: this.currentMission() });
    this.titleOverlayAction = view.action;
    this.titleOverlayVisible = true;
    this.setBackgroundHudVisible(!view.suppressBackgroundHud);

    const width = compact ? this.uiWidth() - 28 : Math.min(560, this.uiWidth() - 80);
    const x = this.scale.width / 2;
    const y = compact ? 84 : 120;
    const cardHeight = compact ? 430 : 480;
    const backdrop = this.add.rectangle(this.scale.width / 2, this.scale.height / 2, this.scale.width, this.scale.height, 0x08050a, view.backdropAlpha)
      .setScrollFactor(0).setDepth(20_000).setInteractive();
    const card = this.add.rectangle(x, y + cardHeight / 2, width, cardHeight, 0x241a20, 0.94)
      .setStrokeStyle(2, 0xffd08a, 0.86).setScrollFactor(0).setDepth(20_001);
    const title = this.add.text(x, y + 22, view.title, {
      fontFamily: 'monospace', fontSize: compact ? '24px' : '34px', color: '#ffd08a', align: 'center', fixedWidth: width - 32,
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(20_002);
    const subtitle = this.add.text(x, y + (compact ? 62 : 78), view.subtitle, {
      fontFamily: 'monospace', fontSize: compact ? '12px' : '15px', color: '#f5e6c8', align: 'center', fixedWidth: width - 42,
      wordWrap: { width: width - 42 },
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(20_002);
    const body = this.add.text(x, y + (compact ? 100 : 145), view.body.join('\n'), {
      fontFamily: 'monospace', fontSize: compact ? '12px' : '14px', color: '#dbc392', align: 'left', fixedWidth: width - 54,
      wordWrap: { width: width - 54 },
      lineSpacing: compact ? 5 : 8,
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(20_002);
    const buttonViews = view.missionButtons ?? [];
    const missionButtonSpacing = compact ? 34 : 40;
    const missionButtonTop = y + cardHeight - 58 - Math.max(0, buttonViews.length - 1) * missionButtonSpacing;
    const buttons = buttonViews.length > 0
      ? buttonViews.map((buttonView, index) => {
          const button = this.add.text(x, missionButtonTop + index * missionButtonSpacing, buttonView.label, {
            fontFamily: 'monospace', fontSize: compact ? '12px' : '14px', color: '#151018', backgroundColor: buttonView.primary ? '#ffd08a' : '#dbc392', padding: { x: 14, y: 8 },
            align: 'center', fixedWidth: width - 70,
          }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(20_003).setInteractive({ useHandCursor: true });
          button.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            pointer.event.stopPropagation();
            this.startSelectedMission(buttonView.missionId);
          });
          return button;
        })
      : [this.add.text(x, y + cardHeight - 70, view.buttonLabel, {
          fontFamily: 'monospace', fontSize: compact ? '12px' : '14px', color: '#151018', backgroundColor: '#ffd08a', padding: { x: 14, y: 10 },
          align: 'center', fixedWidth: width - 70,
        }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(20_003).setInteractive({ useHandCursor: true })];
    if (buttonViews.length === 0) {
      buttons[0].on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event.stopPropagation();
        this.activateTitleOverlayAction();
      });
    }
    this.titleOverlay = [backdrop, card, title, subtitle, body, ...buttons];
    this.cameras.main.ignore(this.titleOverlay);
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
    if (this.titleOverlayAction === 'reset') {
      this.scene.restart();
      return;
    }
    if (this.titleOverlayAction === 'start-wave') {
      this.clearTitleOverlay();
      this.startWave();
      return;
    }
    this.clearTitleOverlay();
    this.message = 'Dig, place rats, then press SPACE or WAVE when ready.';
    this.updateHud();
  }

  private clearTitleOverlay() {
    this.titleOverlay.forEach(object => object.destroy());
    this.titleOverlay = [];
    this.titleOverlayVisible = false;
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
    const measured = document.documentElement.clientWidth || window.innerWidth || this.scale.width;
    return this.isCompact() ? Math.min(measured, 390) : measured;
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
    return { tileWidth: TILE_W, tileHeight: TILE_H, originX: this.scale.width / 2, originY: 88 };
  }

  private tweenEntityToTile(sprite: Phaser.GameObjects.Graphics, row: number, col: number, target: MovePresentationTarget) {
    const presentation = createMovePresentationSpec(target);
    const pos = this.tileToScreen(row, col);
    sprite.setDepth(tileDepth({ row, col }, presentation.depthOffset));
    this.tweens.add({ targets: sprite, x: pos.x, y: pos.y + presentation.yOffset, duration: presentation.durationMs, ease: 'Sine.easeOut' });
  }

  private tweenHeroLabelToTile(label: Phaser.GameObjects.Text, row: number, col: number) {
    const presentation = createMovePresentationSpec('hero-label');
    const pos = this.tileToScreen(row, col);
    label.setDepth(tileDepth({ row, col }, presentation.depthOffset));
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
  scene: [GameScene],
  scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH },
};

new Phaser.Game(config);
