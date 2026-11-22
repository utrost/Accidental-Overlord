import {PreparationUndo} from './simulation/preparationUndo';
import {survivalMapPreview} from './ui/survivalMapPreview';
import {CueMixer} from './phaser/cueMixer';
import {PlayerFlow} from './phaser/playerFlow';
import {PreferenceStore,resolveReducedMotion,type PresentationSettings} from './persistence/preferences';
import {createPreferenceView} from './ui/preferenceView';
import {createContinuationCard} from './ui/continuationView';
import {CellarWorkflows} from './phaser/cellarWorkflows';
import {MapActionBar} from './phaser/mapActionBar';
import {BLUEPRINT_LIMIT,blueprintCommand} from './simulation/constructionBlueprint';
import {blueprintFocusView} from './ui/constructionView';
import {createContextualInspection,synchronizeInspectionFocus} from './ui/contextualInspection';
import { PartyStrip } from './phaser/partyStrip';
import { partyDetails } from './ui/partyView';
import { withPausedExit } from './ui/inspectionExit';
import { createUpgradeImpact, upgradeImpactModal } from './ui/upgradeImpactView';
import { ruralNote, milestoneIllustration } from './ui/ruralPersonality';
import { survivalContracts, isSurvivalContract, type SurvivalContractId } from './content/survivalContracts';
import { payOrdinanceExemption } from './simulation/villagePressure';
import { createBattleReportView, battleReportFilters, type BattleReportFilter } from './ui/battleReportView';
import { createMaintenanceView } from './ui/maintenanceView';
import { rearmAllTraps } from './simulation/maintenance';
import { createTacticalView, isTacticalLens } from './ui/tacticalView';
import { createCombatTimeView } from './ui/combatTimeView';
import { createUnitRosterView, resolveRosterTarget, type RosterGroup } from './ui/unitRosterView';
import { createRoleGuideView } from './ui/roleGuideView';
import { advancePlaybackToTime } from './phaser/playbackClock';
import { applyDefenderManagement } from './simulation/defenderManagement';
import { createDefenderManagementView } from './ui/defenderManagementView';
import { createSurvivalRoleLesson } from './ui/survivalRoleLesson';
import { createSurvivalRaidPlan, previewEntry } from './simulation/survivalPlanner';
import { SurvivalStore } from './persistence/survivalStore';
import { createCheckpoint, restoreCheckpoint } from './simulation/survivalCheckpoint';
import { continueSurvival, retireSurvival } from './simulation/extendedSurvival';
import { expansionOffers, expandCellar } from './simulation/cellarExpansion';
import { respondToWorldEvent } from './simulation/worldEvents';
import { createExpansionView } from './ui/cellarExpansionView';
import { createSavedRunView } from './ui/savedRunView';
import { boxPoint, primaryEntry, gridContains, boardForState } from './simulation/board';
import Phaser from 'phaser';
import { gooseTerritory } from './simulation/territorialSupport';
import { fungusSupportTiles } from './simulation/fungusTender';
import {
  applyCameraPan,
  findPath,
  nextCameraZoomFromPinch,
  nextCameraZoomFromWheel,
  type GridPoint,
  type HeroKind,
} from './gameLogic';
import { creatureDefinitions } from './content/creatures';
import { trapDefinitions } from './content/traps';
import { screenToTile as isoScreenToTile, tileToScreen as isoTileToScreen, type IsoConfig } from './iso/coordinates';
import { createDogfoodScenarioState, resolveDogfoodScenarioId, type DogfoodScenarioId } from './simulation/dogfoodScenarios';
import { getMission, playableMissionDefinitions, resolveRunUnlockedActions, type MissionDefinition, type MissionUnlockedAction } from './simulation/missions';
import { createRuntimeClock, runtimeOptionsForMission, spawnRuntimeHero, startRuntimeWave } from './simulation/runtime';
import type { SimEvent } from './simulation/events';
import type { GameState } from './simulation/state';
import { resolveAudioCue, type AudioCue, type AudioSettings } from './phaser/audioPresenter';
import { getKeyboardAction, keyboardActionEvents } from './phaser/inputController';
import { zoomCameraAt } from './phaser/cameraViewport';
import { createSceneRunStateForMission, createSceneRunStateForSurvival } from './phaser/sceneState';
import { createSurvivalChoiceView, createSurvivalSetupView } from './ui/survivalView';
import { chooseSurvivalUpgrade, needsSurvivalChoice, prepareSurvivalChoice } from './simulation/survivalUpgrades';
import { normalizeSurvivalSeed } from './simulation/survivalRun';
import { createCommandLegendLines } from './ui/hudView';
import { createEscapeAftermathView } from './ui/heroIntentView';
import { createGuardZonePreviewView, createRatStationPreviewView } from './ui/guardZoneView';
import { createMechanicIntroView, shouldShowMechanicIntro } from './ui/mechanicIntroView';
import { createChallengeMilestoneOverlayView } from './ui/challengeMilestoneView';
import { createMobileCommandTrayView, createModeMessage, createModeMessageContext, createTouchControlView, inferMobileCommandCategory, isModeUnlocked, resolveTouchControlAction, toPlacementMode, type Mode } from './ui/modeView';
import { createPlacementAffordanceView } from './ui/placementAffordanceView';
import { createSelectedTileActionsView } from './ui/selectedTileActionsView';
import { applyPlayerPlacementCommand, createPlayerPlacementCommand, describePlayerPlacementResult, type PlayerPlacementMode } from './ui/playerPlacementCommand';
import { createViewportLayout } from './ui/viewportLayout';
import { mountModal, type ModalHandle, type ModalView } from './phaser/modalPresenter';
import { beginTouchMapGesture, cancelTouchMapGesture, endTouchMapGesture, moveTouchMapGesture } from './ui/touchMapGesture';
import { cancelRunConfirmations, createRunInteractionState, finishPointerGesture } from './ui/runInteraction';
import { shouldBlockMapPointer } from './ui/inputProtection';
import { createTileFocusView } from './ui/tileFocusView';
import { createTitleOverlayView, type TitleOverlayAction } from './ui/titleView';
import { toggleAudioSettings } from './ui/audioSettingsView';
import { createBannerMessageView } from './ui/bannerView';
import { createWaveConfirmationPrompt, shouldRequestWaveConfirmation } from './ui/waveConfirmationView';
import { createResetConfirmationPrompt, shouldRequestResetConfirmation } from './ui/resetConfirmationView';
import { createPostWaveDialogueLines } from './ui/postWaveDialogueView';
import { createRunEndingView } from './ui/runEndingView';
import { DungeonRenderer } from './phaser/dungeonRenderer';
import { createDungeonFraming, createStartFraming } from './phaser/dungeonFraming';
import { chooseCameraFocus } from './phaser/cameraFocus';
import { WorldTools } from './phaser/worldTools';
import { applySupplyPlan } from './simulation/supplyPlans';
import { EntityRenderer } from './phaser/entityRenderer';
import { CellarHud } from './phaser/cellarHud';
import { InterfaceChrome } from './phaser/interfaceChrome';
import { installInterfaceTheme, interfaceTheme } from './ui/interfaceTheme';
import { storybookAssets } from './phaser/storybookAssets';
import { resolvePublicAssetPath } from './phaser/assetPaths';
import { createTouchTrayLayout } from './ui/touchTrayLayout';
import { createObjectivesView } from './ui/objectivesView';
import { createEntityInspectionLines } from './ui/entityInspectionView';
import { createGraphicsBenchmarkState } from './simulation/graphicsBenchmark';
import './style.css';

const TILE_W = 58;
const TILE_H = 30;
const ACTIVE_MISSION_ID = 'root-cellar-allegedly';
const OVERVIEW_HINT = 'Overview: inspect a tile or open PLAN for route and maintenance details.';

class GameScene extends Phaser.Scene {
  private dungeon!: DungeonRenderer;
  private entities!: EntityRenderer;
  private state = createSceneRunStateForMission(ACTIVE_MISSION_ID)!;
  private interaction = createRunInteractionState();
  private hud!: CellarHud;
  private partyStrip?: PartyStrip;
  private mapActionBar?:MapActionBar;
  private workflows?:CellarWorkflows;
  private flow?:PlayerFlow;
  private preferenceReturnSelector=false;
  private preferenceStore=new PreferenceStore();
  private preferences=this.preferenceStore.read().settings;
  private interfaceChrome!: InterfaceChrome;
  private banner!: Phaser.GameObjects.Text;
  private dialogue!: Phaser.GameObjects.Text;
  private commandLegend!: Phaser.GameObjects.Text;
  private titleOverlay?: ModalHandle;
  private uiCamera!: Phaser.Cameras.Scene2D.Camera;
  private touchButtons: Phaser.GameObjects.Text[] = [];
  private worldTools?: WorldTools;
  private touchHelper?: Phaser.GameObjects.Text;
  private runtimeClock = createRuntimeClock();
  private survivalStore=new SurvivalStore();
  private pendingSeed?:string;
  private pendingContract?:SurvivalContractId;
  private deviceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  private reducedMotion = resolveReducedMotion(this.preferences,this.deviceMotion.matches);
  private readonly preparationUndo=new PreparationUndo();
  private readonly cueMixer=new CueMixer();
  private audioSettings: AudioSettings = { enabled: this.preferences.audio, volume: this.preferences.volume??1 };

  preload() {
    for (const asset of Object.values(storybookAssets)) {
      if (!this.textures.exists(asset.key)) this.load.image(asset.key, resolvePublicAssetPath(asset.path));
    }
  }

  create() {
    this.cameras.main.setBackgroundColor('#18231f');
    this.uiCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height).setScroll(0, 0).setZoom(1);
    this.dungeon = new DungeonRenderer(this, this.uiCamera, () => this.state, () => this.interaction, () => this.currentMission(), this.isoConfig());
    this.entities = new EntityRenderer(this, this.uiCamera, () => this.state, this.isoConfig());

