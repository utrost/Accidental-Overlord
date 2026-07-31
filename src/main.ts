import Phaser from 'phaser';
import './style.css';

type TileKind = 'rock' | 'dug' | 'heart';
type Mode = 'dig' | 'rat';
type Tile = { row: number; col: number; kind: TileKind };
type Rat = { row: number; col: number; hp: number; cooldown: number; sprite: Phaser.GameObjects.Arc };
type Hero = { row: number; col: number; hp: number; progress: number; path: Phaser.Math.Vector2[]; sprite: Phaser.GameObjects.Arc };

const ROWS = 20;
const COLS = 20;
const TILE_W = 58;
const TILE_H = 30;
const HEART = new Phaser.Math.Vector2(10, 10);

class GameScene extends Phaser.Scene {
  private tiles: Tile[][] = [];
  private tileGraphics!: Phaser.GameObjects.Graphics;
  private hud!: Phaser.GameObjects.Text;
  private banner!: Phaser.GameObjects.Text;
  private touchButtons: Phaser.GameObjects.Text[] = [];
  private mode: Mode = 'dig';
  private rats: Rat[] = [];
  private heroes: Hero[] = [];
  private gold = 18;
  private greed = 0;
  private wave = 0;
  private heartHp = 20;
  private lastDugKey = '';
  private message = 'Dig a path, place rats, then press SPACE.';

