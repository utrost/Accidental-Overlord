import { describe, expect, it } from 'vitest';
import { HEART, HERO_ENTRY, findPath, getRatCapacity } from '../gameLogic';
import { applyUnlockedGameCommand } from './commands';
import { createGameStateForMission, playableMissionDefinitions, resolveRunUnlockedActions } from './missions';
import type { PlacementCommand } from './placement';
import { advanceRuntime, createRuntimeClock, runtimeOptionsForMission, startRuntimeWave } from './runtime';
import type { GameState } from './state';

function random(seed: number) {
  let value = seed;
  return () => { value = (Math.imul(value, 1664525) + 1013904223) >>> 0; return value / 2 ** 32; };
}

function assertRunInvariants(state: GameState) {
  expect(state.resources.loot).toBeGreaterThanOrEqual(0);
  expect(state.resources.materials).toBeGreaterThanOrEqual(0);
  // Independently treat every Door as rock: an ordinary route must remain.
  const closed = state.tiles.map(row => row.map(tile => state.doors[tile.row][tile.col] ? { ...tile, kind: 'rock' as const } : tile));
  expect(findPath(closed, HERO_ENTRY.row, HERO_ENTRY.col, HEART.row, HEART.col).length).toBeGreaterThan(0);
  for (const row of state.tiles) for (const tile of row) {
    if (!state.doors[tile.row][tile.col]) continue;
    expect(state.rooms[tile.row][tile.col]).toBeNull();
    expect(state.traps[tile.row][tile.col]).toBeNull();
    expect(state.guardZones[tile.row][tile.col]).toBeNull();
  }
  expect(state.creatures.length).toBeLessThanOrEqual(getRatCapacity(state.rooms));
  for (const zone of state.guardZones.flat()) if (zone) {
    const assigned = state.creatures.filter(creature => creature.home?.row === zone.row && creature.home.col === zone.col);
    expect(assigned.length).toBeLessThanOrEqual(zone.capacity);
  }
}

describe('deterministic legal command sequences', () => {
  it.each(playableMissionDefinitions())('$id preserves ownership, resources, overlay and route invariants across mixed commands and waves', mission => {
    let successful = 0, rejected = 0, waves = 0;
    for (const seed of [17, 31, 73]) {
      const pick = random(seed);
      let state = createGameStateForMission(mission.id)!;
      for (let attempt = 0; attempt < 80; attempt++) {
        if (state.phase === 'game-over' || state.phase === 'run-won') state = createGameStateForMission(mission.id)!;
        if (attempt % 12 === 11) {
          const clock = createRuntimeClock();
          expect(startRuntimeWave(state, clock, mission)).not.toBeNull();
          for (let frame = 0; frame < 200 && state.phase === 'wave-active'; frame++) advanceRuntime(state, clock, .35, runtimeOptionsForMission(mission));
          expect(state.phase).not.toBe('wave-active');
          assertRunInvariants(state); waves++;
          continue;
        }
        const floor = state.tiles.flat().filter(tile => tile.kind === 'dug');
        const rock = state.tiles.flat().filter(tile => tile.kind === 'rock'
          && [[tile.row-1,tile.col],[tile.row+1,tile.col],[tile.row,tile.col-1],[tile.row,tile.col+1]]
            .some(([r,c]) => state.tiles[r]?.[c] && state.tiles[r][c].kind !== 'rock'));
        const target = floor[Math.floor(pick()*floor.length)];
        const dig = rock[Math.floor(pick()*rock.length)] ?? target;
        const candidates: PlacementCommand[] = [
          { type: 'dig', row: dig.row, col: dig.col },
          { type: 'seal', row: target.row, col: target.col },
          { type: 'place-door', row: target.row, col: target.col },
          { type: 'place-room', room: 'treasury', row: target.row, col: target.col },
          { type: 'place-room', room: 'lair', row: target.row, col: target.col },
          { type: 'place-trap', trap: 'spike-trap', row: target.row, col: target.col },
          { type: 'place-guard-zone', row: target.row, col: target.col },
          { type: 'place-creature', creature: 'rat', row: target.row, col: target.col },
          { type: 'rearm-trap', row: target.row, col: target.col },
        ];
        const command = candidates[Math.floor(pick()*candidates.length)];
        const before = structuredClone(state);
        const result = applyUnlockedGameCommand(state, command, resolveRunUnlockedActions(mission, state), { entityId: `sequence-${seed}-${attempt}` });
        if (result.ok) successful++;
        else { expect(state).toEqual(before); rejected++; }
        assertRunInvariants(state);
      }
    }
    expect(successful).toBeGreaterThan(0);
    expect(rejected).toBeGreaterThan(0);
    expect(waves).toBe(18);
  });
});
