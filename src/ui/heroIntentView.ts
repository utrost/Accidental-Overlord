import { heroDefinitions } from '../content/heroes';
import { HEART, type HeroKind } from '../gameLogic';
import type { SimEvent } from '../simulation/events';
import { boxPoint } from '../simulation/board';
import type { GameState, HeroState } from '../simulation/state';

export type HeroIntentView = {
  label: 'F' | 'T' | 'S' | 'I' | 'P' | 'B';
  intent: 'Delivery crate' | 'Turnip Box' | 'Treasury' | 'Trap' | 'Evidence' | 'Escape' | 'Party support';
  labelColor: string;
};

export type EscapeAftermathView = {
  message: string;
};

const labels: Record<HeroKind, HeroIntentView['label']> = {
  priest:'P',
  shieldbearer:'B',
  fighter: 'F',
  thief: 'T',
  scout: 'S',
  inspector: 'I',
};

export function createHeroIntentView(hero: HeroState,state?:GameState): HeroIntentView {
  return {
    label: labels[hero.kind],
    intent: getIntent(hero,state),
    labelColor: `#${heroDefinitions[hero.kind].presentation.strokeColor.toString(16).padStart(6, '0')}`,
  };
}

export function createThreatSummary(heroes: HeroState[]): string {
  if (heroes.length === 0) return 'Threats: none';

  const counts: Record<HeroKind, number> = { fighter: 0, thief: 0, scout: 0, inspector: 0, priest:0, shieldbearer:0 };
  let escaping = 0;
  for (const hero of heroes) {
    counts[hero.kind] += 1;
    if (hero.escaping) escaping += 1;
  }

  const parts = [
    counts.shieldbearer > 0 ? `B:${counts.shieldbearer}` : '',
    counts.priest > 0 ? `P:${counts.priest}` : '',
    counts.fighter > 0 ? `F:${counts.fighter}` : '',
    counts.thief > 0 ? `T:${counts.thief}` : '',
    counts.scout > 0 ? `S:${counts.scout}` : '',
    counts.inspector > 0 ? `I:${counts.inspector}` : '',
    escaping > 0 ? `Esc:${escaping}` : '',
  ].filter(Boolean);

  return `Threats: ${parts.join(' ')}`;
}

export function createEscapeAftermathView(event: Extract<SimEvent, { type: 'hero-escaped' }>): EscapeAftermathView {
  const rumorText = `Rumor +${event.rumorDelta}`;
  if (event.heroKind === 'scout') {
    return { message: `Scout escaped after mapping the traps. ${rumorText}: the village learns which floor spikes are real.` };
  }
  if (event.heroKind === 'fighter') {
    return { message: `Fighter fled at low morale. ${rumorText}: surviving heroes now know the cellar fights back.` };
  }
  if (event.heroKind === 'inspector') {
    return { message: `Inspector escaped with evidence. ${rumorText}: the village now suspects zoning violations under the turnips.` };
  }
  if (event.stolenLoot > 0) {
    return { message: `Thief escaped with ${event.stolenLoot} Loot. ${rumorText}: greed spreads, and future parties expect treasure.` };
  }
  return { message: `Thief escaped empty-handed. ${rumorText}: even a failed robbery becomes a tavern story.` };
}

function getIntent(hero: HeroState,state?:GameState): HeroIntentView['intent'] {
  if (hero.escaping) return 'Escape';
  if (hero.kind==='priest' && (hero.supportRemaining??0)>0) return 'Party support';
  if(state?.delivery&&hero.objective.row===state.delivery.at.row&&hero.objective.col===state.delivery.at.col)return 'Delivery crate';
  const box=state?boxPoint(state):HEART;
  if (hero.objective.row === box.row && hero.objective.col === box.col) return 'Turnip Box';
  if (hero.kind === 'thief') return 'Treasury';
  if (hero.kind === 'scout') return 'Trap';
  if (hero.kind === 'inspector') return 'Evidence';
  return 'Turnip Box';
}
