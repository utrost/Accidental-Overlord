import { createHeroIntentView } from '../ui/heroIntentView';
import type { CreatureKind, HeroState } from '../simulation/state';

export type EntitySilhouette = 'hooded-diamond' | 'shield-kite' | 'shield-wall' | 'scout-triangle' | 'inspector-square' | 'low-slung-rat' | 'pointed-goblin' | 'round-fungus' | 'long-neck-goose' | 'robed-priest';

export type EntitySpriteSpec = {
  yOffset: number;
  depthOffset: number;
  silhouette: EntitySilhouette;
};

export type HeroLabelSpec = {
  text: string;
  color: string;
  yOffset: number;
  depthOffset: number;
};

export type HeroPresentationSpec = {
  sprite: EntitySpriteSpec;
  label: HeroLabelSpec;
};

export type CreaturePresentationSpec = EntitySpriteSpec & {
  pulseScale: number;
  pulseDurationMs: number;
};

export type MovePresentationTarget = 'hero' | 'hero-label' | 'creature';

export type MovePresentationSpec = {
  yOffset: number;
  depthOffset: number;
  durationMs: number;
};

const heroSilhouettes: Record<HeroState['kind'], EntitySilhouette> = {
  priest:'robed-priest',
  shieldbearer:'shield-wall',
  fighter: 'shield-kite',
  thief: 'hooded-diamond',
  scout: 'scout-triangle',
  inspector: 'inspector-square',
};

const creatureSilhouettes: Record<CreatureKind, EntitySilhouette> = {
  goose:'long-neck-goose',
  rat: 'low-slung-rat',
  fungus: 'round-fungus',
  goblin: 'pointed-goblin',
};

export function createHeroPresentationSpec(hero: HeroState): HeroPresentationSpec {
  const marker = createHeroIntentView(hero);
  return {
    sprite: {
      yOffset: 0,
      depthOffset: 2000,
      silhouette: heroSilhouettes[hero.kind],
    },
    label: {
      text: marker.label,
      color: marker.labelColor,
      yOffset: -65,
      depthOffset: 2600,
    },
  };
}

export function createCreaturePresentationSpec(kind: CreatureKind): CreaturePresentationSpec {
  return {
    yOffset: 0,
    depthOffset: 2500,
    silhouette: creatureSilhouettes[kind],
    pulseScale: 1.025,
    pulseDurationMs: kind === 'goblin' ? 520 : 720,
  };
}

export function createMovePresentationSpec(target: MovePresentationTarget): MovePresentationSpec {
  if (target === 'hero-label') return { yOffset: -65, depthOffset: 2600, durationMs: 180 };
  if (target === 'hero') return { yOffset: 0, depthOffset: 2500, durationMs: 180 };
  return { yOffset: 0, depthOffset: 2500, durationMs: 180 };
}