  create() {
    this.cameras.main.setBackgroundColor('#151018');
    this.tileGraphics = this.add.graphics();

    for (let row = 0; row < ROWS; row += 1) {
      const line: Tile[] = [];
      for (let col = 0; col < COLS; col += 1) line.push({ row, col, kind: 'rock' });
      this.tiles.push(line);
    }

    this.digAt(HEART.x, HEART.y, true);
    this.tiles[HEART.x][HEART.y].kind = 'heart';
    for (const [row, col] of [[10, 9], [10, 8], [9, 10], [11, 10], [0, 0]]) this.digAt(row, col, true);

    const compact = this.isCompact();
    this.hud = this.add.text(10, 10, '', {
      fontFamily: 'monospace', fontSize: compact ? '12px' : '16px', color: '#f5e6c8',
      backgroundColor: '#241a20cc', padding: { x: compact ? 8 : 12, y: compact ? 7 : 10 },
      wordWrap: { width: compact ? this.scale.width - 20 : 720 },
    }).setScrollFactor(0).setDepth(10_000);
    this.banner = this.add.text(10, compact ? 88 : 120, '', {
      fontFamily: 'monospace', fontSize: compact ? '12px' : '14px', color: '#dbc392',
      backgroundColor: '#241a20aa', padding: { x: compact ? 8 : 12, y: compact ? 6 : 8 },
      wordWrap: { width: compact ? this.scale.width - 20 : 560 },
    }).setScrollFactor(0).setDepth(10_000);

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => this.handlePointer(pointer));
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => { if (pointer.isDown) this.handlePointer(pointer); });
    this.input.on('pointerup', () => { this.lastDugKey = ''; });
    this.input.keyboard?.on('keydown-D', () => this.setMode('dig'));
    this.input.keyboard?.on('keydown-R', () => this.setMode('rat'));
    this.input.keyboard?.on('keydown-H', () => this.spawnHero());
    this.input.keyboard?.on('keydown-SPACE', () => this.startWave());
    this.input.keyboard?.on('keydown-C', () => this.scene.restart());
    if (compact) this.createTouchControls();

    this.redrawTiles();
    this.updateHud();
  }

  update(_: number, deltaMs: number) {
    const dt = deltaMs / 1000;
    for (const rat of this.rats) {
      rat.cooldown = Math.max(0, rat.cooldown - dt);
      const target = this.heroes.find(hero => this.distance(rat.row, rat.col, hero.row, hero.col) <= 1);
      if (target && rat.cooldown === 0) {
        target.hp -= 2;
        rat.cooldown = 0.7;
        this.pulse(rat.sprite, 1.35);
        if (target.hp <= 0) {
          this.gold += 3;
          this.greed += 2;
          this.killHero(target, 'rat swarm');
        }
      }
    }

    for (const hero of [...this.heroes]) {
      const nearbyRat = this.rats.find(rat => this.distance(rat.row, rat.col, hero.row, hero.col) <= 1);
      if (nearbyRat) {
        hero.progress += dt;
        if (hero.progress >= 0.8) {
          hero.progress = 0;
          nearbyRat.hp -= 1;
          this.pulse(hero.sprite, 1.35);
          if (nearbyRat.hp <= 0) this.killRat(nearbyRat);
        }
        continue;
      }

      if (hero.row === HEART.x && hero.col === HEART.y) {
        hero.progress += dt;
        if (hero.progress >= 0.8) {
          hero.progress = 0;
          this.heartHp -= 1;
          this.cameras.main.shake(80, 0.004);
          if (this.heartHp <= 0) this.message = 'The turnip box is smashed. The heroes are confused but victorious. Press C to reset.';
        }
        continue;
      }

      hero.progress += dt * 1.65;
      if (hero.progress >= 1) {
        hero.progress = 0;
        hero.path = this.findPath(hero.row, hero.col, HEART.x, HEART.y);
        if (hero.path.length > 1) {
          const next = hero.path[1];
          hero.row = next.x;
          hero.col = next.y;
          this.positionEntity(hero.sprite, hero.row, hero.col, -11);
        } else {
          this.message = 'A hero is lost; your maze is doing actual work.';
        }
      }
    }

    this.updateHud();
  }

  private handlePointer(pointer: Phaser.Input.Pointer) {
    if (this.touchButtons.some(button => button.getBounds().contains(pointer.x, pointer.y))) return;
    const world = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
    const tile = this.screenToTile(world.x, world.y);
    if (!this.inBounds(tile.row, tile.col)) return;
    if (this.mode === 'dig') {
      const key = `${tile.row},${tile.col}`;
      if (key !== this.lastDugKey) { this.digAt(tile.row, tile.col); this.lastDugKey = key; }
    } else this.placeRat(tile.row, tile.col);
  }

  private startWave() {
    this.wave += 1;
    const count = Math.min(2 + this.wave + Math.floor(this.greed / 5), 10);
    for (let i = 0; i < count; i += 1) this.time.delayedCall(i * 650, () => this.spawnHero());
    this.message = `Wave ${this.wave}: ${count} heroes heard the cellar contains the First Turnip.`;
  }

  private spawnHero() {
    const entries = [new Phaser.Math.Vector2(0, 0), new Phaser.Math.Vector2(0, COLS - 1), new Phaser.Math.Vector2(ROWS - 1, 0), new Phaser.Math.Vector2(ROWS - 1, COLS - 1)];
    let best = entries[0];
    let bestPath: Phaser.Math.Vector2[] = [];
    for (const entry of entries) {
      this.digAt(entry.x, entry.y, true);
      const path = this.findPath(entry.x, entry.y, HEART.x, HEART.y);
      if (path.length > bestPath.length) { best = entry; bestPath = path; }
    }
    const pos = this.tileToScreen(best.x, best.y);
    const sprite = this.add.circle(pos.x, pos.y - 12, 8, 0x6db7ff, 1).setStrokeStyle(2, 0xd7f0ff).setDepth(best.x + best.y + 2000);
    this.heroes.push({ row: best.x, col: best.y, hp: 6 + this.wave, progress: 0, path: bestPath, sprite });
    this.redrawTiles();
  }

  private digAt(row: number, col: number, free = false) {
    if (!this.inBounds(row, col)) return;
    const tile = this.tiles[row][col];
    if (tile.kind === 'rock' && (free || this.gold > 0)) {
      tile.kind = 'dug';
      if (!free) { this.gold -= 1; this.greed += 1; }
      this.redrawTiles();
    }
  }

  private placeRat(row: number, col: number) {
    if (!this.inBounds(row, col) || this.tiles[row][col].kind === 'rock' || this.gold < 2) return;
    if (this.rats.some(rat => rat.row === row && rat.col === col)) return;
    const pos = this.tileToScreen(row, col);
    const sprite = this.add.circle(pos.x, pos.y - 10, 9, 0xc76dff, 1).setStrokeStyle(2, 0xf3d4ff).setDepth(row + col + 2500);
    this.rats.push({ row, col, hp: 5, cooldown: 0, sprite });
    this.gold -= 2;
    this.message = 'Rat stationed. It will fight autonomously if heroes pass nearby.';
  }

  private killHero(hero: Hero, cause: string) {
    this.heroes = this.heroes.filter(item => item !== hero);
    hero.sprite.destroy();
    this.message = `Hero defeated by ${cause}. +3 gold, +2 greed.`;
  }

  private killRat(rat: Rat) {
    this.rats = this.rats.filter(item => item !== rat);
    rat.sprite.destroy();
    this.message = 'A rat died heroically, which is probably not a sentence the farmer expected.';
  }

  private findPath(startRow: number, startCol: number, goalRow: number, goalCol: number): Phaser.Math.Vector2[] {
    const start = `${startRow},${startCol}`;
    const goal = `${goalRow},${goalCol}`;
    const queue = [start];
    const cameFrom = new Map<string, string | null>([[start, null]]);
    while (queue.length > 0) {
      const current = queue.shift()!;
      if (current === goal) break;
      const [row, col] = current.split(',').map(Number);
      for (const [nr, nc] of [[row - 1, col], [row + 1, col], [row, col - 1], [row, col + 1]]) {
        const key = `${nr},${nc}`;
        if (!this.inBounds(nr, nc) || cameFrom.has(key) || this.tiles[nr][nc].kind === 'rock') continue;
        cameFrom.set(key, current);
        queue.push(key);
      }
    }
    if (!cameFrom.has(goal)) return [];
    const path: Phaser.Math.Vector2[] = [];
    let current: string | null = goal;
    while (current) {
      const [row, col] = current.split(',').map(Number);
      path.push(new Phaser.Math.Vector2(row, col));
      current = cameFrom.get(current) ?? null;
    }
    return path.reverse();
  }

  private redrawTiles() {
    if (!this.tileGraphics) return;
    this.tileGraphics.clear();
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const tile = this.tiles[row][col];
        const pos = this.tileToScreen(row, col);
        const color = tile.kind === 'heart' ? 0xb53d4a : tile.kind === 'dug' ? 0x574235 : 0x2a2530;
        const outline = tile.kind === 'heart' ? 0xffd08a : tile.kind === 'dug' ? 0x8a694d : 0x41394a;
        this.tileGraphics.fillStyle(color, 1).lineStyle(1, outline, 0.75);
        this.drawDiamond(this.tileGraphics, pos.x, pos.y, TILE_W, TILE_H);
      }
    }
  }

  private updateHud() {
    const lines = this.isCompact()
      ? [
          `AO greybox  ${this.mode.toUpperCase()}  G:${this.gold}  Gr:${this.greed}  Box:${this.heartHp}  W:${this.wave}`,
          'Tap buttons below. Drag map to dig/place.',
        ]
      : [
          'Accidental Overlord — greybox',
          `Mode: ${this.mode.toUpperCase()}   Gold: ${this.gold}   Greed: ${this.greed}   Turnip Box: ${this.heartHp}   Wave: ${this.wave}`,
          'D: dig   R: rat   SPACE: wave   H: single hero   C: reset',
        ];
    this.hud.setText(lines);
    this.banner.setText(this.message);
  }

  private setMode(mode: Mode) {
    this.mode = mode;
    this.message = mode === 'dig'
      ? 'Dig mode: tap/drag rock to carve corridors.'
      : 'Rat mode: tap dug tiles to station rats (2 gold).';
    this.updateTouchButtons();
  }

  private createTouchControls() {
    const labels: Array<[string, () => void]> = [
      ['DIG', () => this.setMode('dig')],
      ['RAT', () => this.setMode('rat')],
      ['WAVE', () => this.startWave()],
      ['HERO', () => this.spawnHero()],
      ['RESET', () => this.scene.restart()],
    ];
    const buttonWidth = Math.max(58, Math.floor((this.scale.width - 24) / labels.length));
    labels.forEach(([label, action], index) => {
      const button = this.add.text(10 + index * buttonWidth, this.scale.height - 58, label, {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#f5e6c8',
        backgroundColor: '#352735dd',
        padding: { x: 8, y: 10 },
        align: 'center',
        fixedWidth: buttonWidth - 4,
      }).setScrollFactor(0).setDepth(10_001).setInteractive({ useHandCursor: true });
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
      const active = button.text === this.mode.toUpperCase();
      button.setStyle({ backgroundColor: active ? '#6b4d35ee' : '#352735dd' });
    }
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
    const originX = this.scale.width / 2;
    const originY = 88;
    return new Phaser.Math.Vector2(originX + (col - row) * (TILE_W / 2), originY + (col + row) * (TILE_H / 2));
  }

  private screenToTile(x: number, y: number) {
    const originX = this.scale.width / 2;
    const originY = 88;
    const dx = x - originX;
    const dy = y - originY;
    const col = Math.round((dy / (TILE_H / 2) + dx / (TILE_W / 2)) / 2);
    const row = Math.round((dy / (TILE_H / 2) - dx / (TILE_W / 2)) / 2);
    return { row, col };
  }

  private positionEntity(sprite: Phaser.GameObjects.Arc, row: number, col: number, yOffset: number) {
    const pos = this.tileToScreen(row, col);
    sprite.setPosition(pos.x, pos.y + yOffset).setDepth(row + col + 2500);
  }

  private pulse(sprite: Phaser.GameObjects.Arc, scale: number) {
    this.tweens.add({ targets: sprite, scale, duration: 90, yoyo: true, ease: 'Quad.easeOut' });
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
