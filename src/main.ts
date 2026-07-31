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
  createWavePlan,
  digTile,
  findPath,
  finishWave,
  getGuardZoneForPoint,
  getNearestGuardZone,
  markHeroDefeated,
  markRatLost,
  nextCameraZoomFromPinch,
  nextCameraZoomFromWheel,
  placeGuardZone,
  placeRoom,
  getRatCapacity,
  getRoomCounts,
  resourceLabels,
  type GridPoint,
  type GuardZone,
  type GuardZoneGrid,
  type Resources,
  type RoomGrid,
  type RoomKind,
  type RunStats,
} from './gameLogic';
import { balance } from './content/balance';
import { screenToTile as isoScreenToTile, tileDepth, tileToScreen as isoTileToScreen, type IsoConfig } from './iso/coordinates';
import { getNextStepToward, shouldCreatureReturnHome, shouldRatEngageHero } from './simulation/entityRules';
import './style.css';

type Mode = 'dig' | 'rat' | 'pan' | 'treasury' | 'lair' | 'guard';
type GamePhase = 'preparing' | 'wave-active' | 'wave-complete' | 'game-over';
type Rat = { row: number; col: number; hp: number; cooldown: number; home?: GuardZone; sprite: Phaser.GameObjects.Arc };
type Hero = { row: number; col: number; hp: number; progress: number; path: GridPoint[]; sprite: Phaser.GameObjects.Arc };

const TILE_W = 58;
const TILE_H = 30;

class GameScene extends Phaser.Scene {
  private tiles: Tile[][] = [];
  private rooms: RoomGrid = [];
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
    if (this.phase === 'game-over') {
      this.updateHud();
      return;
    }

    const dt = deltaMs / 1000;
    for (const rat of this.rats) {
      rat.cooldown = Math.max(0, rat.cooldown - dt);
      const target = this.heroes.find(hero => this.ratWillEngage(rat, hero));
      if (target && this.distance(rat.row, rat.col, target.row, target.col) > 1 && rat.cooldown === 0) {
        this.moveRatToward(rat, target);
        rat.cooldown = balance.rat.moveCooldown;
      } else if (target && rat.cooldown === 0) {
        target.hp -= balance.rat.damage;
        rat.cooldown = balance.rat.attackCooldown;
        this.pulse(rat.sprite, 1.35);
        if (target.hp <= 0) {
          this.resources.loot += 3;
          this.resources.rumor += 2;
          this.killHero(target, 'rat swarm');
        }
      } else if (!target && shouldCreatureReturnHome({ id: 'scene-rat', kind: 'rat', row: rat.row, col: rat.col, hp: rat.hp, cooldown: rat.cooldown, home: rat.home }) && rat.cooldown === 0) {
        this.moveRatToward(rat, rat.home!);
        rat.cooldown = balance.rat.attackCooldown;
      }
    }

    for (const hero of [...this.heroes]) {
      const nearbyRat = this.rats.find(rat => this.distance(rat.row, rat.col, hero.row, hero.col) <= 1);
      if (nearbyRat) {
        hero.progress += dt;
        if (hero.progress >= balance.hero.attackInterval) {
          hero.progress = 0;
          nearbyRat.hp -= balance.hero.attackDamage;
          this.pulse(hero.sprite, 1.35);
          if (nearbyRat.hp <= 0) this.killRat(nearbyRat);
        }
        continue;
      }

      if (hero.row === HEART.row && hero.col === HEART.col) {
        hero.progress += dt;
        if (hero.progress >= balance.hero.attackInterval) {
          hero.progress = 0;
          this.heartHp -= balance.hero.attackDamage;
          this.cameras.main.shake(80, 0.004);
          if (this.heartHp <= 0) {
            this.heartHp = 0;
            this.phase = 'game-over';
            this.heroesScheduled = this.heroesSpawnedThisWave;
            this.message = 'The turnip box is smashed. The heroes are confused but victorious. Press C or RESET.';
          }
        }
        continue;
      }

      hero.progress += dt * balance.hero.moveRate;
      if (hero.progress >= 1) {
        hero.progress = 0;
        hero.path = findPath(this.tiles, hero.row, hero.col, HEART.row, HEART.col);
        if (hero.path.length > 1) {
          const next = hero.path[1];
          hero.row = next.row;
          hero.col = next.col;
          this.positionEntity(hero.sprite, hero.row, hero.col, -11);
        } else {
          this.message = 'A hero is lost; your maze is doing actual work.';
        }
      }
    }

