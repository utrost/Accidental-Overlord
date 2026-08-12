import { creatureDefinitions } from '../content/creatures';
import { heroDefinitions } from '../content/heroes';
import { createHeroIntentView } from '../ui/heroIntentView';
import type { CreatureKind, HeroState } from '../simulation/state';

export type EntitySilhouette = 'circle' | 'hooded-diamond' | 'shield-kite' | 'scout-triangle' | 'low-slung-rat' | 'pointed-goblin';

export type EntitySpriteSpec = {
  fillColor: number;
  strokeColor: number;
  radius: number;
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
  fighter: 'shield-kite',
  thief: 'hooded-diamond',
  scout: 'scout-triangle',
};

const creatureSilhouettes: Record<CreatureKind, EntitySilhouette> = {
  rat: 'low-slung-rat',
  goblin: 'pointed-goblin',
};

export function createHeroPresentationSpec(hero: HeroState): HeroPresentationSpec {
  const definition = heroDefinitions[hero.kind];
  const marker = createHeroIntentView(hero);
  return {
    sprite: {
      fillColor: definition.presentation.color,
      strokeColor: definition.presentation.strokeColor ?? 0xffffff,
      radius: 8,
      yOffset: -12,
      depthOffset: 2000,
      silhouette: heroSilhouettes[hero.kind],
    },
    label: {
      text: marker.label,
      color: marker.labelColor,
      yOffset: -25,
      depthOffset: 2600,
    },
  };
}

export function createCreaturePresentationSpec(kind: CreatureKind): CreaturePresentationSpec {
  const definition = creatureDefinitions[kind];
  return {
    fillColor: definition.presentation.color,
    strokeColor: definition.presentation.strokeColor ?? 0xffffff,
    radius: kind === 'goblin' ? 8 : 9,
    yOffset: -10,
    depthOffset: 2500,
    silhouette: creatureSilhouettes[kind],
    pulseScale: kind === 'goblin' ? 1.08 : 1.12,
    pulseDurationMs: kind === 'goblin' ? 520 : 720,
  };
}

export function createMovePresentationSpec(target: MovePresentationTarget): MovePresentationSpec {
  if (target === 'hero-label') return { yOffset: -25, depthOffset: 2600, durationMs: 180 };
  if (target === 'hero') return { yOffset: -11, depthOffset: 2500, durationMs: 180 };
  return { yOffset: -10, depthOffset: 2500, durationMs: 180 };
}
