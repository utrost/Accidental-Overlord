import Phaser from 'phaser';
import {
  COLS,
  HEART,
  HERO_ENTRY,
  ROWS,
  Tile,
  ROOM_MATERIAL_COST,
  GUARD_ZONE_MATERIAL_COST,
  applyCameraPan,
  calculateRoomWaveRumor,
  canPlaceRat,
  clampCameraZoom,
  createInitialGuardZones,
  createInitialResources,
  createInitialRooms,
  createInitialRunStats,
  createInitialTiles,
  createInitialTraps,
  createWavePlan,
  digTile,
  findPath,
  getGuardZoneForPoint,
  getNearestGuardZone,
  getNearestReachableTreasuryTarget,
  nextCameraZoomFromPinch,
  nextCameraZoomFromWheel,
  placeGuardZone,
  placeRoom,
  placeTrap,
  resetTrapsForWave,
  getRatCapacity,
  getRoomCounts,
  resourceLabels,
  type GridPoint,
  type GuardZone,
  type GuardZoneGrid,
  type HeroKind,
  type Resources,
  type RoomGrid,
  type RoomKind,
  type RunStats,
  type TrapGrid,
  type TrapKind,
} from './gameLogic';
import { balance } from './content/balance';
import { creatureDefinitions } from './content/creatures';
import { heroDefinitions } from './content/heroes';
import { roomDefinitions } from './content/rooms';
import { tileDefinitions } from './content/tiles';
import { trapDefinitions } from './content/traps';
import { screenToTile as isoScreenToTile, tileDepth, tileToScreen as isoTileToScreen, type IsoConfig } from './iso/coordinates';
import { updateSimulation } from './simulation/updateSimulation';
import type { SimEvent } from './simulation/events';
import type { CreatureState, GameState, HeroState } from './simulation/state';
import './style.css';

type Mode = 'dig' | 'rat' | 'pan' | 'treasury' | 'lair' | 'guard' | 'trap';
type GamePhase = 'preparing' | 'wave-active' | 'wave-complete' | 'game-over';
type Rat = CreatureState & { sprite: Phaser.GameObjects.Arc };
type Hero = HeroState & { path: GridPoint[]; sprite: Phaser.GameObjects.Arc };

const TILE_W = 58;
const TILE_H = 30;

class GameScene extends Phaser.Scene {
  private tiles: Tile[][] = [];
  private rooms: RoomGrid = [];
  private traps: TrapGrid = [];
  private guardZones: GuardZoneGrid = [];
  private tileGraphics!: Phaser.GameObjects.Graphics;
  private pathGraphics!: Phaser.GameObjects.Graphics;
  private tileSprites: Phaser.GameObjects.Image[] = [];
  private hud!: Phaser.GameObjects.Text;
  private banner!: Phaser.GameObjects.Text;
  private uiCamera!: Phaser.Cameras.Scene2D.Camera;
  private touchButtons: Phaser.GameObjects.Text[] = [];
  private mode: Mode = 'dig';
  private rats: Rat[] = [];
  private heroes: Hero[] = [];
  private resources: Resources = createInitialResources();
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
  private panPointer?: { x: number; y: number };
  private previousPinchDistance = 0;
  private previousPinchCenter?: { x: number; y: number };

  preload() {
    this.load.image('oga-rocks', '/assets/oga/iso-parts/rocks01.png');
    this.load.image('oga-dug-hole', '/assets/oga/cave-extras/hole01.png');
    this.load.image('oga-turnip-box', '/assets/oga/iso-parts/boxes01.png');
    this.load.image('oga-treasury', '/assets/oga/iso-parts/chest01.png');
    this.load.image('oga-lair', '/assets/oga/iso-parts/mushroom01.png');
  }

  create() {
    this.cameras.main.setBackgroundColor('#151018');
    this.tileGraphics = this.add.graphics();
    this.pathGraphics = this.add.graphics().setDepth(1500);
    this.uiCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height).setScroll(0, 0).setZoom(1);
    this.uiCamera.ignore([this.tileGraphics, this.pathGraphics]);

    this.tiles = createInitialTiles();
    this.rooms = createInitialRooms();
    this.traps = createInitialTraps();
    this.guardZones = createInitialGuardZones();
    this.configureCamera();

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
    this.cameras.main.ignore([this.hud, this.banner]);

