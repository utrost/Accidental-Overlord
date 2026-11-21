import Phaser from 'phaser';
import { survivalGoal } from '../simulation/extendedSurvival';
import type { GameState } from '../simulation/state';
import type { MissionDefinition } from '../simulation/missions';
import type { HudMode } from '../ui/hudView';
import { createCellarHudView } from '../ui/cellarHudView';
import { interfaceTheme } from '../ui/interfaceTheme';
import type { CombatPlayback } from './playbackClock';

/** A bounded UI container; its complete panel bounds consume map input. */
export class CellarHud extends Phaser.GameObjects.Container {
  private panel: Phaser.GameObjects.Graphics;
  private title: Phaser.GameObjects.Text;
  private mission: Phaser.GameObjects.Text;
  private progress: Phaser.GameObjects.Text;
  private detail: Phaser.GameObjects.Text;
  private goal: Phaser.GameObjects.Text;
  private labels: Phaser.GameObjects.Text[] = [];
  private values: Phaser.GameObjects.Text[] = [];
  private lastKey = '';
  text = '';

  constructor(scene: Phaser.Scene) {
    super(scene, 10, 10);
    scene.add.existing(this);
    this.setScrollFactor(0).setDepth(10_000);
    this.panel = scene.add.graphics();
    const label = (size: number, color: string, serif = false) => scene.add.text(0, 0, '', {
      fontFamily: serif ? interfaceTheme.fonts.heading : interfaceTheme.fonts.body, fontSize: size, color,
    });
    this.title = label(20, interfaceTheme.colors.ink, true);
    this.mission = label(10, interfaceTheme.colors.muted);
    this.progress = label(10, interfaceTheme.colors.paper).setOrigin(1, 0);
    this.detail = label(10, interfaceTheme.colors.muted);
    this.goal = label(13, interfaceTheme.colors.ink);
    this.add([this.panel, this.title, this.mission, this.progress, this.detail, this.goal]);
    for (let index = 0; index < 4; index++) {
      this.labels.push(label(10, interfaceTheme.colors.muted));
      this.values.push(label(22, interfaceTheme.colors.ink, true));
    }
    this.add([...this.labels, ...this.values]);
  }

  override getBounds(output = new Phaser.Geom.Rectangle()) {
    return output.setTo(this.x, this.y, this.width, this.height);
  }

