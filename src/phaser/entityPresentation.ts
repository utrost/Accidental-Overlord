import { creatureDefinitions } from '../content/creatures';
import { heroDefinitions } from '../content/heroes';
import { createHeroIntentView } from '../ui/heroIntentView';
import type { CreatureKind, HeroState } from '../simulation/state';

export type EntitySilhouette = 'circle' | 'hooded-diamond' | 'shield-kite' | 'scout-triangle' | 'inspector-square' | 'low-slung-rat' | 'pointed-goblin';

export type EntitySpriteSpec = {
  fillColor: number;
  strokeColor: number;
  radius: number;
  yOffset: number;
  depthOffset: number;
  silhouette: EntitySilhouette;
};

export type SilhouettePoint = { x: number; y: number };
export type EntitySilhouetteAccent =
  | { kind: 'line'; from: SilhouettePoint; to: SilhouettePoint }
  | { kind: 'dot'; at: SilhouettePoint; radius: number }
  | { kind: 'tail'; from: SilhouettePoint; to: SilhouettePoint };

export type EntitySilhouettePlan = {
  body: SilhouettePoint[];
  accent?: EntitySilhouetteAccent;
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
  inspector: 'inspector-square',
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

function point(x: number, y: number): SilhouettePoint {
  return { x: Math.round(x), y: Math.round(y) };
}

export function createEntitySilhouettePlan(silhouette: EntitySilhouette, radius: number): EntitySilhouettePlan {
  if (silhouette === 'shield-kite') {
    return {
      body: [point(0, -radius), point(radius * 0.9, -radius * 0.35), point(radius * 0.5, radius * 0.9), point(0, radius * 1.25), point(-radius * 0.5, radius * 0.9), point(-radius * 0.9, -radius * 0.35)],
      accent: { kind: 'line', from: point(0, -radius * 0.75), to: point(0, radius * 0.85) },
    };
  }
  if (silhouette === 'hooded-diamond') {
    return {
      body: [point(0, -radius * 1.25), point(radius * 0.85, -radius * 0.1), point(0, radius * 1.25), point(-radius * 0.85, -radius * 0.1)],
      accent: { kind: 'line', from: point(-radius * 0.35, -radius * 0.15), to: point(radius * 0.35, -radius * 0.15) },
    };
  }
  if (silhouette === 'scout-triangle') {
    return {
      body: [point(0, -radius * 1.2), point(radius, radius * 0.9), point(0, radius * 0.55), point(-radius, radius * 0.9)],
      accent: { kind: 'dot', at: point(0, -radius * 0.1), radius: Math.max(2, Math.round(radius * 0.22)) },
    };
  }
  if (silhouette === 'inspector-square') {
    return {
      body: [point(-radius, -radius), point(radius, -radius), point(radius, radius), point(-radius, radius)],
      accent: { kind: 'line', from: point(-radius * 0.55, -radius * 0.25), to: point(radius * 0.55, -radius * 0.25) },
    };
  }
  if (silhouette === 'low-slung-rat') {
    return {
      body: [point(-radius * 1.15, radius * 0.25), point(-radius * 0.35, -radius * 0.65), point(radius * 0.9, -radius * 0.45), point(radius * 1.25, radius * 0.35), point(radius * 0.25, radius * 0.9), point(-radius * 0.9, radius * 0.75)],
      accent: { kind: 'tail', from: point(-radius, radius * 0.45), to: point(-radius * 1.65, radius * 0.8) },
    };
  }
  if (silhouette === 'pointed-goblin') {
    return {
      body: [point(0, -radius * 1.5), point(radius, -radius * 0.25), point(radius * 0.65, radius), point(-radius * 0.65, radius), point(-radius, -radius * 0.25)],
      accent: { kind: 'line', from: point(-radius * 0.5, -radius * 0.1), to: point(radius * 0.5, -radius * 0.1) },
    };
  }
  return {
    body: [point(0, -radius), point(radius, 0), point(0, radius), point(-radius, 0)],
  };
}