    this.input.addPointer(2);
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => this.handlePointer(pointer));
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.handlePinch()) return;
      if (pointer.isDown) this.handlePointer(pointer);
    });
    this.input.on('pointerup', () => {
      this.lastDugKey = '';
      this.panPointer = undefined;
      this.previousPinchDistance = 0;
      this.previousPinchCenter = undefined;
    });
    this.input.on('wheel', (pointer: Phaser.Input.Pointer, _gameObjects: unknown, _dx: number, dy: number) => {
      this.zoomAt(pointer.x, pointer.y, nextCameraZoomFromWheel(this.cameras.main.zoom, dy));
    });
    this.input.keyboard?.on('keydown-D', () => this.setMode('dig'));
    this.input.keyboard?.on('keydown-R', () => this.setMode('rat'));
    this.input.keyboard?.on('keydown-P', () => this.setMode('pan'));
    this.input.keyboard?.on('keydown-T', () => this.setMode('treasury'));
    this.input.keyboard?.on('keydown-L', () => this.setMode('lair'));
    this.input.keyboard?.on('keydown-G', () => this.setMode('guard'));
    this.input.keyboard?.on('keydown-S', () => this.setMode('trap'));
    this.input.keyboard?.on('keydown-H', () => this.spawnHero());
    this.input.keyboard?.on('keydown-PLUS', () => this.zoomAt(this.scale.width / 2, this.scale.height / 2, this.cameras.main.zoom + 0.1));
    this.input.keyboard?.on('keydown-MINUS', () => this.zoomAt(this.scale.width / 2, this.scale.height / 2, this.cameras.main.zoom - 0.1));
    this.input.keyboard?.on('keydown-SPACE', () => this.startWave());
    this.input.keyboard?.on('keydown-C', () => this.scene.restart());
    if (compact) this.createTouchControls();

    this.redrawTiles();
    this.updateHud();
  }

  update(_: number, deltaMs: number) {
    const previousHeroes = [...this.heroes];
    const previousRats = [...this.rats];
    const state = this.toSimulationState();
    const events = updateSimulation(state, deltaMs / 1000);

    this.phase = state.phase;
    this.heartHp = state.heartHp;
    this.heroesScheduled = state.heroesScheduled;
    this.heroesSpawnedThisWave = state.heroesSpawnedThisWave;
    this.heroes = state.heroes as Hero[];
    this.rats = state.creatures as Rat[];

    this.applySimulationEvents(events, previousHeroes, previousRats);
    this.updateHud();
  }
  private handlePointer(pointer: Phaser.Input.Pointer) {
    if (this.touchButtons.some(button => button.getBounds().contains(pointer.x, pointer.y))) return;
    if (this.mode === 'pan') {
      this.panCamera(pointer);
      return;
    }

    const world = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
    const tile = this.screenToTile(world.x, world.y);
    if (!this.inBounds(tile.row, tile.col)) return;
    if (this.mode === 'dig') {
      const key = `${tile.row},${tile.col}`;
      if (key !== this.lastDugKey) { this.digAt(tile.row, tile.col); this.lastDugKey = key; }
    } else if (this.mode === 'rat') {
      this.placeRat(tile.row, tile.col);
    } else if (this.mode === 'guard') {
      this.placeGuardZoneAt(tile.row, tile.col);
    } else if (this.mode === 'trap') {
      this.placeTrapAt(tile.row, tile.col, 'spike-trap');
    } else {
      this.placeRoomAt(tile.row, tile.col, this.mode as RoomKind);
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

  private startWave() {
    if (this.phase === 'game-over') return;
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
    const roomRumor = calculateRoomWaveRumor(this.rooms);
    if (roomRumor > 0) this.resources.rumor += roomRumor;
    this.phase = 'wave-active';
    const resetResult = resetTrapsForWave(this.traps, this.resources);
    this.heroesSpawnedThisWave = 0;
    const treasuryCount = getRoomCounts(this.rooms).treasury;
    const plan = createWavePlan(this.wave, this.resources.rumor, treasuryCount);
    this.heroesScheduled = plan.heroesToSpawn;
    for (let i = 0; i < plan.heroesToSpawn; i += 1) {
      this.time.delayedCall(i * balance.wave.spawnIntervalMs, () => this.spawnHero(true, plan.heroKinds[i]));
    }
    const thiefCount = plan.heroKinds.filter(kind => kind === 'thief').length;
    const trapResetNote = resetResult.rearmed > 0 || resetResult.skipped > 0
      ? ` Trap reset: ${resetResult.rearmed} rearmed for ${resetResult.spent.materials} materials${resetResult.skipped > 0 ? `, ${resetResult.skipped} still empty` : ''}.`
      : '';
    this.message = (thiefCount > 0
      ? `Wave ${this.wave}: ${plan.heroesToSpawn} heroes. Treasury attracted a thief — stop them before they reach the entry.`
      : `Wave ${this.wave}: ${plan.heroesToSpawn} heroes heard the cellar contains the First Turnip.`) + trapResetNote;
  }

  private spawnHero(fromWave = false, kind: HeroKind = 'fighter') {
    if (this.phase === 'game-over') return;
    const objective = this.getHeroObjective(kind);
    const path = findPath(this.tiles, HERO_ENTRY.row, HERO_ENTRY.col, objective.row, objective.col);
    if (path.length === 0) {
      this.resources.rumor += 1;
      this.message = kind === 'thief'
        ? 'No known route to the Treasury. The thief spreads rumors about impossible wealth anyway.'
        : 'No known route to the turnip box. The heroes argue outside; rumor still rises.';
      if (fromWave) this.heroesScheduled = this.heroesSpawnedThisWave;
      return;
    }
    if (fromWave) this.heroesSpawnedThisWave += 1;
    const pos = this.tileToScreen(HERO_ENTRY.row, HERO_ENTRY.col);
    const definition = heroDefinitions[kind];
    const spriteColor = definition.presentation.color;
    const strokeColor = definition.presentation.strokeColor ?? 0xffffff;
    const sprite = this.add.circle(pos.x, pos.y - 12, 8, spriteColor, 1).setStrokeStyle(2, strokeColor).setDepth(tileDepth(HERO_ENTRY, 2000));
    this.uiCamera.ignore(sprite);
    this.heroes.push({
      id: `hero-${this.nextHeroId}`,
      kind,
      row: HERO_ENTRY.row,
      col: HERO_ENTRY.col,
      hp: definition.hp + this.wave * definition.hpPerWave,
      progress: 0,
      objective,
      path,
      sprite,
    });
    this.nextHeroId += 1;
    this.redrawTiles();
  }

  private getHeroObjective(kind: HeroKind): GridPoint {
    if (kind === 'thief') return getNearestReachableTreasuryTarget(this.tiles, this.rooms) ?? HEART;
    return HEART;
  }

  private digAt(row: number, col: number, free = false) {
    if (this.phase === 'game-over') return;
    if (digTile(this.tiles, this.resources, row, col, free)) {
      this.redrawTiles();
    }
  }

  private placeRat(row: number, col: number) {
    if (this.phase === 'game-over') return;
    if (!canPlaceRat(this.rats.length, this.rooms)) {
      this.message = `Need more lair space. Rats: ${this.rats.length}/${getRatCapacity(this.rooms)}.`;
      return;
    }
    const ratDefinition = creatureDefinitions.rat;
    if (!this.inBounds(row, col) || this.tiles[row][col].kind === 'rock' || this.resources.loot < (ratDefinition.cost.loot ?? 0)) return;
    if (this.rats.some(rat => rat.row === row && rat.col === col)) return;
    const home = getGuardZoneForPoint(this.guardZones, { row, col }) ?? getNearestGuardZone(this.guardZones, { row, col }) ?? undefined;
    const pos = this.tileToScreen(row, col);
    const sprite = this.add.circle(pos.x, pos.y - 10, 9, ratDefinition.presentation.color, 1)
      .setStrokeStyle(2, ratDefinition.presentation.strokeColor ?? 0xffffff)
      .setDepth(tileDepth({ row, col }, 2500));
    this.tweens.add({ targets: sprite, scale: 1.12, duration: 720, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.uiCamera.ignore(sprite);
    this.rats.push({ id: `rat-${this.nextRatId}`, kind: 'rat', row, col, hp: ratDefinition.hp, cooldown: 0, home, sprite });
    this.nextRatId += 1;
    this.resources.loot -= ratDefinition.cost.loot ?? 0;
    this.message = home
      ? `Rat stationed for guard zone ${home.row},${home.col}. It will respond inside that territory.`
      : 'Rat stationed. It will fight autonomously if heroes pass nearby.';
  }

  private placeGuardZoneAt(row: number, col: number) {
    if (this.phase === 'game-over') return;
    if (placeGuardZone(this.guardZones, this.tiles, this.resources, row, col)) {
      this.redrawTiles();
      this.message = `Guard zone built. -${GUARD_ZONE_MATERIAL_COST} materials. Rats stationed nearby will defend its radius.`;
    } else {
      this.message = `Guard zones need a dug empty tile and ${GUARD_ZONE_MATERIAL_COST} materials.`;
    }
  }

  private placeTrapAt(row: number, col: number, kind: TrapKind) {
    if (this.phase === 'game-over') return;
    const definition = trapDefinitions[kind];
    if (placeTrap(this.traps, this.tiles, this.resources, row, col, kind)) {
      this.redrawTiles();
      this.message = `${definition.label} armed. -${definition.materialCost} materials. Triggers once, then costs ${definition.resetCost?.materials ?? 0} materials to rearm at wave start.`;
    } else {
      this.message = `${definition.label} needs a dug empty tile, no existing trap, and ${definition.materialCost} materials.`;
    }
  }

  private placeRoomAt(row: number, col: number, kind: RoomKind) {
    if (this.phase === 'game-over') return;
    const cost = ROOM_MATERIAL_COST[kind];
    const label = roomDefinitions[kind].label;
    if (placeRoom(this.rooms, this.tiles, this.resources, row, col, kind)) {
      this.redrawTiles();
      this.message = `${label} tile built. -${cost} materials.`;
    } else {
      this.message = `${label} needs a dug empty tile and ${cost} materials.`;
    }
  }

  private toSimulationState(): GameState {
    return {
      tiles: this.tiles,
      rooms: this.rooms,
      traps: this.traps,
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

  private applySimulationEvents(events: SimEvent[], previousHeroes: Hero[], previousRats: Rat[]) {
    for (const event of events) {
      if (event.type === 'creature-moved') {
        const rat = previousRats.find(item => item.id === event.creatureId);
        if (rat) {
          this.tweenEntityToTile(rat.sprite, event.to.row, event.to.col, -10);
          this.showAlert(event.to.row, event.to.col, '!');
        }
      } else if (event.type === 'hero-moved') {
        const hero = previousHeroes.find(item => item.id === event.heroId);
        if (hero) this.tweenEntityToTile(hero.sprite, event.to.row, event.to.col, -11);
        this.drawPathPreview();
      } else if (event.type === 'hero-defeated') {
        const hero = previousHeroes.find(item => item.id === event.heroId);
        hero?.sprite.destroy();
        this.message = event.cause === trapDefinitions['spike-trap'].label
          ? `Hero defeated by ${event.cause}. No loot recovered from the trap.`
          : `Hero defeated by ${event.cause}. +3 loot, +2 rumor.`;
      } else if (event.type === 'trap-triggered') {
        this.showAlert(event.at.row, event.at.col, `-${event.damage}`);
        this.cameras.main.shake(50, 0.002);
        this.redrawTiles();
      } else if (event.type === 'loot-stolen') {
        const hero = previousHeroes.find(item => item.id === event.heroId);
        hero?.sprite.setFillStyle(0xffd86b, 1).setStrokeStyle(3, 0xffffff);
        if (event.amount > 0) this.showAlert(event.from.row, event.from.col, `-${event.amount}`);
        else this.showAlert(event.from.row, event.from.col, '0');
        this.message = event.amount > 0
          ? `Thief stole ${event.amount} Loot — intercept them before they escape.`
          : 'Thief found no Loot, but still runs back to spread the story.';
        this.drawPathPreview();
      } else if (event.type === 'hero-escaped') {
        const hero = previousHeroes.find(item => item.id === event.heroId);
        hero?.sprite.destroy();
        this.message = event.stolenLoot > 0
          ? `A thief escaped with ${event.stolenLoot} loot. Rumor rises.`
          : 'A thief escaped empty-handed but spread the story. Rumor rises.';
      } else if (event.type === 'creature-lost') {
        const rat = previousRats.find(item => item.id === event.creatureId);
        rat?.sprite.destroy();
        this.message = 'A rat died heroically, which is probably not a sentence the farmer expected.';
      } else if (event.type === 'heart-damaged') {
        this.cameras.main.shake(80, 0.004);
      } else if (event.type === 'game-over') {
        this.message = 'The turnip box is smashed. The heroes are confused but victorious. Press C or RESET.';
      } else if (event.type === 'message') {
        this.message = event.text;
      }
    }
  }

  private redrawTiles() {
    if (!this.tileGraphics) return;
    this.tileGraphics.clear();
    this.clearTileSprites();
    const previewPath = findPath(this.tiles, HERO_ENTRY.row, HERO_ENTRY.col, HEART.row, HEART.col);
    const previewPathTiles = new Set(previewPath.map(point => `${point.row},${point.col}`));
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const tile = this.tiles[row][col];
        const pos = this.tileToScreen(row, col);
        const tilePresentation = tileDefinitions[tile.kind].presentation;
        const color = tilePresentation.color;
        const outline = tilePresentation.strokeColor ?? 0xffffff;
        const isPreviewPath = previewPathTiles.has(`${row},${col}`);
        this.tileGraphics.fillStyle(color, 1).lineStyle(1, outline, 0.75);
        this.drawDiamond(this.tileGraphics, pos.x, pos.y, TILE_W, TILE_H);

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

        const trap = this.traps[row]?.[col];
        if (trap) {
          const trapDefinition = trapDefinitions[trap.kind];
          this.tileGraphics.fillStyle(trapDefinition.presentation.color, trap.usesRemaining > 0 ? 0.76 : 0.28)
            .lineStyle(2, trapDefinition.presentation.strokeColor ?? 0xffffff, trap.usesRemaining > 0 ? 0.95 : 0.4);
          this.drawDiamond(this.tileGraphics, pos.x, pos.y - 1, TILE_W * 0.36, TILE_H * 0.36);
          this.tileGraphics.lineStyle(2, trapDefinition.presentation.strokeColor ?? 0xffffff, trap.usesRemaining > 0 ? 0.95 : 0.35)
            .lineBetween(pos.x - 8, pos.y + 1, pos.x, pos.y - 8)
            .lineBetween(pos.x, pos.y - 8, pos.x + 8, pos.y + 1);
        }
      }
    }
    this.drawPathPreview();
  }

  private clearTileSprites() {
    for (const sprite of this.tileSprites) sprite.destroy();
    this.tileSprites = [];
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

    const escapingThieves = this.heroes.filter(hero => hero.kind === 'thief' && hero.escaping);
    for (const thief of escapingThieves) {
      const escapePath = findPath(this.tiles, thief.row, thief.col, HERO_ENTRY.row, HERO_ENTRY.col);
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
    const summary = `Def:${this.stats.heroesDefeated} Rats:${this.stats.ratsLost} Surv:${this.stats.wavesSurvived}`;
    const rooms = getRoomCounts(this.rooms);
    const guardZoneCount = this.guardZones.flat().filter(Boolean).length;
    const trapCount = this.traps.flat().filter(Boolean).length;
    const armedTrapCount = this.traps.flat().filter(trap => trap && trap.usesRemaining > 0).length;
    const ratCapacity = getRatCapacity(this.rooms);
    const roomSummary = `T:${rooms.treasury} Lair:${rooms.lair} G:${guardZoneCount} Spike:${armedTrapCount}/${trapCount} Rats:${this.rats.length}/${ratCapacity}`;
    const compactPhase = this.phase === 'wave-active' ? 'WAVE' : this.phase === 'wave-complete' ? 'DONE' : this.phase === 'game-over' ? 'OVER' : 'PREP';
    const lines = this.isCompact()
      ? [
          `AO ${compactPhase} ${this.mode.toUpperCase()}  L:${this.resources.loot} M:${this.resources.materials} R:${this.resources.rumor} Box:${this.heartHp} W:${this.wave}`,
          `${roomSummary}  ${summary}`,
        ]
      : [
          'Accidental Overlord — greybox',
          `Phase: ${this.phase}   Mode: ${this.mode.toUpperCase()}   ${resourceLabels.loot}: ${this.resources.loot}   ${resourceLabels.materials}: ${this.resources.materials}   ${resourceLabels.rumor}: ${this.resources.rumor}   ${resourceLabels.turnipBox}: ${this.heartHp}   Wave: ${this.wave}`,
          `${roomSummary}   ${summary}   Loot gained: ${this.stats.lootGained}   Materials gained: ${this.stats.materialsGained}`,
          'D: dig   R: rat   G: guard   S: spike trap   T: treasury   L: lair   P: pan   Wheel/+/-: zoom   SPACE: wave   H: hero   C: reset',
        ];
    this.hud.setText(lines);
    this.banner.setText(this.message);
  }

  private setMode(mode: Mode) {
    this.mode = mode;
    this.panPointer = undefined;
    this.message = mode === 'dig'
      ? 'Dig mode: tap/drag rock to carve corridors.'
      : mode === 'rat'
        ? `Rat mode: tap dug tiles to station rats (${creatureDefinitions.rat.cost.loot ?? 0} loot). Capacity ${this.rats.length}/${getRatCapacity(this.rooms)}.`
        : mode === 'pan'
          ? 'Pan mode: drag the map. Pinch or mouse wheel to zoom.'
          : mode === 'trap'
            ? `Spike trap mode: tap dug tiles to arm traps (${trapDefinitions['spike-trap'].materialCost} materials, ${trapDefinitions['spike-trap'].resetCost?.materials ?? 0} to rearm after firing).`
            : mode === 'guard'
            ? `Guard mode: tap dug tiles to define rat territory (${GUARD_ZONE_MATERIAL_COST} materials).`
            : mode === 'treasury'
              ? `Treasury mode: tap dug tiles to build wealth storage (${roomDefinitions.treasury.materialCost} materials). Adds rumor at wave start.`
              : `Lair mode: tap dug tiles to build rat capacity (${roomDefinitions.lair.materialCost} materials).`;
    this.updateTouchButtons();
  }

  private createTouchControls() {
    const labels: Array<[string, () => void]> = [
      ['DIG', () => this.setMode('dig')],
      ['RAT', () => this.setMode('rat')],
      ['TRAP', () => this.setMode('trap')],
      ['GUARD', () => this.setMode('guard')],
      ['ROOM', () => this.setMode(this.mode === 'treasury' ? 'lair' : 'treasury')],
      ['PAN', () => this.setMode('pan')],
      ['WAVE', () => this.startWave()],
      ['RESET', () => this.scene.restart()],
    ];
    const buttonWidth = Math.floor((this.uiWidth() - 20) / labels.length);
    labels.forEach(([label, action], index) => {
      const button = this.add.text(10 + index * buttonWidth, this.scale.height - 58, label, {
        fontFamily: 'monospace',
        fontSize: labels.length > 6 ? '10px' : '12px',
        color: '#f5e6c8',
        backgroundColor: '#352735dd',
        padding: { x: labels.length > 6 ? 4 : 8, y: 10 },
        align: 'center',
        fixedWidth: buttonWidth - 4,
      }).setScrollFactor(0).setDepth(10_001).setInteractive({ useHandCursor: true });
      this.cameras.main.ignore(button);
      button.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event.stopPropagation();
        action();
      });
      this.touchButtons.push(button);
    });
    this.updateTouchButtons();
  }

  private updateTouchButtons() {
    for (const button of this.touchButtons) {
      const active = button.text === this.mode.toUpperCase()
        || (button.text === 'ROOM' && (this.mode === 'treasury' || this.mode === 'lair'))
        || (button.text === 'TRAP' && this.mode === 'trap')
        || (button.text === 'GUARD' && this.mode === 'guard');
      button.setStyle({ backgroundColor: active ? '#6b4d35ee' : '#352735dd' });
    }
  }

  private uiWidth() {
    const measured = document.documentElement.clientWidth || window.innerWidth || this.scale.width;
    return this.isCompact() ? Math.min(measured, 390) : measured;
  }

  private isCompact() {
    return this.scale.width < 700 || this.scale.height < 720;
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

  private positionEntity(sprite: Phaser.GameObjects.Arc, row: number, col: number, yOffset: number) {
    const pos = this.tileToScreen(row, col);
    sprite.setPosition(pos.x, pos.y + yOffset).setDepth(tileDepth({ row, col }, 2500));
  }

  private tweenEntityToTile(sprite: Phaser.GameObjects.Arc, row: number, col: number, yOffset: number) {
    const pos = this.tileToScreen(row, col);
    sprite.setDepth(tileDepth({ row, col }, 2500));
    this.tweens.add({ targets: sprite, x: pos.x, y: pos.y + yOffset, duration: 180, ease: 'Sine.easeOut' });
  }

  private pulse(sprite: Phaser.GameObjects.Arc, scale: number) {
    this.tweens.add({ targets: sprite, scale, duration: 90, yoyo: true, ease: 'Quad.easeOut' });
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