    this.checkWaveComplete();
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
    this.heroesSpawnedThisWave = 0;
    const plan = createWavePlan(this.wave, this.resources.rumor);
    this.heroesScheduled = plan.heroesToSpawn;
    for (let i = 0; i < plan.heroesToSpawn; i += 1) {
      this.time.delayedCall(i * balance.wave.spawnIntervalMs, () => this.spawnHero(true));
    }
    this.message = `Wave ${this.wave}: ${plan.heroesToSpawn} heroes heard the cellar contains the First Turnip.`;
  }

  private spawnHero(fromWave = false) {
    if (this.phase === 'game-over') return;
    const path = findPath(this.tiles, HERO_ENTRY.row, HERO_ENTRY.col, HEART.row, HEART.col);
    if (path.length === 0) {
      this.resources.rumor += 1;
      this.message = 'No known route to the turnip box. The heroes argue outside; rumor still rises.';
      if (fromWave) this.heroesScheduled = this.heroesSpawnedThisWave;
      return;
    }
    if (fromWave) this.heroesSpawnedThisWave += 1;
    const pos = this.tileToScreen(HERO_ENTRY.row, HERO_ENTRY.col);
    const sprite = this.add.circle(pos.x, pos.y - 12, 8, 0x6db7ff, 1).setStrokeStyle(2, 0xd7f0ff).setDepth(tileDepth(HERO_ENTRY, 2000));
    this.uiCamera.ignore(sprite);
    this.heroes.push({ row: HERO_ENTRY.row, col: HERO_ENTRY.col, hp: balance.hero.baseHp + this.wave * balance.hero.hpPerWave, progress: 0, path, sprite });
    this.redrawTiles();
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
    if (!this.inBounds(row, col) || this.tiles[row][col].kind === 'rock' || this.resources.loot < balance.rat.costLoot) return;
    if (this.rats.some(rat => rat.row === row && rat.col === col)) return;
    const home = getGuardZoneForPoint(this.guardZones, { row, col }) ?? getNearestGuardZone(this.guardZones, { row, col }) ?? undefined;
    const pos = this.tileToScreen(row, col);
    const sprite = this.add.circle(pos.x, pos.y - 10, 9, 0xc76dff, 1).setStrokeStyle(2, 0xf3d4ff).setDepth(tileDepth({ row, col }, 2500));
    this.uiCamera.ignore(sprite);
    this.rats.push({ row, col, hp: balance.rat.hp, cooldown: 0, home, sprite });
    this.resources.loot -= balance.rat.costLoot;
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

  private placeRoomAt(row: number, col: number, kind: RoomKind) {
    if (this.phase === 'game-over') return;
    const cost = ROOM_MATERIAL_COST[kind];
    if (placeRoom(this.rooms, this.tiles, this.resources, row, col, kind)) {
      this.redrawTiles();
      this.message = `${kind === 'treasury' ? 'Treasury' : 'Lair'} tile built. -${cost} materials.`;
    } else {
      this.message = `${kind === 'treasury' ? 'Treasury' : 'Lair'} needs a dug empty tile and ${cost} materials.`;
    }
  }

  private killHero(hero: Hero, cause: string) {
    this.heroes = this.heroes.filter(item => item !== hero);
    hero.sprite.destroy();
    markHeroDefeated(this.stats, 3);
    this.message = `Hero defeated by ${cause}. +3 loot, +2 rumor.`;
  }

  private killRat(rat: Rat) {
    this.rats = this.rats.filter(item => item !== rat);
    rat.sprite.destroy();
    markRatLost(this.stats);
    this.message = 'A rat died heroically, which is probably not a sentence the farmer expected.';
  }

  private checkWaveComplete() {
    if (this.phase !== 'wave-active') return;
    if (this.heroesSpawnedThisWave < this.heroesScheduled || this.heroes.length > 0) return;

    const result = finishWave(this.resources, this.stats, this.wave);
    if (result.completed) {
      this.phase = 'wave-complete';
      this.message = `${result.message} Press SPACE for the next wave.`;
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
        const color = tile.kind === 'heart' ? 0x7b4a35 : tile.kind === 'dug' ? 0x51402f : 0x24212f;
        const outline = tile.kind === 'heart' ? 0xffd08a : tile.kind === 'dug' ? 0x7c6447 : 0x393443;
        const isPreviewPath = previewPathTiles.has(`${row},${col}`);
        this.tileGraphics.fillStyle(color, 1).lineStyle(1, outline, 0.75);
        this.drawDiamond(this.tileGraphics, pos.x, pos.y, TILE_W, TILE_H);

        if (tile.kind === 'rock' && (row * 7 + col * 11) % 5 === 0) {
          this.addTileSprite('oga-rocks', row, col, -4, 0.72, 80, 0.78);
        }
        if (tile.kind === 'dug' && !isPreviewPath && (row * 3 + col * 5) % 4 === 0) {
          this.addTileSprite('oga-dug-hole', row, col, -2, 0.68, 82, 0.7);
        }
        if (tile.kind === 'heart') {
          this.addTileSprite('oga-turnip-box', row, col, -12, 1.05, 180);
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
          const roomColor = room === 'treasury' ? 0xd9a441 : 0x6bb36b;
          const roomOutline = room === 'treasury' ? 0xffe0a3 : 0xb5f0a4;
          this.tileGraphics.fillStyle(roomColor, 0.5).lineStyle(2, roomOutline, 0.9);
          this.drawDiamond(this.tileGraphics, pos.x, pos.y - 2, TILE_W * 0.62, TILE_H * 0.62);
          this.addTileSprite(room === 'treasury' ? 'oga-treasury' : 'oga-lair', row, col, -12, 1, 160);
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
    if (path.length < 2) return;
    this.pathGraphics.lineStyle(2, 0x6db7ff, 0.44);
    this.pathGraphics.beginPath();
    path.forEach((point, index) => {
      const pos = this.tileToScreen(point.row, point.col);
      if (index === 0) this.pathGraphics.moveTo(pos.x, pos.y - 3);
      else this.pathGraphics.lineTo(pos.x, pos.y - 3);
    });
    this.pathGraphics.strokePath();
    for (const point of path) {
      const pos = this.tileToScreen(point.row, point.col);
      this.pathGraphics.fillStyle(0x6db7ff, 0.34).fillCircle(pos.x, pos.y - 3, 2.4);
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
    const ratCapacity = getRatCapacity(this.rooms);
    const roomSummary = `T:${rooms.treasury} Lair:${rooms.lair} G:${guardZoneCount} Rats:${this.rats.length}/${ratCapacity}`;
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
          'D: dig   R: rat   G: guard   T: treasury   L: lair   P: pan   Wheel/+/-: zoom   SPACE: wave   H: hero   C: reset',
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
        ? `Rat mode: tap dug tiles to station rats (${balance.rat.costLoot} loot). Capacity ${this.rats.length}/${getRatCapacity(this.rooms)}.`
        : mode === 'pan'
          ? 'Pan mode: drag the map. Pinch or mouse wheel to zoom.'
          : mode === 'guard'
            ? `Guard mode: tap dug tiles to define rat territory (${GUARD_ZONE_MATERIAL_COST} materials).`
            : mode === 'treasury'
              ? `Treasury mode: tap dug tiles to build wealth storage (${ROOM_MATERIAL_COST.treasury} materials). Adds rumor at wave start.`
              : `Lair mode: tap dug tiles to build rat capacity (${ROOM_MATERIAL_COST.lair} materials).`;
    this.updateTouchButtons();
  }

  private createTouchControls() {
    const labels: Array<[string, () => void]> = [
      ['DIG', () => this.setMode('dig')],
      ['RAT', () => this.setMode('rat')],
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

  private pulse(sprite: Phaser.GameObjects.Arc, scale: number) {
    this.tweens.add({ targets: sprite, scale, duration: 90, yoyo: true, ease: 'Quad.easeOut' });
  }

  private ratWillEngage(rat: Rat, hero: Hero) {
    return shouldRatEngageHero(
      { id: 'scene-rat', kind: 'rat', row: rat.row, col: rat.col, hp: rat.hp, cooldown: rat.cooldown, home: rat.home },
      { id: 'scene-hero', kind: 'fighter', row: hero.row, col: hero.col, hp: hero.hp, progress: hero.progress, objective: HEART },
    );
  }

  private moveRatToward(rat: Rat, target: GridPoint) {
    const next = getNextStepToward(this.tiles, rat, target);
    if (!next) return;
    if (this.rats.some(other => other !== rat && other.row === next.row && other.col === next.col)) return;
    rat.row = next.row;
    rat.col = next.col;
    this.positionEntity(rat.sprite, rat.row, rat.col, -10);
  }

  private distance(aRow: number, aCol: number, bRow: number, bCol: number) {
    return Math.abs(aRow - bRow) + Math.abs(aCol - bCol);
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