    this.loadActiveMissionState();
    this.entities.setReducedMotion(this.reducedMotion);
    this.configureCamera();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.entities.clear();
      this.cueMixer.destroy();
      this.dungeon.destroy();
      this.clearTitleOverlay();
    });

    const compact = this.isCompact();
    this.hud = new CellarHud(this);
    document.documentElement.style.setProperty('--ui-scale',String(this.preferences.textScale));
    document.documentElement.style.setProperty('--map-row-height',`${Math.ceil(44*this.preferences.textScale)}px`);
    this.flow=new PlayerFlow(document.getElementById('game')!,{state:()=>this.state,interaction:()=>this.interaction,mission:()=>this.currentMission()!,unlocks:()=>this.currentUnlockedActions()??[],show:v=>this.showWorkflow(v),clear:()=>this.clearTitleOverlay(),mode:m=>this.setMode(m),focus:(row,col,mode)=>{this.setMode(mode);this.interaction.focusedTile=undefined;this.focusTile({row,col});const p=this.tileToScreen(row,col);this.cameras.main.centerOn(p.x,p.y);},find:id=>this.findRosterUnit('defenders',id),planning:()=>this.showLessonGoal(),wave:()=>this.requestStartWave(),time:()=>this.showCombatTime(),report:()=>this.showBattleReport(),redraw:()=>this.redrawTiles(),clearGuidance:()=>this.dungeon.guidanceGraphics.clear(),update:()=>this.updateHud(),action:id=>{this.synchronizeRunAt(performance.now(),true);this.pauseForInspection();this.handleInterfaceAction(id);}});
    const onDeviceMotion=()=>{if(this.preferences.motion==='device')this.applyPresentationPreferences(this.preferences);};
    this.deviceMotion.addEventListener('change',onDeviceMotion);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{this.flow?.destroy();this.flow=undefined;this.deviceMotion.removeEventListener('change',onDeviceMotion);});

    this.partyStrip=new PartyStrip(document.getElementById('game')!,()=>{
      this.synchronizeRunAt(performance.now(),true);
      if(!['game-over','run-won'].includes(this.state.phase))this.showPartyDetails();
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{this.partyStrip?.destroy();this.partyStrip=undefined;});
    this.workflows=new CellarWorkflows({history:this.preparationUndo,rebuild:()=>{this.flow?.reset();this.refreshDefenderPresentation();},state:()=>this.state,interaction:()=>this.interaction,unlockedActions:()=>this.currentUnlockedActions(),show:v=>this.showWorkflow(v),clearModal:()=>this.clearTitleOverlay(),setMode:m=>this.setMode(m),redraw:()=>this.redrawTiles(),save:()=>this.saveSurvivalCheckpoint(),updateHud:()=>this.updateHud(),planning:f=>this.showLessonGoal(f),tactical:()=>this.showTacticalMap(),report:f=>this.showBattleReport(f),focus:(r,c)=>this.focusCellarTile(r,c),results:()=>this.showTitleOverlay('reset')});
    this.mapActionBar=new MapActionBar(document.getElementById('game')!,id=>{this.synchronizeRunAt(performance.now(),true);if(!this.interaction.titleOverlayVisible){if(!this.flow?.handle(id))this.workflows?.handle(id);}});
    this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{this.mapActionBar?.destroy();this.mapActionBar=undefined;});
    this.interfaceChrome = new InterfaceChrome(this);
    this.banner = this.add.text(10, compact ? 88 : 120, '', {
      fontFamily: interfaceTheme.fonts.body, fontSize: compact ? '12px' : '14px', color: interfaceTheme.colors.ink,
      padding: { x: compact ? 10 : 14, y: compact ? 7 : 9 },
      wordWrap: { width: createViewportLayout(this.scale.width, this.scale.height,this.preferences.textScale).hudWidth - 20 },
    }).setScrollFactor(0).setDepth(10_000);
    this.dialogue = this.add.text(10, compact ? 140 : 180, '', {
      fontFamily: interfaceTheme.fonts.body, fontSize: compact ? '12px' : '14px', color: interfaceTheme.colors.ink,
      padding: { x: compact ? 10 : 14, y: compact ? 8 : 10 },
      wordWrap: { width: createViewportLayout(this.scale.width, this.scale.height,this.preferences.textScale).hudWidth - 20 },
      lineSpacing: compact ? 4 : 6,
    }).setScrollFactor(0).setDepth(10_000).setInteractive({ useHandCursor: true });
    this.commandLegend = this.add.text(10, this.scale.height - 54, '', {
      fontFamily: interfaceTheme.fonts.body, fontSize: '12px', color: interfaceTheme.colors.muted,
      padding: { x: 12, y: 8 },
      wordWrap: { width: this.uiWidth() - 20 },
      lineSpacing: 3,
    }).setScrollFactor(0).setDepth(10_000);
    this.interfaceChrome.track(this.banner, 'notice');
    this.interfaceChrome.track(this.dialogue, 'planning');
    this.interfaceChrome.track(this.commandLegend, 'legend');
    this.worldTools = new WorldTools(this, () => this.showLessonGoal(), () => this.showCameraControls(), event => this.consumeUiPointer(event), this.interfaceChrome);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { this.worldTools?.destroy(); this.worldTools = undefined; });
    this.dialogue.on('pointerdown', (_pointer: Phaser.Input.Pointer, _localX: number, _localY: number, event: Phaser.Types.Input.EventData) => {
      this.consumeUiPointer(event);
      if (!this.isCompact()||this.state.survival) { this.showLessonGoal(); return; }
      if (this.state.phase !== 'wave-complete') return;
      if (this.scale.height < 500) {
        const body = createPostWaveDialogueLines(this.toSimulationState(), { compact: true, mission: this.currentMission() }).slice(1);
        this.clearTitleOverlay();
        this.interaction.titleOverlayVisible = true;
        this.interaction.titleOverlayAction = 'prepare-wave';
        this.presentModal({ kind: 'planning', title: 'Maintenance planning', subtitle: 'Prepare before starting the next wave.', body, buttonLabel: 'RETURN TO THE CELLAR' });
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
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => pointer.wasTouch ? this.handleTouchDown(pointer) : this.handlePointer(pointer));
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (pointer.wasTouch && pointer.isDown) { this.handleTouchMove(pointer); return; }
      if (this.isPointerOverUi(pointer)) {
        if (pointer.isDown) this.interaction.pointerGestureConsumed = true;
        return;
      }
      if (this.handlePinch()) return;
      if (pointer.isDown) this.handlePointer(pointer);
      else this.updateTileFocus(pointer);
    });
    const onPointerUp = (pointer: Phaser.Input.Pointer) => {
      if (pointer.wasTouch) {
        if (pointer.event.type.includes('cancel')) cancelTouchMapGesture(this.interaction.touchGesture);
        const action = endTouchMapGesture(this.interaction.touchGesture, pointer.id, this.touchPointersDown());
        if (action === 'tap') this.handlePointer(pointer);
      }
      finishPointerGesture(this.interaction, this.input.manager.pointers.filter(candidate => candidate.isDown).length);
    };
    this.input.on('pointerup', onPointerUp);
    this.input.on('pointerupoutside', onPointerUp);
    this.input.on('wheel', (pointer: Phaser.Input.Pointer, _gameObjects: unknown, _dx: number, dy: number) => {
      if (this.isPointerOverUi(pointer)) return;
      this.zoomAt(pointer.x, pointer.y, nextCameraZoomFromWheel(this.cameras.main.zoom, dy,this.cameraMinimumZoom()));
    });
    for (const eventName of keyboardActionEvents) {
      this.input.keyboard?.on(eventName, (event: KeyboardEvent) => this.applyKeyboardAction(eventName, event.timeStamp,event.repeat));
    }
    this.relayoutViewport();
    const onResize = () => this.relayoutViewport(true);
    this.scale.on(Phaser.Scale.Events.RESIZE, onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off(Phaser.Scale.Events.RESIZE, onResize));

    const dogfoodScenarioId = resolveDogfoodScenarioId(window.location.search);
    if (dogfoodScenarioId) this.applyDogfoodScenario(dogfoodScenarioId);
    const graphicsBenchmark = new URLSearchParams(window.location.search).get('art-benchmark') === '1';
    if (graphicsBenchmark) {
      this.loadActiveMissionState('hold-20');
      Object.assign(this.state, createGraphicsBenchmarkState(), { nextCreatureId: 100 });
      this.state.message = 'Art benchmark · compact staged map. Real build, inspect, and wave controls.';
      for (const creature of this.state.creatures) this.entities.createCreaturePresentation(creature.id, creature.kind, creature.row, creature.col);
      this.configureCamera();
      this.updateTouchButtons();
    }

    this.redrawTiles();
    this.updateHud();
    if (!dogfoodScenarioId && !graphicsBenchmark) this.showTitleOverlay('start');
  }

  private loadActiveMissionState(missionId = ACTIVE_MISSION_ID, seed='turnips', contract:SurvivalContractId='standard') {
    this.preparationUndo.clear('New run: preparation history cleared.');this.cueMixer.clear();
    this.interaction = createRunInteractionState();
    this.clearWorkflowQuotes();this.flow?.reset();
    this.pendingSeed=undefined;this.pendingContract=undefined;this.pendingImport=undefined;
    this.input.resetPointers();
    const state = missionId==='rumor-economy'?createSceneRunStateForSurvival(seed,contract):createSceneRunStateForMission(missionId);
    if (!state) throw new Error(`Missing active mission: ${missionId}`);

    this.entities?.clear();
    this.state = state;
    this.runtimeClock = createRuntimeClock(1, performance.now());
    if(this.hud&&state.survival)this.saveSurvivalCheckpoint();
  }

  private applyDogfoodScenario(id: DogfoodScenarioId) {
    const state = createDogfoodScenarioState(id);
    Object.assign(this.state, state, { nextCreatureId: 100 });
    this.runtimeClock = createRuntimeClock(100, performance.now());
    this.state.message = id === 'route-screen'
      ? 'Dogfood route-screen: inspect the Lair support lesson before starting wave 4.'
      : 'Dogfood final hold: inspect Trap/Scout counterplay before starting wave 5.';
    for (const rat of this.state.creatures) this.entities.createCreaturePresentation(rat.id, rat.kind, rat.row, rat.col);
  }

  update(timeMs: number) {
    this.synchronizeRunAt(timeMs);
    this.updateCameraFollow();
    this.dungeon.refreshAnnotations();
  }

  private synchronizeRunAt(timeMs: number, beforeInput = false) {
    const state = this.toSimulationState();
    const events = advancePlaybackToTime(state, this.runtimeClock, timeMs, this.interaction.playback, runtimeOptionsForMission(this.currentMission()), beforeInput);
    if(events.some(e=>e.type==='wave-complete'||e.type==='game-over'||e.type==='run-won')){this.interaction.playback.paused=false;this.interaction.blueprint=undefined;this.clearWorkflowQuotes();}
    this.tweens.timeScale=this.interaction.playback.paused?0:this.state.phase==='wave-active'?this.interaction.playback.battleSpeed:1;

    this.flow?.events(events);
    this.applySimulationEvents(events);
    this.refreshInspectionFocus();
    if(events.some(e=>e.type==='hero-slowed'||e.type==='creature-healed'||e.type==='creature-lost'||e.type==='creature-attracted'))this.redrawTiles();
    if(events.some(e=>e.type==='wave-complete'||e.type==='game-over'||e.type==='run-won'))this.saveSurvivalCheckpoint();
    this.entities.sync(this.interaction.focusedTile,this.interaction.playback.paused,this.state.phase==='wave-active'?this.interaction.playback.battleSpeed:1);
    this.dungeon.syncBeds();
    if (this.interaction.mode === 'inspect' && this.interaction.focusedTile && !this.interaction.titleOverlayVisible) {
      const tile = this.interaction.focusedTile;
      this.state.message = `${this.interaction.historicalFocusNote??''} ${this.contextualTileMessage(this.state, tile, createTileFocusView(this.state, tile).message)}`.trim();
    }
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

  private isPointerOverUi(pointer: { x: number; y: number }): boolean {
    if (this.interaction.titleOverlayVisible) return true;
    const controls = [this.hud, this.banner, this.dialogue, this.commandLegend, this.touchHelper, this.worldTools?.plan, this.worldTools?.view, ...this.touchButtons];
    const regions = controls.filter((control): control is Phaser.GameObjects.Text | CellarHud => Boolean(control?.visible && control.text))
      .map(control => control.getBounds());
    for(const element of [this.flow?.workspace.element,this.mapActionBar?.element])if(element&&!element.hidden){const r=element.getBoundingClientRect(),root=document.getElementById('game')!.getBoundingClientRect();regions.push(new Phaser.Geom.Rectangle(r.x-root.x,r.y-root.y,r.width,r.height));}
    return shouldBlockMapPointer(pointer, regions, this.interaction.pointerGestureConsumed);
  }

  private touchPointersDown() {
    return this.input.manager.pointers.filter(pointer => pointer.wasTouch && pointer.isDown).length;
  }

  private handleTouchDown(pointer: Phaser.Input.Pointer) {
    if (this.isPointerOverUi(pointer)) {
      this.interaction.pointerGestureConsumed = true;
      cancelTouchMapGesture(this.interaction.touchGesture);
      return;
    }
    const count = this.touchPointersDown();
    beginTouchMapGesture(this.interaction.touchGesture, pointer.id, pointer, count);
    if (count > 1) { this.interaction.panPointer = undefined; this.handlePinch(); return; }
    if (this.interaction.mode === 'pan') this.panCamera(pointer);
    else this.updateTileFocus(pointer);
  }

  private handleTouchMove(pointer: Phaser.Input.Pointer) {
    if (this.isPointerOverUi(pointer)) {
      this.interaction.pointerGestureConsumed = true;
      cancelTouchMapGesture(this.interaction.touchGesture);
      return;
    }
    const action = moveTouchMapGesture(this.interaction.touchGesture, pointer.id, pointer, this.touchPointersDown());
    if (action.type === 'pinch') { this.handlePinch(); return; }
    if (action.type !== 'drag') return;
    if (action.start && this.interaction.mode !== 'pan') this.handlePointer(pointer, action.start);
    this.handlePointer(pointer);
  }

  private handlePointer(pointer: Phaser.Input.Pointer, point: { x: number; y: number } = pointer) {
    this.synchronizeRunAt(this.inputTime(pointer.event.timeStamp), true);
    if (this.isPointerOverUi(point)) {
      this.interaction.pointerGestureConsumed = true;
      return;
    }
    if (this.interaction.mode === 'pan') {
      this.panCamera(pointer);
      return;
    }

    if (!new Phaser.Geom.Rectangle(this.cameras.main.x, this.cameras.main.y, this.cameras.main.width, this.cameras.main.height).contains(point.x, point.y)) return;
    if (this.interaction.mode === 'inspect') this.interaction.cameraMode = 'manual';
    const world = this.cameras.main.getWorldPoint(point.x, point.y);
    const tile = (this.interaction.mode === 'inspect' ? this.entities.pickEntityTile(world, pointer.wasTouch ? this.cameras.main.zoom : undefined) : undefined) ?? this.screenToTile(world.x, world.y);
    if (!this.inBounds(tile.row, tile.col)) return;
    if (this.interaction.mode === 'inspect') cancelRunConfirmations(this.interaction);
    this.flow?.clearRepair();this.interaction.guidanceTiles=undefined;
    this.focusTile(tile);
    if (this.interaction.mode === 'dig') {
      const key = `${tile.row},${tile.col}`;
      if (key === this.interaction.lastDugKey) return;
      this.interaction.lastDugKey = key;
    }
    const placementMode = toPlacementMode(this.interaction.mode);
    if (placementMode) this.executePlayerPlacementCommand(placementMode, tile,pointer.event.type.includes('move'));
  }

  private applyKeyboardAction(eventName: string, timeMs = performance.now(), repeat = false) {
    this.synchronizeRunAt(this.inputTime(timeMs), true);
    const action = getKeyboardAction(eventName,repeat);
    if (this.interaction.titleOverlayVisible) {
      // HTML modals own their activation. A native select can temporarily leave
      // focus on BODY; a scene shortcut must not activate the card underneath.
      return;
    }
    if (action.type === 'set-mode') this.setMode(action.mode);
    else if (action.type === 'spawn-hero') this.spawnHero();
    else if (action.type === 'show-objectives') this.showLessonGoal();
    else if (action.type === 'show-camera') this.showCameraControls();
    else if (action.type === 'toggle-pause') this.toggleCombatPause();
    else if (action.type === 'show-time') this.showCombatTime();
    else if (action.type === 'show-units') this.showUnitRoster();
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
    const tile = (this.interaction.mode === 'inspect' ? this.entities.pickEntityTile(world, pointer.wasTouch ? this.cameras.main.zoom : undefined) : undefined) ?? this.screenToTile(world.x, world.y);
    if (!this.inBounds(tile.row, tile.col)) {
      this.interaction.focusedTile = undefined;
      this.dungeon.focusGraphics.clear();
      return;
    }
    this.focusTile(tile);
  }

  private focusTile(tile: GridPoint) {
    if (this.interaction.focusedTile?.row === tile.row && this.interaction.focusedTile.col === tile.col) return;
    this.interaction.focusedTile = tile;
    this.interaction.historicalFocusNote=undefined;
    this.interaction.inspectionSelection=this.interaction.mode==='inspect'?createContextualInspection(this.state,tile)?.selection:undefined;
    if(this.interaction.mode==='inspect')this.flow?.inspected(this.interaction.inspectionSelection?.id);
    const state = this.toSimulationState();
    if(this.interaction.blueprint){const view=blueprintFocusView(state,this.interaction.blueprint,tile,this.currentUnlockedActions());this.state.message=view.message;this.drawTileFocus(tile,view.highlightColor);this.updateHud();return;}
    if (state.phase === 'run-won' || state.phase === 'game-over') {
      this.drawTileFocus(tile, 0xffd86b);
      this.updateHud();
      return;
    }
    if (this.interaction.mode === 'guard') {
      const focus = createGuardZonePreviewView(state, tile);
      this.state.message = this.contextualTileMessage(state, tile, focus.message);
      this.drawTileFocus(tile, focus.highlightColor);
      this.drawGuardZoneCoveragePreview(focus.coveredTiles);
      this.updateHud();
      return;
    }
    if (this.interaction.mode === 'goose') {
      const focus=createPlacementAffordanceView(state,{type:'place-creature',creature:'goose',...tile});
      this.state.message=focus.message;this.drawGuardZoneCoveragePreview(gooseTerritory(state,tile));this.updateHud();return;
    }
    if (this.interaction.mode === 'fungus') {
      const focus=createPlacementAffordanceView(state,{type:'place-creature',creature:'fungus',...tile});
      this.state.message=this.contextualTileMessage(state,tile,focus.message);this.drawTileFocus(tile,focus.highlightColor);
      this.drawGuardZoneCoveragePreview(fungusSupportTiles(state,tile));this.updateHud();return;
    }
    if (this.interaction.mode === 'rat') {
      const focus = createRatStationPreviewView(state, tile);
      this.state.message = this.contextualTileMessage(state, tile, focus.message);
      this.drawTileFocus(tile, focus.highlightColor);
      this.updateHud();
      return;
    }
    if (this.interaction.mode === 'dig') {
      const focus = createPlacementAffordanceView(state, { type: 'dig', row: tile.row, col: tile.col });
      this.state.message = this.contextualTileMessage(state, tile, focus.message);
      this.drawTileFocus(tile, focus.highlightColor);
      this.updateHud();
      return;
    }
    if (this.interaction.mode === 'seal') {
      const focus = createPlacementAffordanceView(state, { type: 'seal', row: tile.row, col: tile.col });
      this.state.message = this.contextualTileMessage(state, tile, focus.message);
      this.drawTileFocus(tile, focus.highlightColor);
      this.updateHud();
      return;
    }
    if (this.interaction.mode === 'trap') {
      const focus = createPlacementAffordanceView(state, createPlayerPlacementCommand(state, 'trap', tile));
      this.state.message = this.contextualTileMessage(state, tile, focus.message);
      this.drawTileFocus(tile, focus.highlightColor);
      this.updateHud();
      return;
    }
    if (this.interaction.mode === 'treasury' || this.interaction.mode === 'lair') {
      const focus = createPlacementAffordanceView(state, { type: 'place-room', row: tile.row, col: tile.col, room: this.interaction.mode });
      this.state.message = this.contextualTileMessage(state, tile, focus.message);
      this.drawTileFocus(tile, focus.highlightColor);
      this.updateHud();
      return;
    }
    const focus = createTileFocusView(state, tile);
    this.state.message = this.contextualTileMessage(state, tile, focus.message);
    this.drawTileFocus(tile, focus.highlightColor);
    if (state.creatures.some(c=>c.kind==='goose'&&c.row===tile.row&&c.col===tile.col)) this.drawGuardZoneCoveragePreview(gooseTerritory(state,tile));
    if (state.creatures.some(c=>c.kind==='fungus'&&c.row===tile.row&&c.col===tile.col)) this.drawGuardZoneCoveragePreview(fungusSupportTiles(state,tile));
    this.updateHud();
  }

  private contextualTileMessage(state: GameState, tile: GridPoint, message: string): string {
    const actions = createSelectedTileActionsView(state, tile, { compact: this.isCompact(), unlockedActions: this.currentUnlockedActions() });
    return [...createEntityInspectionLines(state, tile), message, actions.summary].join("\n");
  }

  private currentUnlockedActions(): MissionUnlockedAction[] | undefined {
    const mission = this.currentMission();
    if (!mission) return undefined;
    return resolveRunUnlockedActions(mission, { stats: this.state.stats });
  }

  private currentMission(): MissionDefinition | null {
    return getMission(this.state.missionId);
  }

  private panCamera(pointer: Phaser.Input.Pointer) {
    this.interaction.cameraMode = 'manual';
    cancelRunConfirmations(this.interaction);
    if (!this.interaction.panPointer) {
      this.interaction.panPointer = { x: pointer.x, y: pointer.y };
      this.state.message = 'Pan mode: drag the map. Mouse wheel or pinch to zoom.';
      return;
    }

    const next = applyCameraPan(
      { scrollX: this.cameras.main.scrollX, scrollY: this.cameras.main.scrollY },
      { dx: pointer.x - this.interaction.panPointer.x, dy: pointer.y - this.interaction.panPointer.y },
      this.cameras.main.zoom,
      this.cameraMinimumZoom(),
    );
    this.cameras.main.setScroll(next.scrollX, next.scrollY);
    this.interaction.panPointer = { x: pointer.x, y: pointer.y };
  }

  private requestStartWave() {
    if(this.interaction.blueprint){this.workflows?.showConstruction('Commit or cancel this sketch before WAVE.');return;}
    if(this.state.phase==='wave-active'){this.toggleCombatPause();return;}
    if(this.state.phase==='game-over'||this.state.phase==='run-won'){this.showTitleOverlay('reset');return;}
    if (needsSurvivalChoice(this.state)) {this.showSurvivalChoice();return;}
    if(this.state.survival&&!this.state.survival.taughtRoles.includes('priest')&&createSurvivalRaidPlan(this.state).heroKinds.includes('priest')){this.showSurvivalRoleLesson('priest');return;}
    this.interaction.resetConfirmationPending = false;
    if (!shouldRequestWaveConfirmation(this.state.phase)) {
      this.startWave();
      return;
    }
    if (!this.interaction.waveStartConfirmationPending) {
      this.interaction.waveStartConfirmationPending = true;
      this.state.message = createWaveConfirmationPrompt({ compact: this.isCompact(), state: this.state });
      this.updateHud();
      return;
    }
    this.interaction.waveStartConfirmationPending = false;
    const nextWave = this.state.wave + 1;
    if (shouldShowMechanicIntro(nextWave, this.interaction.shownMechanicIntroWaves, this.currentMission())) {
      this.showMechanicIntroOverlay(nextWave);
      return;
    }
    this.startWave();
  }

  private restartCurrentRun() {
    if (!this.state.survival) {this.scene.restart();return;}
    const {seed,contract}=this.state.survival;this.clearTitleOverlay();this.loadActiveMissionState('rumor-economy',seed,contract);this.configureCamera();this.redrawTiles();this.updateTouchButtons();this.updateHud();
  }

  private requestResetScene() {
    this.interaction.waveStartConfirmationPending = false;
    if (!shouldRequestResetConfirmation(this.state.phase)) {
      this.restartCurrentRun();
      return;
    }
    if (!this.interaction.resetConfirmationPending) {
      this.interaction.resetConfirmationPending = true;
      this.state.message = createResetConfirmationPrompt({ compact: this.isCompact() });
      this.updateHud();
      return;
    }
    this.interaction.resetConfirmationPending = false;
    this.restartCurrentRun();
  }

  private startWave() {
    this.preparationUndo.clear('Raid started: earlier construction is committed.');
    this.interaction.blueprint=undefined;this.clearWorkflowQuotes();
    if (this.state.phase === 'game-over' || this.state.phase === 'run-won') return;
    if (this.state.phase === 'wave-active') {
      this.state.message = 'A wave is already in the cellar. Let the system resolve first.';
      return;
    }

    const path = findPath(this.state.tiles, primaryEntry(this.state).row, primaryEntry(this.state).col, boxPoint(this.state).row, boxPoint(this.state).col);
    if (path.length === 0) {
      this.state.resources.rumor += 1;
      this.state.message = 'No known route to the turnip box. Heroes argue outside; rumor still rises by 1.';
      return;
    }

    const state = this.toSimulationState();
    this.saveSurvivalCheckpoint();
    const plan = startRuntimeWave(state, this.runtimeClock, this.currentMission());
    if (!plan) return;
    this.interaction.playback.paused=false;
    this.updateTouchButtons();
    this.redrawTiles();
    this.playAudioCue(resolveAudioCue({ type: 'action', action: 'wave-start' }, this.audioSettings));
    const thiefCount = plan.heroKinds.filter(kind => kind === 'thief').length;
    const scoutCount = plan.heroKinds.filter(kind => kind === 'scout').length;
    const inspectorCount = plan.heroKinds.filter(kind => kind === 'inspector').length;
    const specialistSummary = [
      thiefCount > 0 ? `${thiefCount} ${thiefCount === 1 ? 'thief' : 'thieves'}` : '',
      scoutCount > 0 ? `${scoutCount} ${scoutCount === 1 ? 'scout' : 'scouts'}` : '',
      inspectorCount > 0 ? `${inspectorCount} ${inspectorCount === 1 ? 'inspector' : 'inspectors'}` : '',
    ].filter(Boolean).join(' and ');
    this.state.message = specialistSummary
      ? `Wave ${this.state.wave}: ${plan.heroesToSpawn} heroes, including ${specialistSummary}. The village has sent specialists.`
      : `Wave ${this.state.wave}: ${plan.heroesToSpawn} heroes heard the cellar contains the First Turnip.`;
  }

  private spawnHero(fromWave = false, kind: HeroKind = 'fighter') {
    if(this.state.survival&&!fromWave){this.state.message='Seeded parties are planned. Use WAVE to start the previewed raid.';return;}
    if (this.state.phase === 'game-over' || this.state.phase === 'run-won') return;
    const state = this.toSimulationState();
    const hero = spawnRuntimeHero(state, this.runtimeClock, kind, fromWave);
    this.entities.createHeroPresentation(hero);
  }

  private executePlayerPlacementCommand(mode: PlayerPlacementMode, tile: GridPoint,drag=false) {
    cancelRunConfirmations(this.interaction);
    if (this.state.phase === 'game-over' || this.state.phase === 'run-won') return;
    if(this.interaction.blueprint){
      const sketch=this.interaction.blueprint;
      if(mode!==sketch.mode){this.state.message='Blueprint active: use its brush or CANCEL before ordinary construction.';return;}
      const command=blueprintCommand(sketch.mode,tile);
      const index=sketch.commands.findIndex(c=>JSON.stringify(c)===JSON.stringify(command));
      if(index>=0){if(drag)return;sketch.commands.splice(index,1);}else if(sketch.commands.length<BLUEPRINT_LIMIT)sketch.commands.push(command);
      this.workflows?.clearQuotes();this.state.message='Blueprint only. Tap a command again to remove it; REVIEW before paying.';this.redrawTiles();this.updateHud();return;
    }
    const state = this.toSimulationState();
    const before=structuredClone(this.state);
    const command = createPlayerPlacementCommand(state, mode, tile);
    const options = command.type === 'place-creature'
      ? { entityId: `rat-${this.state.nextCreatureId}` }
      : undefined;
    const result = applyPlayerPlacementCommand(state, command, this.currentUnlockedActions(), options);
    this.state.message = describePlayerPlacementResult(state, command, result);

    this.flow?.command(command,result.ok,result.ok?result.placedCreature?.id:undefined);
    if (!result.ok){this.updateHud();return;}
    if(command.type==='place-door')this.playAudioCue(resolveAudioCue({type:'action',action:'door'},this.audioSettings));
    if (command.type === 'dig') this.playAudioCue(resolveAudioCue({ type: 'action', action: 'dig' }, this.audioSettings));
    if (result.placedCreature) {
      this.entities.createCreaturePresentation(result.placedCreature.id, result.placedCreature.kind, tile.row, tile.col);
      this.state.nextCreatureId += 1;
      this.saveSurvivalCheckpoint();
      if(result.placedCreature.kind==='goose'&&!this.state.survival?.taughtRoles.includes('goose'))this.showSurvivalRoleLesson('goose');
      this.preparationUndo.record(before,this.state,command.type);
      return;
    }
    this.preparationUndo.record(before,this.state,command.type);
    this.redrawTiles();
    this.saveSurvivalCheckpoint();
  }

  private toSimulationState(): GameState {
    return this.state;
  }

  private applySimulationEvents(events: SimEvent[]) {
    for (const event of events) {
      this.playAudioCue(resolveAudioCue({ type: 'event', event }, this.audioSettings));
      if (event.type === 'hero-damaged' || event.type === 'creature-damaged') {
        this.entities.damage(event);
      } else if(event.type==='shield-blocked'){this.entities.showAlert(event.at.row,event.at.col,`SHIELD −${event.amount}`);
      } else if (event.type === 'hero-slowed') {
        this.entities.act(event.creatureId,'honk');this.entities.showAlert(event.at.row,event.at.col,'SLOWED');
      } else if (event.type === 'hero-healed') {
        this.entities.act(event.healerId,'mend');this.entities.showAlert(event.at.row,event.at.col,`+${event.amount} MEND`);
      } else if (event.type === 'creature-healed') {
        this.entities.act(event.healerId,'mend');
        this.entities.showAlert(event.at.row,event.at.col,`+${event.amount} HP`);
        this.state.message=`Fungus Tender healed ${event.amount} HP; ${event.remaining} healing HP left this raid.`;
      } else if (event.type === 'hero-spawned') {
        const hero = this.state.heroes.find(candidate => candidate.id === event.heroId);
        if (hero) this.entities.createHeroPresentation(hero);
      } else if (event.type === 'creature-moved') {
        const sprite = this.entities.ratSprites.get(event.creatureId);
        if (sprite) {
          this.entities.tweenEntityToTile(sprite, event.to.row, event.to.col, 'creature');
        }
      } else if (event.type === 'hero-moved') {
        const sprite = this.entities.heroSprites.get(event.heroId);
        if (sprite) this.entities.tweenEntityToTile(sprite, event.to.row, event.to.col, 'hero');
        const label = this.entities.heroLabels.get(event.heroId);
        if (label) this.entities.tweenHeroLabelToTile(label, event.to.row, event.to.col);
        this.drawPathPreview();
      } else if (event.type === 'hero-defeated') {
        this.entities.destroyHeroPresentation(event.heroId);
        this.state.message = event.cause === trapDefinitions['spike-trap'].label
          ? `Hero defeated by ${event.cause}. No loot recovered from the trap.`
          : `Hero defeated by ${event.cause}. +3 loot, +2 rumor.`;
      } else if (event.type === 'hero-fleeing') {
        this.entities.act(event.heroId,'flee');
        this.entities.showAlert(event.at.row, event.at.col, 'FLEE');
        this.state.message = 'A badly hurt fighter is fleeing. Stop them before panic becomes rumor.';
      } else if (event.type === 'trap-triggered') {
        this.entities.showAlert(event.at.row,event.at.col,event.module==='spring'?'SPRING':event.module==='alarm'?'ALARM':'TRAP');
        if (!this.reducedMotion) this.cameras.main.shake(50, 0.002);
        this.redrawTiles();
      } else if (event.type === 'door-opened') {
        this.entities.showAlert(event.at.row, event.at.col, 'OPEN');
        this.state.message = event.heroKind === 'thief'
          ? 'Thief picked open a Door. It stays open until the wave ends.'
          : 'Veteran fighter bashed open a Door. It stays open until the wave ends.';
        this.redrawTiles();
        this.drawPathPreview();
      } else if (event.type === 'trap-disarmed') {
        this.entities.act(event.heroId,'disarm');
        this.entities.showAlert(event.at.row, event.at.col, 'DISARM');
        this.state.message = 'Scout disarmed a Spike Trap and is running back to spread the story.';
        this.redrawTiles();
        this.drawPathPreview();
      } else if (event.type === 'evidence-inspected') {
        this.entities.act(event.heroId,'file');
        this.entities.showAlert(event.at.row, event.at.col, 'FILED');
        this.state.message = `Inspector filed a citation. Rumor +${event.rumorDelta} now; stop the escape before it becomes official.`;
        this.drawPathPreview();
      } else if (event.type === 'loot-stolen') {
        this.entities.act(event.heroId,'steal');
        if (event.amount > 0) this.entities.showAlert(event.from.row, event.from.col, 'STEAL');
        else this.entities.showAlert(event.from.row, event.from.col, '0');
        this.state.message = event.amount > 0
          ? `Thief stole ${event.amount} Loot — intercept them before they escape.`
          : 'Thief found no Loot, but still runs back to spread the story.';
        this.drawPathPreview();
      } else if (event.type === 'hero-escaped') {
        this.entities.showAlert((event.at??primaryEntry(this.state)).row, (event.at??primaryEntry(this.state)).col, 'ESCAPE');
        this.entities.destroyHeroPresentation(event.heroId, 'escape');
        this.state.message = createEscapeAftermathView(event).message;
      } else if (event.type === 'creature-lost') {
        this.entities.destroyCreature(event.creatureId);
        this.state.message = 'A defender died heroically, which is probably not a sentence the farmer expected.';
      } else if (event.type === 'creature-attracted') {
        this.entities.createCreaturePresentation(event.creatureId, event.creature, event.at.row, event.at.col);
        this.entities.showAlert(event.at.row, event.at.col, `+${creatureDefinitions[event.creature].label.split(' ')[0].toUpperCase()}`);
        this.state.message = event.creature === 'goblin'
          ? 'The dungeon looks organized enough to hire trouble. A goblin moved in for free.'
          : 'The dungeon smells promising. A rat moved in for free.';
      } else if (event.type === 'creature-ability-triggered') {
        this.entities.showAlert(event.at.row, event.at.col, event.label);
        this.state.message = event.ability === 'guard-ambush'
          ? `AMBUSH: guarded goblin hit for +${event.damageBonus} damage inside its zone.`
          : `SWARM: rats surrounded a hero for +${event.damageBonus} bite damage.`;
      } else if (event.type === 'delivery-damaged') {
        this.state.message=`Delivery crate hit: ${event.hp}/8 HP. Both crates must survive.`;this.redrawTiles();
      } else if (event.type === 'heart-damaged') {
        if (!this.reducedMotion) this.cameras.main.shake(80, 0.004);
      } else if (event.type === 'wave-complete') {
        this.updateTouchButtons();
        this.redrawTiles();
      } else if (event.type === 'run-won') {
        this.state.message = createRunEndingView(this.state, this.currentMission()).summary;
        this.showTitleOverlay('reset');
      } else if (event.type === 'game-over') {
        this.state.message = createRunEndingView(this.state, this.currentMission()).summary;
        this.showTitleOverlay('reset');
      } else if (event.type === 'message') {
        this.state.message = event.text;
      }
    }
  }

  private redrawTiles() { this.dungeon?.redrawTiles(); }
  private drawPathPreview() { this.dungeon.drawPathPreview(); }
  private drawTileFocus(tile: GridPoint, color: number) { this.dungeon.drawTileFocus(tile, color); }
  private drawGuardZoneCoveragePreview(tiles: GridPoint[]) { this.dungeon.drawGuardZoneCoveragePreview(tiles); }

  private configureCamera() {
    const layout = createViewportLayout(this.scale.width, this.scale.height,this.preferences.textScale);
    const camera = this.cameras.main;
    camera.setViewport(layout.map.x, layout.map.y, layout.map.width, layout.map.height);
    const framing = this.interaction.cameraMode === 'overview'
      ? createDungeonFraming(this.state.tiles, layout.map, layout.defaultZoom,.15,{top:this.scale.width<356?76:56})
      : createStartFraming(this.state, layout.defaultZoom,layout.map);
    camera.setZoom(framing.zoom);
    camera.centerOn(framing.center.x, framing.center.y);
  }

  private fitCamera(hideHint = true) {
    this.interaction.cameraMode = 'overview';
    this.interaction.focusedTile=undefined;
    if(hideHint)this.state.message=OVERVIEW_HINT;
    this.configureCamera();
    this.dungeon.focusGraphics.clear();
    this.updateHud();
  }

  private updateCameraFollow() {
    if (this.interaction.cameraMode !== 'follow' || this.interaction.playback.paused || this.state.phase !== 'wave-active' || !this.state.heroes.length || this.interaction.titleOverlayVisible || this.input.manager.pointers.some(pointer=>pointer.isDown)) return;
    const target = chooseCameraFocus(this.state, this.interaction.cameraFocusId);
    if (!target) return;
    this.interaction.cameraFocusId = target.id;
    const sprite = this.entities.heroSprites.get(target.id) ?? this.entities.ratSprites.get(target.id);
    const pos = sprite ?? this.tileToScreen(target.row,target.col);
    const camera = this.cameras.main;
    const center = camera.getWorldPoint(camera.x+camera.width/2,camera.y+camera.height/2);
    // Time-based easing is presentation only; never alter or await simulation work.
    const amount = 1-Math.exp(-Math.min(this.game.loop.delta,100)/180);
    camera.centerOn(center.x+(pos.x-center.x)*amount,center.y+(pos.y-25-center.y)*amount);
  }

  private showCameraControls() {
    this.pauseForInspection();
    cancelRunConfirmations(this.interaction);
    this.clearTitleOverlay(); this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='dismiss';
    this.presentModal({ kind:'view',closeLabel:'Return to the cellar',title:'View the cellar',subtitle:'Choose an overview, a landmark, or the current fight.',
      body:['Start view stays close to the first encounter. Fit shows the whole playable cellar; the Entrance and Box buttons find landmarks even when they are off screen.',
        this.reducedMotion ? 'Reduced motion is on: movement snaps to tiles, pose animation and camera shake are off, and Focus fight recenters once.' : 'Full motion is on. Follow fight is optional; pan, zoom, inspection taps or construction tools stop following.',
        'Motion choices apply immediately and are remembered separately from your run. Reading / motion / audio offers text size and Follow device defaults.'],
      buttonLabel:'RETURN TO THE CELLAR',actions:[{id:'preferences:open',label:'READING / MOTION / AUDIO'},{id:'motion:toggle',label:this.reducedMotion?'ALLOW FULL MOTION':'REDUCE MOTION'},{id:'camera:fit',label:'FIT PLAYABLE MAP'},{id:'camera:follow',label:this.reducedMotion?'FOCUS FIGHT':'FOLLOW FIGHT'},{id:'camera:entry',label:'FIND ENTRANCE'},{id:'camera:box',label:'FIND TURNIP BOX'},...(this.state.delivery?[{id:'camera:delivery',label:'FIND DELIVERY CRATE'}]:[]),{id:'show-routes',label:'TACTICAL MAP · ROUTES / CLEAN VIEW'},{id:'time:open',label:'COMBAT TIME · PAUSE / SPEED'},...(this.interaction.upgradePreviewId?[{id:`preview-upgrade:${this.interaction.upgradePreviewId}`,label:'REVIEW CANDIDATE / FIXED CHOICES'},{id:'upgrade-preview:clear',label:'CLEAR PREVIEW MARKS'}]:[])] });
  }

  private relayoutViewport(preserveCamera = false) {
    if(preserveCamera&&this.interaction.blueprint){this.interaction.blueprint=undefined;this.workflows?.clearQuotes();this.clearTitleOverlay();this.state.message='Resize cancelled the blueprint without spending.';}
    const camera = this.cameras.main;
    const center = camera.getWorldPoint(camera.x + camera.width / 2, camera.y + camera.height / 2);
    const layout = createViewportLayout(this.scale.width, this.scale.height,this.preferences.textScale);
    camera.setViewport(layout.map.x, layout.map.y, layout.map.width, layout.map.height);
    if (preserveCamera) camera.centerOn(center.x, center.y);
    if (this.interaction.cameraMode === 'overview') this.configureCamera();
    this.uiCamera.setViewport(0, 0, layout.width, layout.height);
    const fontSize = Math.round((layout.compact ? 12 : 14)*this.preferences.textScale);
    for (const text of [this.banner, this.dialogue]) {
      text.setFontSize(fontSize).setWordWrapWidth(layout.hudWidth - (layout.compact ? 20 : 28));
    }
    this.commandLegend.setFontSize(Math.round(12*this.preferences.textScale)).setWordWrapWidth(layout.width - 40);
    this.banner.setMaxLines(layout.compact ? layout.width < 356 ? 2 : 3 : 0);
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
    if(this.interaction.blueprint){this.interaction.blueprint=undefined;this.workflows?.clearQuotes();this.redrawTiles();this.state.message='Pinch cancelled the blueprint without spending.';}
    this.interaction.cameraMode = 'manual';
    cancelRunConfirmations(this.interaction);

    const distance = Phaser.Math.Distance.Between(p1.x, p1.y, p2.x, p2.y);
    const center = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };

    if (this.interaction.previousPinchDistance > 0) {
      this.zoomAt(center.x, center.y, nextCameraZoomFromPinch(this.cameras.main.zoom, this.interaction.previousPinchDistance, distance,this.cameraMinimumZoom()));
    }

    if (this.interaction.previousPinchCenter) {
      const next = applyCameraPan(
        { scrollX: this.cameras.main.scrollX, scrollY: this.cameras.main.scrollY },
        { dx: center.x - this.interaction.previousPinchCenter.x, dy: center.y - this.interaction.previousPinchCenter.y },
        this.cameras.main.zoom,
        this.cameraMinimumZoom(),
      );
      this.cameras.main.setScroll(next.scrollX, next.scrollY);
    }

    this.interaction.previousPinchDistance = distance;
    this.interaction.previousPinchCenter = center;
    this.state.message = 'Pinch zoom / two-finger pan active.';
    return true;
  }

  private cameraMinimumZoom() {
    if(this.state.tiles.length>20||this.state.tiles[0].length>20)return .15;
    const layout=createViewportLayout(this.scale.width,this.scale.height);
    return Math.min(.55,createDungeonFraming(this.state.tiles,layout.map,layout.defaultZoom,.15,{top:this.scale.width<356?76:56}).zoom);
  }

  private isCompactSurvey() {
    return this.isCompact()&&(this.interaction.mode==='inspect'||this.interaction.mode==='pan'||this.interaction.cameraMode==='overview');
  }

  private showMapNotice() {
    return this.state.message!==OVERVIEW_HINT||Boolean(this.interaction.focusedTile)||this.interaction.waveStartConfirmationPending||this.interaction.resetConfirmationPending;
  }

  private zoomAt(screenX: number, screenY: number, zoom: number) {
    if(this.interaction.blueprint&&this.touchPointersDown()>1){this.interaction.blueprint=undefined;this.workflows?.clearQuotes();this.redrawTiles();this.state.message='Pinch cancelled the blueprint without spending.';}
    this.interaction.cameraMode = 'manual';
    const camera = this.cameras.main;
    const next = zoomCameraAt(camera, { x: screenX, y: screenY }, zoom,this.cameraMinimumZoom());
    camera.setZoom(next.zoom).setScroll(next.scrollX, next.scrollY);
  }

  private refreshInspectionFocus() {
    const change=synchronizeInspectionFocus(this.state,this.interaction);
    if(change==='departed')this.dungeon.focusGraphics.clear();
    else if(change==='moved'&&this.interaction.focusedTile)this.drawTileFocus(this.interaction.focusedTile,createTileFocusView(this.state,this.interaction.focusedTile).highlightColor);
  }

  private updateHud() {
    this.preparationUndo.reconcile(this.state);
    this.refreshInspectionFocus();
    const compact = this.isCompact();
    const state = this.toSimulationState();
    this.hud.render(state, this.currentMission(), this.interaction.mode, this.audioSettings.enabled, createViewportLayout(this.scale.width, this.scale.height,this.preferences.textScale).hudWidth, compact,this.interaction.playback,this.preferences.textScale);
    const compactInspection=compact&&this.interaction.mode==='inspect'&&this.interaction.focusedTile&&!this.interaction.titleOverlayVisible?createContextualInspection(state,this.interaction.focusedTile,this.interaction.inspectionSelection,this.currentUnlockedActions()):null;
    if(compact&&this.interaction.inspectionSelection&&!compactInspection&&!this.interaction.titleOverlayVisible){this.interaction.inspectionSelection=undefined;this.interaction.focusedTile=undefined;this.dungeon.focusGraphics.clear();}
    const sketch=this.interaction.blueprint,barY=compact?(this.touchHelper?.y??(this.scale.height-88))-12-(this.preferences.textScale>1?Math.ceil(44*this.preferences.textScale)-44:0):this.hud.y+this.hud.height-Math.ceil(48*this.preferences.textScale)+2,barWidth=compact?this.uiWidth()-20:this.hud.width-12,barX=compact?10:this.hud.x+6;
    if(sketch)this.mapActionBar?.render({title:`BLUEPRINT · ${sketch.mode.toUpperCase()} · ${sketch.commands.length}`,detail:'Preview only. Tap cells; choose REVIEW to pay.',primary:{id:'blueprint:review',label:'Review blueprint'},actions:[{id:'blueprint:tools',label:'BRUSH'},{id:'blueprint:cancel',label:'CANCEL'}]},barX,barY,barWidth,!this.interaction.titleOverlayVisible);
    else if(compactInspection)this.mapActionBar?.render({title:(this.interaction.historicalFocusNote?'HISTORICAL LOCATION':compactInspection.title)+` · ${compactInspection.point.row},${compactInspection.point.col}`+(compactInspection.occupants>1?` · ${compactInspection.occupants} here`:''),detail:`${this.interaction.historicalFocusNote??''} ${compactInspection.line}`.trim(),portrait:compactInspection.portrait,primary:{id:'inspect:details',label:'Expand inspection'},actions:[compactInspection.action]},barX,barY,barWidth,true);
    else if(!this.interaction.titleOverlayVisible&&(this.flow?.repairBar()||this.flow?.firstBar()))this.mapActionBar?.render((this.flow.repairBar()??this.flow.firstBar())!,barX,barY,barWidth,true);
    else this.mapActionBar?.hide();
    this.partyStrip?.render(state,this.currentMission(),barX,barY,barWidth,!this.interaction.titleOverlayVisible&&!sketch&&!compactInspection&&!this.flow?.repairBar()&&!this.flow?.firstBar());
    this.touchHelper?.setVisible(!this.interaction.titleOverlayVisible&&['game-over','run-won'].includes(state.phase));
    this.banner.setY(this.hud.y + this.hud.height + (compact ? 8 : 12));
    const bannerMessage = this.interaction.resetConfirmationPending ? createResetConfirmationPrompt({ compact })
      : this.interaction.waveStartConfirmationPending ? createWaveConfirmationPrompt({ compact, state }) : this.state.message;
    const bannerText = createBannerMessageView(bannerMessage, { compact });
    const bannerLines = this.banner.getWrappedText(bannerText);
    const limit = this.scale.width < 356 ? 2 : 3;
    this.banner.setText(compact && bannerLines.length > limit
      ? [...bannerLines.slice(0, limit - 1), `${bannerLines[limit - 1].replace(/\s*\S+\s*$/, '').trimEnd()}…`].join('\n')
      : bannerText);
    this.banner.setVisible(!this.interaction.titleOverlayVisible&&this.showMapNotice());
    this.commandLegend.setText(compact ? '' : createCommandLegendLines({ audioSettings: this.audioSettings }).map((line,index)=>index===0&&this.state.survival?`${line.replace('HERO H   ','')}   FUNGUS U   GOOSE J`:line));
    this.commandLegend.setVisible(!compact && !this.interaction.titleOverlayVisible);
    this.commandLegend.setY(this.scale.height - this.commandLegend.height - 10);
    const dialogueKey = `${state.phase}:${state.wave}`;
    if (dialogueKey !== this.interaction.postWaveDialogueKey) {
      this.interaction.postWaveDialogueKey = dialogueKey;
      this.interaction.postWaveDialogueCollapsed = this.scale.height < 500;
    }
    const dialogueLines = !compact && (state.phase === 'preparing' || state.phase === 'wave-complete')
      ? ['Planning & objectives — click or press O']
      : createPostWaveDialogueLines(state, { compact, collapsed: this.interaction.postWaveDialogueCollapsed, mission: this.currentMission() });
    this.dialogue.setY(this.banner.y + (this.banner.text ? this.banner.height + (compact ? 8 : 12) : 0));
    this.dialogue.setFixedSize(0, 0).setText(dialogueLines.join('\n'));
    if (dialogueLines.length) this.dialogue.setFixedSize(0, Math.max(44, this.dialogue.height));
    this.dialogue.setVisible(dialogueLines.length > 0 && !this.interaction.titleOverlayVisible&&!this.isCompactSurvey());
    this.worldTools?.plan.setFontSize(Math.round(11*this.preferences.textScale));this.worldTools?.view.setFontSize(Math.round(11*this.preferences.textScale));
    this.worldTools?.update(this.cameras.main,this.interaction,this.isoConfig(),createViewportLayout(this.scale.width,this.scale.height).sidebar?0:Math.max(this.banner.visible&&this.banner.text?this.banner.y+this.banner.height:0,this.dialogue.visible?this.dialogue.y+this.dialogue.height:0),this.state.heroes,{box:boxPoint(this.state),entries:boardForState(this.state).entries});
    for (const button of this.touchButtons) {
      const id = button.getData('controlId');
      const pending = id === 'wave' && this.interaction.waveStartConfirmationPending || id === 'reset' && this.interaction.resetConfirmationPending;
      if(id==='wave'){const label=state.phase==='wave-active'?this.interaction.playback.paused?'RESUME':'PAUSE':state.phase==='run-won'||state.phase==='game-over'?'RESULTS':'WAVE';button.setText(label).setFontSize(Math.round((label.length>5?10:12)*this.preferences.textScale));}
      button.setData('interfaceState', pending ? 'pending' : id==='wave'&&this.interaction.playback.paused ? 'selected' : button.getData('interfaceSelected') ? 'selected' : 'default');
    }
    this.banner.setData('interfaceState', this.interaction.waveStartConfirmationPending || this.interaction.resetConfirmationPending ? 'pending' : 'default');
    this.touchHelper?.setText(this.interaction.resetConfirmationPending ? 'CONFIRM RESET · Tap RESET again to discard this cellar.'
      : this.interaction.waveStartConfirmationPending ? 'CONFIRM WAVE · Tap WAVE again to welcome the visitors.' : this.interaction.playback.paused ? 'COMBAT PAUSED · Inspect or build, then tap RESUME. INFO → TIME sets the speed.' : this.touchHelper.getData('helperText'));
    const docked=this.flow?.render(this.scale.width,this.scale.height,this.hud.y+this.hud.height,this.preferences.textScale);
    if(docked){this.banner.setVisible(false);this.dialogue.setVisible(false);}
    this.interfaceChrome.render();
  }

  private toggleAudio() {
    cancelRunConfirmations(this.interaction);
    this.audioSettings = toggleAudioSettings(this.audioSettings);
    if(!this.audioSettings.enabled)this.cueMixer.clear();
    this.preferences={...this.preferences,audio:this.audioSettings.enabled};this.preferenceStore.write(this.preferences);
    this.state.message = this.audioSettings.enabled
      ? this.isCompact() ? 'Audio on. INFO → MUTE silences cues.' : 'Audio on. Press M to mute cues.'
      : this.isCompact() ? 'Audio off. INFO → UNMUTE restores cues.' : 'Audio off. Press M to restore cues.';
    this.updateTouchButtons();
    this.updateHud();
  }

  private setMode(mode: Mode) {
    this.flow?.clearRepair();
    this.interaction.cameraMode = 'manual';
    if (this.touchPointersDown() > 0) cancelTouchMapGesture(this.interaction.touchGesture);
    const unlockedActions = this.currentUnlockedActions();
    if (!isModeUnlocked(mode, unlockedActions)) {
      cancelRunConfirmations(this.interaction);
      this.state.message = 'That tool is still locked. Survive the next lesson to explain it to Jan.';
      this.updateTouchButtons();
      this.updateHud();
      return;
    }
    cancelRunConfirmations(this.interaction);
    this.interaction.mode = mode;
    this.interaction.activeTouchCategory = inferMobileCommandCategory(mode);
    this.interaction.panPointer = undefined;
    if (this.state.phase !== 'run-won' && this.state.phase !== 'game-over') {
      this.state.message = createModeMessage(mode, createModeMessageContext(this.state.rooms, this.state.creatures.length, this.state));
    }
    this.redrawTiles();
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
    const layout = createTouchTrayLayout(this.uiWidth(), this.scale.height, actionCount, tray.tabs.length,this.preferences.textScale);
    this.touchHelper = this.add.text(10, layout.helperY, tray.helper, {
      fontFamily: interfaceTheme.fonts.body,
      fontSize: '11px',
      color: interfaceTheme.colors.ink,
      padding: { x: 9, y: 4 },
      fixedWidth: this.uiWidth() - 20,
      wordWrap: { width: this.uiWidth() - 32 },
    }).setScrollFactor(0).setDepth(10_001);
    this.touchHelper.setMaxLines(2);
    this.touchHelper.setData('helperText', tray.helper);
    this.interfaceChrome.track(this.touchHelper, 'helper');
    this.cameras.main.ignore(this.touchHelper);

    controls.forEach((control, index) => {
      const actionRow = index < actionCount;
      const rowIndex = actionRow ? index : index - actionCount;
      const bounds = actionRow ? layout.actions[rowIndex] : layout.tabs[rowIndex];
      const label = control.id === 'audio' ? (this.audioSettings.enabled ? 'MUTE' : 'UNMUTE') : control.label;
      const button = this.add.text(bounds.x, bounds.y, label, {
        fontFamily: interfaceTheme.fonts.body,
        fontStyle: 'bold',
        fontSize: `${Math.round((control.label.length > 5 ? 10 : 12)*this.preferences.textScale)}px`,
        color: interfaceTheme.colors.ink,
        padding: { x: 4, y: 12 },
        align: 'center',
        fixedWidth: bounds.width,
        fixedHeight: bounds.height,
      }).setScrollFactor(0).setDepth(10_001).setInteractive({ useHandCursor: true });
      button.setData('controlId', control.id);
      button.setData('interfaceSelected', control.active);
      this.interfaceChrome.track(button, 'button');
      this.cameras.main.ignore(button);
      button.on('pointerdown', (pointer: Phaser.Input.Pointer, _localX: number, _localY: number, event: Phaser.Types.Input.EventData) => {
        this.synchronizeRunAt(this.inputTime(pointer.event.timeStamp), true);
        this.consumeUiPointer(event);
        if (this.interaction.titleOverlayVisible) return;
        const action = resolveTouchControlAction(control.id);
        if (action.type === 'category') {
          cancelRunConfirmations(this.interaction);
          this.interaction.activeTouchCategory = action.category;
          this.updateTouchButtons();
        } else if (action.type === 'mode') this.setMode(action.mode);
        else if (action.type === 'wave') this.requestStartWave();
        else if (action.type === 'reset') this.requestResetScene();
        else if (action.type === 'audio') this.toggleAudio();
        else if (action.type === 'goal') this.showLessonGoal();
        else if(action.type==='posts'){this.showDefenderPosts();return;}
        else if (action.type === 'view') this.showCameraControls();
        else if (action.type === 'time') this.showCombatTime();
        else if (action.type === 'units') this.showUnitRoster();
      });
      this.touchButtons.push(button);
    });
  }

  private showChallengeMilestoneOverlayIfReady(events: SimEvent[]) {
    const completed = events.find((event): event is Extract<SimEvent, { type: 'wave-complete' }> => event.type === 'wave-complete');
    if (!completed) return;
    if (needsSurvivalChoice(this.state)) {this.showSurvivalChoice();return;}
    const view = createChallengeMilestoneOverlayView({ missionId: this.state.missionId, completedWave: completed.wave, compact: this.isCompact(), state: this.state });
    if (!view) return;

    this.clearTitleOverlay();
    this.interaction.titleOverlayAction = view.terminal ? 'reset' : 'prepare-wave';
    this.interaction.titleOverlayVisible = true;
    this.setBackgroundHudVisible(!view.suppressBackgroundHud);

    this.presentModal({ ...view, body: [...view.body, ruralNote(this.state).jan], illustration: milestoneIllustration(this.state), kind: 'recap' });
  }

  private showMechanicIntroOverlay(wave: number) {
    const view = createMechanicIntroView(wave, { compact: this.isCompact(), mission: this.currentMission() });
    if (!view) { this.startWave(); return; }
    this.clearTitleOverlay();
    this.interaction.shownMechanicIntroWaves.add(wave);
    this.interaction.titleOverlayAction = 'start-wave';
    this.interaction.titleOverlayVisible = true;
    this.setBackgroundHudVisible(!view.suppressBackgroundHud);
    this.presentModal({ ...view, kind: 'intro' });
  }

  private showTitleOverlay(action: TitleOverlayAction) {
    this.clearTitleOverlay();
    const saved=this.survivalStore.read();
    const view = createTitleOverlayView({ phase: this.state.phase, started: action === 'reset', compact: this.isCompact(), missions: playableMissionDefinitions(), continuation:createContinuationCard(saved),savedStatus:saved.message,mission: this.currentMission(), state: this.state });
    this.interaction.titleOverlayAction = view.action;
    this.interaction.titleOverlayVisible = true;
    this.setBackgroundHudVisible(!view.suppressBackgroundHud);
    this.presentModal({ ...view, kind: this.state.phase === 'run-won' || this.state.phase === 'game-over' ? 'result' : 'selector' });
  }

  private showBattleReport(filter: BattleReportFilter = 'overview') {
    this.pauseForInspection();
    cancelRunConfirmations(this.interaction);
    this.clearTitleOverlay();this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='dismiss';
    this.presentModal(createBattleReportView(this.state,filter,{paused:this.interaction.playback.paused}));
  }

  private showMaintenance(feedback?: string, confirm = false) {
    this.pauseForInspection();
    cancelRunConfirmations(this.interaction);this.clearTitleOverlay();
    this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='dismiss';
    this.presentModal(createMaintenanceView(this.state,this.currentUnlockedActions()??[],feedback,confirm));
  }

  private showTacticalMap() {
    this.pauseForInspection();
    const mission=this.currentMission();if(!mission)return;
    cancelRunConfirmations(this.interaction);this.clearTitleOverlay();this.setMode('inspect');
    this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='dismiss';
    this.presentModal(createTacticalView(this.state,mission,this.interaction.tacticalLens,this.interaction.tacticalLayer));
  }

  private focusCellarTile(row: number, col: number) {
    if(!this.inBounds(row,col))return;
    this.clearTitleOverlay();this.setMode('inspect');this.interaction.focusedTile=undefined;
    const p=this.tileToScreen(row,col);this.cameras.main.centerOn(p.x,p.y-20);
    this.focusTile({row,col});this.redrawTiles();this.updateHud();
  }

  private toggleCombatPause() {
    cancelRunConfirmations(this.interaction);
    if(this.state.phase!=='wave-active'){this.state.message='Combat pause is available during a wave. INFO → TIME sets the next battle speed.';this.updateHud();return;}
    this.interaction.playback.paused=!this.interaction.playback.paused;
    this.tweens.timeScale=this.interaction.playback.paused?0:this.interaction.playback.battleSpeed;
    this.state.message=this.interaction.playback.paused?'Combat paused. Inspect, pan or build; tap RESUME or press K / SPACE when ready.':`Combat resumed at ${this.interaction.playback.battleSpeed}×.`;
    this.updateHud();
  }

  private showCombatTime() {
    cancelRunConfirmations(this.interaction);
    this.pauseForInspection();
    this.clearTitleOverlay();this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='dismiss';
    this.presentModal(createCombatTimeView(this.state,this.interaction.playback));
  }

  private pauseForInspection() {
    if(this.state.phase==='wave-active'){this.interaction.playback.paused=true;this.tweens.timeScale=0;}
  }

  private showUnitRoster(group?: RosterGroup, feedback?: string) {
    cancelRunConfirmations(this.interaction);this.pauseForInspection();this.clearTitleOverlay();
    this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='dismiss';
    this.presentModal(createUnitRosterView(this.state,group??(this.state.heroes.length?'intruders':'defenders'),{paused:this.interaction.playback.paused,feedback}));
  }

  private findRosterUnit(group: RosterGroup, id: string) {
    const target=resolveRosterTarget(this.state,group,id);
    if(!target){this.showUnitRoster(group,'That unit has left the cellar. The roster has been refreshed.');return;}
    this.focusCellarTile(target.row,target.col);
    this.interaction.inspectionSelection={group,id};if(group==='defenders')this.flow?.inspected(id);
    this.cameras.main.setZoom(Math.max(this.cameras.main.zoom,this.isCompact()?1.1:1.3));
    const p=this.tileToScreen(target.row,target.col);this.cameras.main.centerOn(p.x,p.y-20);
    this.dungeon.refreshAnnotations();
  }

  private showRoleGuide(group: RosterGroup) {
    cancelRunConfirmations(this.interaction);this.pauseForInspection();this.clearTitleOverlay();
    this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='dismiss';
    this.presentModal(createRoleGuideView(this.state,this.currentMission(),group));
  }

  private showLessonGoal(feedback?: string) {
    this.pauseForInspection();
    cancelRunConfirmations(this.interaction);
    const mission = this.currentMission();
    if (!mission) return;
    this.clearTitleOverlay(); this.interaction.titleOverlayVisible = true; this.interaction.titleOverlayAction = 'dismiss';
    this.presentModal(createObjectivesView(this.state, mission, this.isCompact(), feedback));
  }

  private showPartyDetails() {
    cancelRunConfirmations(this.interaction);this.pauseForInspection();this.clearTitleOverlay();
    this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='dismiss';
    this.presentModal(partyDetails(this.state,this.currentMission()));
  }
  private showUpgradeImpact(id:string) {
    const impact=createUpgradeImpact(this.state,id);if(!impact){this.showSurvivalChoice();return;}
    this.clearTitleOverlay();this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='upgrade-review';
    this.presentModal(upgradeImpactModal(impact));
  }
  private clearWorkflowQuotes(){this.workflows?.clearQuotes();}
  private showWorkflow(view:ModalView) {
    this.pauseForInspection();cancelRunConfirmations(this.interaction);this.clearTitleOverlay();
    this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='dismiss';this.presentModal(view);
  }
  private presentModal(view: ModalView) {
    view=this.flow?.decorate(view,this.scale.width,this.scale.height)??view;
    if(view.eyebrow!=='Placement guidance'){this.interaction.guidanceTiles=undefined;this.dungeon.guidanceGraphics.clear();}
    if(view.eyebrow!=='Construction blueprint'&&this.interaction.blueprint){this.interaction.blueprint=undefined;this.workflows?.clearQuotes();this.redrawTiles();}
    this.mapActionBar?.hide();
    this.partyStrip?.setVisible(false);
    if(['dismiss','preferences'].includes(this.interaction.titleOverlayAction)&&['view','planning'].includes(view.kind??''))view=withPausedExit(view,this.state,this.interaction.playback.paused);
    const handle: ModalHandle = mountModal(document.getElementById('game')!, view,
      () => {
        this.synchronizeRunAt(performance.now(), true);
        if (this.titleOverlay === handle) this.activateTitleOverlayAction();
      },
      id => {
        this.synchronizeRunAt(performance.now(), true);
        if (this.titleOverlay === handle) this.startSelectedMission(id);
      },
      id => {
        this.synchronizeRunAt(performance.now(),true);
        if (this.titleOverlay !== handle) return;
        this.handleInterfaceAction(id);
      });
    this.titleOverlay = handle;
  }

  private handleInterfaceAction(id:string) {
    if(this.flow?.handle(id))return;
    if(id==='preferences:open'){this.showPreferences();return;}
    if(id==='preferences:apply'){
      const text=Number((document.getElementById('preference-text') as HTMLSelectElement)?.value),motion=(document.getElementById('preference-motion') as HTMLSelectElement)?.value,audio=(document.getElementById('preference-audio') as HTMLSelectElement)?.value==='true';
      if(![1,1.2,1.4].includes(text)||!['device','reduced','full'].includes(motion))return;
      const volume=Number((document.getElementById('preference-volume') as HTMLSelectElement)?.value??1);if(![0,.25,.5,.75,1].includes(volume))return;
      const next:PresentationSettings={volume,textScale:text as PresentationSettings['textScale'],motion:motion as PresentationSettings['motion'],audio};const result=this.preferenceStore.write(next);this.applyPresentationPreferences(next);this.showPreferences(result.message);return;
    }
    if(id==='preferences:reset'){const result=this.preferenceStore.reset();this.applyPresentationPreferences(this.preferenceStore.read().settings);this.showPreferences(result.message);return;}
        if(this.workflows?.handle(id))return;
        if(id==='party:open'){this.showPartyDetails();return;}
        if(id==='preparation:wave'){this.clearTitleOverlay();this.requestStartWave();return;}
        if(id==='inspection:resume') {
          if(this.state.phase!=='wave-active')return;
          this.clearTitleOverlay();cancelRunConfirmations(this.interaction);this.interaction.playback.paused=false;
          this.tweens.timeScale=this.interaction.playback.battleSpeed;this.state.message=`Combat resumed at ${this.interaction.playback.battleSpeed}×.`;this.updateHud();return;
        }
        if(id.startsWith('preview-upgrade:')){this.showUpgradeImpact(id.slice(16));return;}
        if(id==='upgrade-preview:clear'){this.interaction.upgradePreviewId=undefined;this.clearTitleOverlay();this.state.message='Upgrade preview cleared. No choice was applied.';this.redrawTiles();this.updateHud();return;}
        if(id.startsWith('upgrade-map:')) {
          const impact=createUpgradeImpact(this.state,id.slice(12));if(!impact)return;
          this.clearTitleOverlay();this.interaction.upgradePreviewId=impact.id;this.setMode('inspect');
          this.state.message=`PREVIEW ONLY: ${impact.name}. Rings show current eligibility, not applied bonuses. PLAN → waiting improvement returns to the fixed offers.`;
          this.fitCamera();this.redrawTiles();this.updateHud();return;
        }
        if(id==='battle:report'){this.showBattleReport();return;}
        if(id==='roster:open'){this.showUnitRoster();return;}
        if(id==='guide:intruders'||id==='guide:defenders'){this.showRoleGuide(id==='guide:intruders'?'intruders':'defenders');return;}
        if(id==='motion:toggle') {
          this.preferences={...this.preferences,motion:this.reducedMotion?'full':'reduced'};this.preferenceStore.write(this.preferences);this.applyPresentationPreferences(this.preferences);
          if(this.reducedMotion){if(this.interaction.cameraMode==='follow')this.interaction.cameraMode='manual';this.interaction.cameraFocusId=undefined;this.cameras.main.shakeEffect.reset();}
          this.entities.setReducedMotion(this.reducedMotion,this.interaction.focusedTile,this.interaction.playback.paused,this.state.phase==='wave-active'?this.interaction.playback.battleSpeed:1);
          this.showCameraControls();return;
        }
        if(id==='roster:intruders'||id==='roster:refresh:intruders'){this.showUnitRoster('intruders');return;}
        if(id==='roster:defenders'||id==='roster:refresh:defenders'){this.showUnitRoster('defenders');return;}
        if(id.startsWith('roster:focus:intruders:')){this.findRosterUnit('intruders',id.slice(23));return;}
        if(id.startsWith('roster:focus:defenders:')){this.findRosterUnit('defenders',id.slice(23));return;}
        if(id.startsWith('battle:filter:')){const filter=id.slice(14);if(battleReportFilters.includes(filter as BattleReportFilter))this.showBattleReport(filter as BattleReportFilter);return;}
        if(id==='battle:results'){this.showTitleOverlay('reset');return;}
        if(id==='battle:planning'){this.showLessonGoal();return;}
        if(id.startsWith('battle:focus:')||id.startsWith('cellar:focus:')){const [, ,row,col]=id.split(':');this.focusCellarTile(Number(row),Number(col));return;}
        if(id==='show-routes'){this.showTacticalMap();return;}
        if(id.startsWith('tactical:')){const lens=id.slice(9);if(isTacticalLens(lens)){this.interaction.tacticalLens=lens;this.showTacticalMap();}return;}
        if(id==='maintenance:open'){this.showMaintenance();return;}
        if(id==='maintenance:review'){this.showMaintenance(undefined,true);return;}
        if(id.startsWith('maintenance:confirm:')){const before=structuredClone(this.state);const r=rearmAllTraps(this.state,id.slice(20),this.currentUnlockedActions()??[]);this.state.message=r.message;if(r.ok){this.preparationUndo.record(before,this.state,'paid trap maintenance');this.redrawTiles();this.saveSurvivalCheckpoint();}this.showMaintenance(r.message);return;}
        if(id==='time:open'){this.showCombatTime();return;}
        if(id==='time:1'||id==='time:2'){this.interaction.playback={paused:false,battleSpeed:id==='time:2'?2:1};this.tweens.timeScale=this.state.phase==='wave-active'?this.interaction.playback.battleSpeed:1;this.clearTitleOverlay();this.state.message=`Combat set to ${this.interaction.playback.battleSpeed}×. Preparation uses normal time.`;this.updateHud();return;}
        if(id==='survival:incidents') {this.showIncidentSelector();return;}
        if(id==='survival:setup') {this.showSurvivalSetup();return;}
        if(id==='survival:preview-start'){if(this.pendingSeed)this.beginNewSurvival(this.pendingSeed,this.pendingContract??'standard');return;}
        if(id==='survival:start'||id==='survival:preview') {
          const input=document.getElementById('survival-seed') as HTMLInputElement|null;
          if (!input)return;
          input.value=input.value.trim();
          if (!input.reportValidity())return;
          const seed=normalizeSurvivalSeed(input.value);if(!seed)return;
          const selected=(document.getElementById('survival-contract') as HTMLSelectElement|null)?.value??'standard';
          if(!isSurvivalContract(selected))return;
          if(id==='survival:preview'){this.pendingSeed=seed;this.pendingContract=selected;this.showWorkflow(survivalMapPreview(seed,selected));return;}
          this.beginNewSurvival(seed,selected);return;
        }
        if(id==='survival:new-confirmed'){const seed=this.pendingSeed,contract=this.pendingContract??'standard';if(!seed)return;this.pendingSeed=undefined;this.pendingContract=undefined;this.clearTitleOverlay();this.loadActiveMissionState('rumor-economy',seed,contract);this.configureCamera();this.redrawTiles();this.updateTouchButtons();this.updateHud();return;}
        if(id==='survival:saved'){this.showSavedRun();return;}
        if(id==='survival:resume'){const text=this.survivalStore.read().checkpoint;if(text)this.restoreSurvivalCheckpoint(text);return;}
        if(id==='survival:import'){const input=document.getElementById('checkpoint-import') as HTMLTextAreaElement|null;if(!input)return;const text=input.value;const r=restoreCheckpoint(text);if(!r.ok){this.showSavedRun(r.message);return;}this.pendingImport=text;this.showImportConfirmation();return;}
        if(id==='survival:import-confirmed'){const text=this.pendingImport;if(!text)return;const saved=this.survivalStore.write(text);if(!saved.ok){this.showSavedRun(saved.message);return;}this.pendingImport=undefined;this.restoreSurvivalCheckpoint(text);return;}
        if(id==='survival:delete'){this.clearTitleOverlay();this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='dismiss';this.presentModal({kind:'planning',title:'Delete the saved survival run?',subtitle:'Your current cellar stays open.',body:['This deletes the current and previous local checkpoints and any older-content export. Export first if you want to keep a recovery copy.'],buttonLabel:'KEEP SAVED RUN',actions:[{id:'survival:delete-confirmed',label:'DELETE LOCAL CHECKPOINTS AND OLDER EXPORT'}]});return;}
        if(id==='survival:delete-confirmed'){this.showSavedRun(this.survivalStore.clear().message);return;}
        if(id==='survival:continue'||id==='survival:continue-restless'){const r=continueSurvival(this.state,id==='survival:continue-restless');this.clearTitleOverlay();this.state.message=r.message;if(r.ok){this.saveSurvivalCheckpoint();this.showSurvivalChoice();}this.updateHud();return;}
        if(id==='survival:retire'){const r=retireSurvival(this.state);this.state.message=r.message;if(r.ok){this.saveSurvivalCheckpoint();this.showTitleOverlay('reset');}else{this.showLessonGoal();}return;}
        if(id==='survival:exemption'){const r=payOrdinanceExemption(this.state);this.state.message=r.message;if(r.ok)this.saveSurvivalCheckpoint();this.showLessonGoal(r.message);return;}
        if(id==='survival:respond'){const r=respondToWorldEvent(this.state);this.state.message=r.message;if(r.ok)this.saveSurvivalCheckpoint();this.showLessonGoal(r.message);return;}
        if(id==='survival:expand'){this.showExpansion();return;}
        if(id.startsWith('sector:preview:')){this.showExpansion(id.slice(15));return;}
        if(id.startsWith('sector:confirm:')){const r=expandCellar(this.state,id.slice(15));this.clearTitleOverlay();this.state.message=r.message;if(r.ok){this.redrawTiles();this.fitCamera(false);this.saveSurvivalCheckpoint();}this.updateHud();return;}
        if(id==='survival:posts'){this.showDefenderPosts();return;}
        if(id.startsWith('defender:select:')){this.showDefenderPosts(id.slice(16));return;}
        if(id.startsWith('defender:repost:')){const [, ,creatureId,row,col]=id.split(':');const r=applyDefenderManagement(this.state,{type:'repost',id:creatureId,to:{row:Number(row),col:Number(col)}});this.refreshDefenderPresentation();this.saveSurvivalCheckpoint();this.showDefenderPosts(creatureId,r.message);return;}
        if(id.startsWith('defender:dismiss:')){const creatureId=id.slice(17);this.clearTitleOverlay();this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='dismiss';this.presentModal({kind:'planning',title:'Dismiss this defender?',subtitle:'No refund or healing',body:['The defender leaves the run. Open Lairs can attract another inhabitant after a raid.'],buttonLabel:'KEEP THIS DEFENDER',actions:[{id:`defender:confirmed:${creatureId}`,label:'DISMISS DEFENDER WITHOUT REFUND'}]});return;}
        if(id.startsWith('defender:confirmed:')){const r=applyDefenderManagement(this.state,{type:'dismiss',id:id.slice(19)});this.refreshDefenderPresentation();this.saveSurvivalCheckpoint();this.showDefenderPosts(undefined,r.message);return;}
        if(id==='survival:choices') {this.showSurvivalChoice();return;}
        if(id==='survival:copy-seed') {this.showSurvivalSeed();return;}
        if(id.startsWith('upgrade:')) {
          const result=chooseSurvivalUpgrade(this.state,id.slice(8));
          if(result.ok) {this.interaction.upgradePreviewId=undefined;this.clearTitleOverlay();this.state.message=result.message;this.saveSurvivalCheckpoint();this.redrawTiles();this.updateTouchButtons();this.updateHud();}
          return;
        }
        if (id.startsWith('supply:')) {
          const result=applySupplyPlan(this.state,this.state.missionId,id.slice(7));
          this.state.message=result.message;
          this.showLessonGoal();this.redrawTiles();this.updateHud();return;
        }
        this.clearTitleOverlay();
        if (id === 'camera:fit') this.fitCamera();
        else if (id.startsWith('camera:')) {
          this.setMode('inspect');
          const target=id==='camera:entry'?previewEntry(this.state):id==='camera:box'?boxPoint(this.state):id==='camera:delivery'&&this.state.delivery?this.state.delivery.at:chooseCameraFocus(this.state) ?? primaryEntry(this.state);
          const pos=this.tileToScreen(target.row,target.col);
          this.cameras.main.setZoom(this.isCompact()?1.25:1.55).centerOn(pos.x,pos.y-20);
          this.interaction.cameraMode=id==='camera:follow'&&!this.reducedMotion?'follow':'manual';
          this.interaction.cameraFocusId='id' in target && typeof target.id === 'string' ? target.id : undefined;
        }
        this.updateHud();
  }
  private applyPresentationPreferences(settings:PresentationSettings) {
    if(!settings.audio||(settings.volume??1)===0)this.cueMixer.clear();
    this.preferences={...settings};this.audioSettings={...this.audioSettings,enabled:settings.audio,volume:settings.volume??1};this.reducedMotion=resolveReducedMotion(settings,this.deviceMotion.matches);
    document.documentElement.style.setProperty('--ui-scale',String(settings.textScale));document.documentElement.style.setProperty('--map-row-height',`${Math.ceil(44*settings.textScale)}px`);
    if(this.reducedMotion){if(this.interaction.cameraMode==='follow')this.interaction.cameraMode='manual';this.interaction.cameraFocusId=undefined;this.cameras.main.shakeEffect.reset();}
    this.entities.setReducedMotion(this.reducedMotion,this.interaction.focusedTile,this.interaction.playback.paused,this.state.phase==='wave-active'?this.interaction.playback.battleSpeed:1);this.relayoutViewport(true);
  }
  private showPreferences(message=this.preferenceStore.read().message) {if(this.interaction.titleOverlayAction!=='preferences')this.preferenceReturnSelector=this.titleOverlay!==undefined&&this.interaction.titleOverlayAction==='start';this.pauseForInspection();cancelRunConfirmations(this.interaction);this.clearTitleOverlay();this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='preferences';this.presentModal(createPreferenceView(this.preferences,message));}

  private startSelectedMission(missionId: string) {
    this.ensureAudioUnlocked();
    this.clearTitleOverlay();
    this.loadActiveMissionState(missionId);
    this.configureCamera();
    this.redrawTiles();
    this.updateTouchButtons();
    this.updateHud();
  }

  private activateTitleOverlayAction() {
    this.ensureAudioUnlocked();
    if(this.interaction.titleOverlayAction==='preferences'){if(this.preferenceReturnSelector)this.showTitleOverlay('start');else{this.clearTitleOverlay();this.redrawTiles();this.updateHud();}return;}
    if (this.interaction.titleOverlayAction==='upgrade-review') {this.showSurvivalChoice();return;}
    if (this.interaction.titleOverlayAction==='back-to-selector') {this.showIncidentSelector();return;}
    if (this.interaction.titleOverlayAction === 'reset') {
      this.restartCurrentRun();
      return;
    }
    if (this.interaction.titleOverlayAction === 'dismiss') { this.clearTitleOverlay(); this.redrawTiles(); this.updateHud(); return; }
    if (this.interaction.titleOverlayAction === 'prepare-wave') {
      this.clearTitleOverlay();
      this.state.message = 'Maintenance planning: replace defenders and rearm traps, then confirm WAVE when ready.';
      this.updateHud();
      return;
    }
    if (this.interaction.titleOverlayAction === 'start-wave') {
      this.clearTitleOverlay();
      this.startWave();
      return;
    }
    this.clearTitleOverlay();
    this.state.message = 'Dig, place rats, then press SPACE or WAVE when ready.';
    this.updateHud();
  }

  private clearTitleOverlay() {
    this.titleOverlay?.destroy();
    this.titleOverlay = undefined;
    this.interaction.titleOverlayVisible = false;
    this.setBackgroundHudVisible(true);
  }

  private showIncidentSelector() {
    this.clearTitleOverlay();this.loadActiveMissionState();this.configureCamera();this.redrawTiles();this.updateTouchButtons();this.updateHud();this.showTitleOverlay('start');
  }

  private beginNewSurvival(seed:string,contract:SurvivalContractId){
    const saved=this.survivalStore.read();this.pendingSeed=seed;this.pendingContract=contract;
    if(saved.checkpoint||saved.preserved){this.showNewSurvivalConfirmation();return;}
    this.clearTitleOverlay();this.loadActiveMissionState('rumor-economy',seed,contract);this.configureCamera();this.redrawTiles();this.updateTouchButtons();this.updateHud();
  }
  private showSurvivalSetup() {
    this.clearTitleOverlay();this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='back-to-selector';
    this.presentModal(createSurvivalSetupView(this.state.survival?.seed??'turnips',this.state.survival?.contract??'standard'));
  }

  private showSurvivalChoice() {
    cancelRunConfirmations(this.interaction);prepareSurvivalChoice(this.state);
    const view=createSurvivalChoiceView(this.state);if(!view)return;
    this.clearTitleOverlay();this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='dismiss';this.presentModal(view);
  }

  private showSurvivalRoleLesson(role:'goose'|'priest') {
    if(!this.state.survival)return;this.state.survival.taughtRoles.push(role);this.saveSurvivalCheckpoint();cancelRunConfirmations(this.interaction);
    this.clearTitleOverlay();this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='dismiss';this.presentModal(createSurvivalRoleLesson(role,this.state));
  }
  private refreshDefenderPresentation() {
    this.entities.clear();for(const c of this.state.creatures)this.entities.createCreaturePresentation(c.id,c.kind,c.row,c.col);for(const h of this.state.heroes)this.entities.createHeroPresentation(h);this.redrawTiles();this.updateHud();
  }
  private showDefenderPosts(id?:string,message?:string) {
    const view=createDefenderManagementView(this.state,this.interaction.focusedTile,id);if(message)view.body.unshift(message);
    this.clearTitleOverlay();this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='dismiss';this.presentModal(view);
  }
  private pendingImport?:string;
  private saveSurvivalCheckpoint() {
    const text=createCheckpoint(this.state,this.runtimeClock,this.state.nextCreatureId);
    if(!text)return;
    const saved=this.survivalStore.write(text);
    if(!saved.ok)this.state.message=saved.message;
  }
  private restoreSurvivalCheckpoint(text:string) {
    const restored=restoreCheckpoint(text);if(!restored.ok){this.showSavedRun(restored.message);return;}
    this.preparationUndo.clear('Restored checkpoint: history is not saved.');this.cueMixer.clear();
    this.clearTitleOverlay();this.entities.clear();this.input.resetPointers();this.interaction=createRunInteractionState();this.flow?.reset();this.clearWorkflowQuotes();this.pendingSeed=undefined;this.pendingContract=undefined;this.pendingImport=undefined;
    this.state={...restored.state,missionId:'rumor-economy',nextCreatureId:restored.nextCreatureId,message:'Checkpoint restored. Interrupted raids restart from preparation. Inspect the same offers and party before WAVE.'};
    this.runtimeClock=restored.clock;this.runtimeClock.lastUpdatedAtMs=performance.now();
    for(const c of this.state.creatures)this.entities.createCreaturePresentation(c.id,c.kind,c.row,c.col);
    for(const h of this.state.heroes)this.entities.createHeroPresentation(h);
    this.configureCamera();this.redrawTiles();this.updateTouchButtons();this.updateHud();
    if(this.state.phase==='run-won'||this.state.phase==='game-over')this.showTitleOverlay('reset');else if(needsSurvivalChoice(this.state))this.showSurvivalChoice();
  }
  private showSavedRun(message?:string) {
    const saved=this.survivalStore.read();this.clearTitleOverlay();this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='dismiss';
    this.presentModal(createSavedRunView(saved.checkpoint,message??saved.message,saved.preserved));
  }
  private showNewSurvivalConfirmation() {
    this.clearTitleOverlay();this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='dismiss';
    this.presentModal({kind:'planning',title:'Start a new seeded run?',subtitle:`${survivalContracts[this.pendingContract??'standard'].label} · Seed ${this.pendingSeed}`,body:['The new run replaces the current local checkpoint. Export it first if you want to keep it; incompatible older content is also available for export from SAVED RUN. Previous compatible progress is retained for recovery.'],buttonLabel:'KEEP THE CURRENT RUN',actions:[{id:'survival:new-confirmed',label:'START NEW RUN AND SAVE IT'}]});
  }
  private showImportConfirmation() {
    this.clearTitleOverlay();this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='dismiss';
    this.presentModal({kind:'planning',title:'Replace with the imported checkpoint?',subtitle:'The checkpoint passed validation.',body:['This replaces the saved and current survival run. The previous valid local checkpoint is retained. Export it first to keep a separate copy.'],buttonLabel:'KEEP THE CURRENT RUN',actions:[{id:'survival:import-confirmed',label:'REPLACE AND RESUME IMPORTED RUN'}]});
  }
  private showExpansion(id?:string) {
    cancelRunConfirmations(this.interaction);const offer=expansionOffers(this.state).find(o=>o.id===id);
    this.clearTitleOverlay();this.redrawTiles();if(offer){this.drawGuardZoneCoveragePreview(offer.footprint);const p=this.tileToScreen(offer.attachment.row,offer.attachment.col);this.cameras.main.centerOn(p.x,p.y);}
    this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='dismiss';this.presentModal(createExpansionView(this.state,id));
  }

  private showSurvivalSeed() {
    if(!this.state.survival)return;
    const seed=this.state.survival.seed;
    this.clearTitleOverlay();this.interaction.titleOverlayVisible=true;this.interaction.titleOverlayAction='dismiss';
    this.presentModal({kind:'planning',title:'Your run seed',subtitle:`${survivalContracts[this.state.survival.contract].label} · ${this.state.survival.version}`,body:['Select and copy this seed, and choose the same contract and content version to reproduce the layout and offers. Continuation choice and player decisions still affect party pressure and outcome.'],inputs:[{id:'shared-survival-seed',label:'Copyable seed',value:seed,maxLength:32,readOnly:true}],buttonLabel:'RETURN TO THE CELLAR'});
  }

  private setBackgroundHudVisible(visible: boolean) {
    this.worldTools?.setVisible(visible);
    this.hud?.setVisible(visible);
    this.partyStrip?.setVisible(visible&&!['game-over','run-won'].includes(this.state.phase));
    this.banner?.setVisible(visible&&this.showMapNotice());
    this.dialogue?.setVisible(visible && Boolean(this.dialogue.text)&&!this.isCompactSurvey());
    this.commandLegend?.setVisible(visible && !this.isCompact());
    this.touchButtons.forEach(button => button.setVisible(visible));
    this.touchHelper?.setVisible(visible&&['game-over','run-won'].includes(this.state.phase));
    this.interfaceChrome?.render();
  }

  private ensureAudioUnlocked() { this.cueMixer.unlock(); }

  private playAudioCue(cue:AudioCue|null) {this.cueMixer.play(cue);}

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

  /** Coordinate seam also used by local browser diagnostics. */
  tileToScreen(row: number, col: number) {
    return isoTileToScreen({ row, col }, this.isoConfig());
  }

  private screenToTile(x: number, y: number) {
    return isoScreenToTile({ x, y }, this.isoConfig());
  }

  private isoConfig(): IsoConfig {
    return { tileWidth: TILE_W, tileHeight: TILE_H, originX: 0, originY: 88 };
  }

  private inBounds(row: number, col: number) {
    return gridContains(this.state.tiles,row,col);
  }
}

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: window.innerWidth,
  height: window.innerHeight,
  parent: 'game',
  backgroundColor: '#18231f',
  // Phaser otherwise caps/smooths long deltas before the fixed-step accumulator sees them.
  fps: { smoothStep: false },
  scene: [GameScene],
  scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH },
};

installInterfaceTheme(document.documentElement);
const game = new Phaser.Game(config);
game.events.once(Phaser.Core.Events.READY, () => {
  game.canvas.tabIndex = 0;
  game.canvas.setAttribute('aria-label', 'Accidental Overlord cellar. D dig, R rat, I inspect, N units, O planning, F view, E combat time, K pause, M audio, Space confirm wave or pause combat, C confirm reset.');
});
