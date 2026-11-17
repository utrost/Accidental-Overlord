// Historical UI fixtures: bypass mission unlocks deliberately; never balance evidence.
import { applyGameCommand, type CommandResult } from './commands';
import type { GameState } from './state';

export function applyPostWaveDefenseUpgrade(state: GameState): CommandResult[] {
  return [
    ...digPostWaveSpur(state),
    applyGameCommand(state, { type: 'place-room', row: 2, col: 6, room: 'lair' }),
    applyGameCommand(state, { type: 'place-trap', row: 2, col: 7, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'place-trap', row: 1, col: 6, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'place-creature', row: 2, col: 6, creature: 'rat' }, { entityId: 'recipe-rat-3' }),
    applyGameCommand(state, { type: 'place-room', row: 2, col: 8, room: 'lair' }),
  ];
}

export function applyTrapHeavyUpgrade(state: GameState): CommandResult[] {
  return [
    ...digPostWaveSpur(state),
    applyGameCommand(state, { type: 'place-trap', row: 1, col: 6, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'place-trap', row: 2, col: 6, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'place-trap', row: 2, col: 7, trap: 'spike-trap' }),
  ];
}

export function applySecondPostWaveDefenseUpgrade(state: GameState): CommandResult[] {
  return [
    applyGameCommand(state, { type: 'dig', row: 3, col: 8 }),
    applyGameCommand(state, { type: 'place-room', row: 3, col: 8, room: 'lair' }),
    applyGameCommand(state, { type: 'place-creature', row: 2, col: 7, creature: 'rat' }, { entityId: 'recipe-rat-4' }),
    applyGameCommand(state, { type: 'place-creature', row: 1, col: 6, creature: 'rat' }, { entityId: 'recipe-rat-5' }),
  ];
}

export function applyThirdPostWaveDefenseUpgrade(state: GameState): CommandResult[] {
  return [
    applyGameCommand(state, { type: 'dig', row: 3, col: 7 }),
    applyGameCommand(state, { type: 'place-room', row: 3, col: 7, room: 'lair' }),
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 6, creature: 'rat' }, { entityId: 'recipe-rat-6' }),
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 7, creature: 'rat' }, { entityId: 'recipe-rat-7' }),
    applyGameCommand(state, { type: 'place-creature', row: 0, col: 8, creature: 'rat' }, { entityId: 'recipe-rat-8' }),
  ];
}

export function applyFourthPostWaveDefenseUpgrade(state: GameState): CommandResult[] {
  return [
    applyGameCommand(state, { type: 'dig', row: 4, col: 7 }),
    applyGameCommand(state, { type: 'dig', row: 4, col: 8 }),
    applyGameCommand(state, { type: 'dig', row: 4, col: 9 }),
    applyGameCommand(state, { type: 'dig', row: 3, col: 9 }),
    applyGameCommand(state, { type: 'place-room', row: 4, col: 7, room: 'lair' }),
    applyGameCommand(state, { type: 'place-room', row: 4, col: 8, room: 'lair' }),
    applyGameCommand(state, { type: 'rearm-trap', row: 1, col: 6 }),
    applyGameCommand(state, { type: 'place-trap', row: 0, col: 9, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'place-trap', row: 0, col: 10, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'place-trap', row: 1, col: 10, trap: 'spike-trap' }),
    applyGameCommand(state, { type: 'place-creature', row: 1, col: 10, creature: 'rat' }, { entityId: 'recipe-rat-9' }),
    applyGameCommand(state, { type: 'place-creature', row: 2, col: 10, creature: 'rat' }, { entityId: 'recipe-rat-10' }),
    applyGameCommand(state, { type: 'place-creature', row: 3, col: 9, creature: 'rat' }, { entityId: 'recipe-rat-11' }),
  ];
}

export function applyTreasuryHeavyUpgrade(state: GameState): CommandResult[] {
  return [
    ...digPostWaveSpur(state),
    applyGameCommand(state, { type: 'place-room', row: 2, col: 6, room: 'treasury' }),
    applyGameCommand(state, { type: 'place-room', row: 2, col: 7, room: 'treasury' }),
  ];
}

function digPostWaveSpur(state: GameState): CommandResult[] {
  return [
    applyGameCommand(state, { type: 'dig', row: 1, col: 6 }),
    applyGameCommand(state, { type: 'dig', row: 2, col: 6 }),
    applyGameCommand(state, { type: 'dig', row: 2, col: 7 }),
    applyGameCommand(state, { type: 'dig', row: 2, col: 8 }),
  ];
}
