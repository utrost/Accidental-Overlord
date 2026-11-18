import Phaser from 'phaser';
import { interfaceTheme } from '../ui/interfaceTheme';

type SurfaceKind = 'button' | 'notice' | 'planning' | 'helper' | 'legend';
type Surface = { id: number; text: Phaser.GameObjects.Text; kind: SurfaceKind };

const colors = Object.fromEntries(Object.entries(interfaceTheme.colors).map(([name, value]) => [name, Number.parseInt(value.slice(1), 16)]));

/** One bounded decoration layer. Text bounds remain the complete input shield. */
export class InterfaceChrome {
  readonly graphics: Phaser.GameObjects.Graphics;
  private surfaces = new Set<Surface>();
  private lastKey = '';
  private nextId = 0;

  constructor(scene: Phaser.Scene) {
    this.graphics = scene.add.graphics().setScrollFactor(0).setDepth(9_999);
    scene.cameras.main.ignore(this.graphics);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  get count() { return this.surfaces.size; }

  track(text: Phaser.GameObjects.Text, kind: SurfaceKind) {
    text.setBackgroundColor('rgba(0,0,0,0)');
    const surface = { id: this.nextId++, text, kind };
    this.surfaces.add(surface);
    text.once(Phaser.GameObjects.Events.DESTROY, () => this.surfaces.delete(surface));
    if (kind === 'button') {
      text.on('pointerover', () => text.setData('interfaceHover', true));
      text.on('pointerout', () => text.setData('interfaceHover', false));
    }
    return text;
  }

  render() {
    const visible = [...this.surfaces].filter(({ text }) => text.visible && text.text);
    const key = JSON.stringify(visible.map(({ id, text, kind }) => [id, kind, text.x, text.y, text.width, text.height, text.getData('interfaceState'), text.getData('interfaceHover')]));
    if (key === this.lastKey) return;
    this.lastKey = key;
    const g = this.graphics.clear();
    for (const { text, kind } of visible) {
      const { x, y, width, height } = text.getBounds();
      const state = text.getData('interfaceState') as string | undefined;
      const selected = state === 'selected', pending = state === 'pending', disabled = state === 'disabled';
      const highlighted = selected || pending;
      const hover = !disabled && text.getData('interfaceHover');
      const fill = pending ? colors.warning : selected ? colors.brass : kind === 'planning' || hover ? colors.raised : colors.forest;
      const edge = highlighted ? colors.paper : hover ? colors.brass : colors.edge;
      text.setColor(highlighted ? interfaceTheme.colors.darkInk : disabled ? interfaceTheme.colors.quiet : interfaceTheme.colors.ink);
      g.fillStyle(fill, .98).fillRoundedRect(x, y, width, height, 7);
      g.lineStyle(highlighted || hover ? 2 : 1, edge, disabled ? .45 : .85).strokeRoundedRect(x + 1, y + 1, width - 2, height - 2, 6);
      g.lineStyle(1, highlighted ? colors.paper : colors.brass, .24).lineBetween(x + 8, y + 3, x + width - 8, y + 3);
      if (kind !== 'button') {
        g.fillStyle(kind === 'planning' ? colors.brass : colors.edge, .8).fillRoundedRect(x + 2, y + 7, 2, Math.max(1, height - 14), 1);
      } else if (selected) {
        // A checked corner keeps selection distinct in monochrome too.
        g.lineStyle(2, colors.darkInk).lineBetween(x + 5, y + 8, x + 8, y + 11).lineBetween(x + 8, y + 11, x + 13, y + 5);
      } else if (pending) {
        g.lineStyle(2, colors.darkInk).lineBetween(x + 7, y + 5, x + 7, y + 10);
        g.fillStyle(colors.darkInk).fillCircle(x + 7, y + 13, 1);
      } else if (disabled) {
        g.lineStyle(1, colors.quiet, .65).lineBetween(x + 5, y + 8, x + 12, y + 8);
      }
    }
  }

  destroy() {
    this.surfaces.clear();
    this.graphics.destroy();
  }
}
