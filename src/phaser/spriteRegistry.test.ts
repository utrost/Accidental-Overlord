import { describe, expect, it } from 'vitest';
import { SpriteRegistry } from './spriteRegistry';

describe('SpriteRegistry', () => {
  it('stores, retrieves, and removes renderer objects by entity id', () => {
    const registry = new SpriteRegistry<{ destroyed: boolean; destroy: () => void }>();
    const sprite = { destroyed: false, destroy() { this.destroyed = true; } };

    registry.set('hero-1', sprite);

    expect(registry.get('hero-1')).toBe(sprite);
    expect(registry.get('missing')).toBeUndefined();

    registry.destroy('hero-1');

    expect(sprite.destroyed).toBe(true);
    expect(registry.get('hero-1')).toBeUndefined();
  });

  it('destroys an existing sprite when replacing the same entity id', () => {
    const registry = new SpriteRegistry<{ destroyed: boolean; destroy: () => void }>();
    const first = { destroyed: false, destroy() { this.destroyed = true; } };
    const second = { destroyed: false, destroy() { this.destroyed = true; } };

    registry.set('hero-1', first);
    registry.set('hero-1', second);

    expect(first.destroyed).toBe(true);
    expect(registry.get('hero-1')).toBe(second);
    expect(second.destroyed).toBe(false);
  });

  it('can clear all tracked sprites', () => {
    const registry = new SpriteRegistry<{ destroyed: boolean; destroy: () => void }>();
    const first = { destroyed: false, destroy() { this.destroyed = true; } };
    const second = { destroyed: false, destroy() { this.destroyed = true; } };
    registry.set('a', first);
    registry.set('b', second);

    registry.destroyAll();

    expect(first.destroyed).toBe(true);
    expect(second.destroyed).toBe(true);
    expect(registry.get('a')).toBeUndefined();
    expect(registry.get('b')).toBeUndefined();
  });
});
