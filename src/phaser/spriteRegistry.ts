export type DestroyableSprite = { destroy: () => void };

export class SpriteRegistry<TSprite extends DestroyableSprite> {
  private readonly sprites = new Map<string, TSprite>();

  set(id: string, sprite: TSprite): void {
    const existing = this.sprites.get(id);
    if (existing && existing !== sprite) existing.destroy();
    this.sprites.set(id, sprite);
  }

  get(id: string): TSprite | undefined {
    return this.sprites.get(id);
  }

  destroy(id: string): void {
    const sprite = this.sprites.get(id);
    if (!sprite) return;
    sprite.destroy();
    this.sprites.delete(id);
  }

  destroyAll(): void {
    for (const id of this.sprites.keys()) this.destroy(id);
  }
}
