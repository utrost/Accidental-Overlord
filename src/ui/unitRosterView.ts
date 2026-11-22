import {defenderName,defenderRecord} from './cellarCharacters';
import { heroDefinitions } from '../content/heroes';
import { creatureDefinitions } from '../content/creatures';
import type { GridPoint } from '../gameLogic';
import type { ModalView, UnitCard } from '../phaser/modalPresenter';
import { storybookAssets } from '../phaser/storybookAssets';
import { effectiveCapacity, effectiveCreature } from '../simulation/effectiveRules';
import type { GameState } from '../simulation/state';
import { createCreatureInspectionLine, createHeroInspectionLine, heroHealthMaximum } from './entityInspectionView';

export type RosterGroup = 'intruders' | 'defenders';
const MAX_CARDS = 64;

/** Find a moving unit by identity at activation time, never by a stale snapshot tile. */
export function resolveRosterTarget(state: GameState, group: RosterGroup, id: string): GridPoint | null {
  const entity = group === 'intruders' ? state.heroes.find(h => h.id === id) : state.creatures.find(c => c.id === id);
  return entity ? { row: entity.row, col: entity.col } : null;
}

export function createUnitRosterView(state: GameState, group: RosterGroup, options: { paused?: boolean; feedback?: string } = {}): ModalView {
  const active = state.phase === 'wave-active';
  const terminal = state.phase === 'game-over' || state.phase === 'run-won';
  const stripLabel = (line: string, label: string) => line.startsWith(`${label} · `) ? line.slice(label.length + 3) : line;
  const units: UnitCard[] = group === 'intruders' ? state.heroes.map(hero => {
    const label = heroDefinitions[hero.kind].label;
    return { title: label, position: `Tile ${hero.row},${hero.col}`, image: { path: storybookAssets[hero.kind].path, alt: '' },
      health: { value: Math.max(0, hero.hp), maximum: heroHealthMaximum(state, hero) },
      detail: stripLabel(createHeroInspectionLine(state, hero), label),
      action: { id: `roster:focus:intruders:${hero.id}`, label: `FIND ${label.toUpperCase()}` } };
  }) : [...state.creatures].sort((a, b) => a.hp / effectiveCreature(state, a.kind).hp - b.hp / effectiveCreature(state, b.kind).hp || a.id.localeCompare(b.id)).map(creature => {
    const definition = effectiveCreature(state, creature.kind), label = creatureDefinitions[creature.kind].label;
    return { title: label, position: `${defenderName(state,creature)} · Tile ${creature.row},${creature.col}`, image: { path: storybookAssets[creature.kind].path, alt: '' },
      health: { value: Math.max(0, creature.hp), maximum: definition.hp },
      detail: `${stripLabel(createCreatureInspectionLine(state, creature), label)} ${defenderRecord(state,creature.id)}`,
      action: { id: `roster:focus:defenders:${creature.id}`, label: `FIND ${label.toUpperCase()}` } };
  });
  const waiting = Math.max(0, state.heroesScheduled - state.heroesSpawnedThisWave);
  return {
    kind: 'view', closeLabel: active && options.paused ? 'Return to paused combat' : 'Return to the cellar',
    title: 'Cellar roster', subtitle: `${state.heroes.length} intruders · ${state.creatures.length}/${effectiveCapacity(state)} defenders${group === 'defenders' ? ' · wounded first' : ''}`,
    body: [
      ...(options.feedback ? [options.feedback] : []),
      active ? options.paused ? 'Combat is paused. Find a unit to inspect its current position. Back keeps combat paused; K / SPACE or RESUME returns to the fight.' : 'This is a snapshot; combat continues. Refresh to see the current occupants.'
        : terminal ? 'The run has ended. Review the remaining occupants or return to RESULTS.' : 'Preparation snapshot. Find follows the selected unit’s current position; refresh after returning defenders or new arrivals.',
      ...(active && waiting ? [`${waiting} more ${waiting === 1 ? 'visitor is' : 'visitors are'} scheduled to arrive in this battle.`] : []),
      ...(!units.length ? [group === 'intruders' ? 'No intruders are in the cellar. Visitors appear here when they arrive.' : 'No defenders are in the cellar. Current inhabitants appear here after they enter.'] : []),
      ...(units.length > MAX_CARDS ? [`Showing ${MAX_CARDS} occupants; ${units.length - MAX_CARDS} additional units remain available through map inspection.`] : []),
    ],
    units: units.slice(0, MAX_CARDS),
    navigation: [
      { id: 'roster:intruders', label: `INTRUDERS · ${state.heroes.length}`, selected: group === 'intruders' },
      { id: 'roster:defenders', label: `DEFENDERS · ${state.creatures.length}`, selected: group === 'defenders' },
      { id: `roster:refresh:${group}`, label: 'REFRESH' },
      { id: `guide:${group}`, label: 'ROLE GUIDE' },
    ],
    buttonLabel: active && options.paused ? 'RETURN · KEEP PAUSED' : 'RETURN TO THE CELLAR',
    actions: terminal ? [{ id: 'battle:results', label: 'BACK TO RESULTS' }] : [{ id: 'battle:planning', label: 'BACK TO PLANNING' }],
  };
}
