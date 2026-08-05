import type { HeroKind } from '../gameLogic';
import type { HeroState } from '../simulation/state';

export type HeroIntentView = {
  label: 'F' | 'T' | 'S';
  intent: 'Turnip Box' | 'Treasury' | 'Trap' | 'Escape';
  labelColor: string;
};

const labels: Record<HeroKind, HeroIntentView['label']> = {
  fighter: 'F',
  thief: 'T',
  scout: 'S',
};

const labelColors: Record<HeroKind, string> = {
  fighter: '#d7f0ff',
  thief: '#fff0b3',
  scout: '#f0d5ff',
};

export function createHeroIntentView(hero: HeroState): HeroIntentView {
  return {
    label: labels[hero.kind],
    intent: getIntent(hero),
    labelColor: labelColors[hero.kind],
  };
}

export function createThreatSummary(heroes: HeroState[]): string {
  if (heroes.length === 0) return 'Threats: none';

  const counts: Record<HeroKind, number> = { fighter: 0, thief: 0, scout: 0 };
  let escaping = 0;
  for (const hero of heroes) {
    counts[hero.kind] += 1;
    if (hero.escaping) escaping += 1;
  }

  const parts = [
    counts.fighter > 0 ? `F:${counts.fighter}` : '',
    counts.thief > 0 ? `T:${counts.thief}` : '',
    counts.scout > 0 ? `S:${counts.scout}` : '',
    escaping > 0 ? `Esc:${escaping}` : '',
  ].filter(Boolean);

  return `Threats: ${parts.join(' ')}`;
}

function getIntent(hero: HeroState): HeroIntentView['intent'] {
  if (hero.escaping) return 'Escape';
  if (hero.kind === 'thief') return 'Treasury';
  if (hero.kind === 'scout') return 'Trap';
  return 'Turnip Box';
}