  render(state: GameState, mission: MissionDefinition | null, mode: HudMode, audio: boolean, width: number, compact: boolean, playback?: CombatPlayback) {
    const view = createCellarHudView(state, mission, mode, audio, playback);
    const key = JSON.stringify([view, width, compact]);
    if (key === this.lastKey) return;
    this.lastKey = key;
    const narrow = width < 336;
    const dense = compact || width < 400;
    const baseHeight = dense ? narrow ? 94 : 104 : 138;
    this.goal.setVisible(!compact).setPosition(12, baseHeight + 10).setWordWrapWidth(width - 24).setText(view.goal);
    const partyHeight = compact||state.phase==='run-won'||state.phase==='game-over' ? 0 : 48;
    const height = (compact ? baseHeight : baseHeight + 24 + this.goal.height) + partyHeight;
    this.setSize(width, height);
    this.text = [view.title, view.mission, view.progress, ...view.resources.map(resource => `${resource.label} ${resource.value}`), view.detail, ...(!compact ? [view.goal] : [])].join('\n');
    const g = this.panel.clear();
    g.fillStyle(0x080f0c, .4).fillRoundedRect(0, 3, width, height, 12);
    g.fillStyle(0x22372b, .98).fillRoundedRect(0, 0, width, height, 12);
    g.lineStyle(1, 0x9b865d, .7).strokeRoundedRect(.5, .5, width - 1, height - 1, 12);
    g.lineStyle(1, 0xe4c98b, .2).lineBetween(14, 2, width - 14, 2);
    if (!compact) g.lineStyle(1, 0x9b865d, .3).lineBetween(12, baseHeight + 1, width - 12, baseHeight + 1);
    this.title.setPosition(12, dense ? 7 : 12).setFontSize(dense ? narrow ? 16 : 18 : 25).setText(view.title);
    this.mission.setPosition(12, dense ? 28 : 43).setFontSize(dense ? 10 : 12).setText(this.fit(view.mission, width - 26, this.mission));
    this.progress.setPosition(width - 12, dense ? 12 : 21).setFontSize(dense ? 9 : 11).setText(view.progress.replace(' · ', state.survival ? ' · Raid ' : ' · Wave '));
    this.title.setText(this.fit(view.title, width - 36 - this.progress.width, this.title));
    const gap = dense ? 5 : 8, left = 8;
    const cardWidth = (width - left * 2 - gap * 3) / 4;
    const top = dense ? narrow ? 39 : 43 : 65, cardHeight = dense ? narrow ? 36 : 38 : 47;
    for (const [index, resource] of view.resources.entries()) {
      const x = left + index * (cardWidth + gap);
      g.fillStyle(0x14251d, .85).fillRoundedRect(x, top, cardWidth, cardHeight, 6);
      g.lineStyle(1, resource.color, .25).strokeRoundedRect(x, top, cardWidth, cardHeight, 6);
      this.labels[index].setFontSize(dense ? 10 : 11).setPosition(x + 7, top + 3).setText(resource.label);
      const value = this.values[index].setScale(1).setFontSize(resource.value.length > 4 ? 16 : dense ? narrow ? 16 : 18 : 25)
        .setPosition(x + 26, top + (dense ? 16 : 17)).setText(resource.value);
      value.setScale(Math.min(1, Math.max(1, cardWidth - 31) / value.width));
      this.drawIcon(g, resource.id, x + 14, top + (dense ? narrow ? 25 : 27 : 33), resource.color);
    }
    this.detail.setPosition(12, dense ? narrow ? 78 : 87 : 119).setFontSize(dense ? 10 : 11).setText(this.fit(view.detail, width - 24, this.detail));
    const waves = state.survival ? survivalGoal(state) : mission?.winCondition.wavesRequired ?? 7;
    g.fillStyle(0x15281f).fillRoundedRect(12, height - 4, width - 24, 2, 1);
    if (state.wave > 0) g.fillStyle(0xd4b476).fillRoundedRect(12, height - 4, (width - 24) * Math.min(1, state.wave / waves), 2, 1);
  }

  private fit(value: string, width: number, text: Phaser.GameObjects.Text) {
    text.setText(value);
    if (text.width <= width) return value;
    let end = value.length;
    do { end--; text.setText(value.slice(0, end).trimEnd() + '…'); } while (end > 0 && text.width > width);
    return text.text;
  }

  private drawIcon(g: Phaser.GameObjects.Graphics, kind: string, x: number, y: number, color: number) {
    g.fillStyle(color).lineStyle(1, 0xf4e6c9, .5);
    if (kind === 'loot') {
      g.fillEllipse(x, y, 13, 10).strokeEllipse(x, y, 13, 10);
      g.lineStyle(1, 0x77562f).lineBetween(x - 2, y - 3, x - 2, y + 2);
    } else if (kind === 'materials') {
      g.fillRoundedRect(x - 7, y - 5, 12, 5, 1).fillRoundedRect(x - 4, y + 1, 12, 5, 1);
      g.lineStyle(1, 0x61472e).lineBetween(x - 4, y - 2, x + 4, y - 2);
    } else if (kind === 'rumor') {
      g.fillRoundedRect(x - 7, y - 6, 14, 10, 3).fillTriangle(x - 4, y + 2, x + 1, y + 2, x - 4, y + 7);
      g.fillStyle(0x14251d).fillCircle(x - 3, y - 1, 1).fillCircle(x, y - 1, 1).fillCircle(x + 3, y - 1, 1);
    } else {
      g.fillStyle(0xf2e5ce).fillEllipse(x, y + 1, 11, 10);
      g.fillStyle(color).fillTriangle(x, y - 2, x - 7, y - 9, x - 1, y - 7).fillTriangle(x, y - 2, x + 6, y - 10, x + 2, y - 3);
    }
  }
}
