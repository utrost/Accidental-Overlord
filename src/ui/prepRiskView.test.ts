import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../simulation/state';
import { createPrepRiskView } from './prepRiskView';

describe('createPrepRiskView', () => {
  it('summarizes no risk when there is no Treasury or trap maintenance', () => {
    const state = createInitialGameState();

    expect(createPrepRiskView(state).summary).toBe('Prep: no Treasury risk; no trap maintenance.');
  });

  it('summarizes Loot at risk from Treasury tiles', () => {
    const state = createInitialGameState();
    state.rooms[0][1] = 'treasury';
    state.resources.loot = 7;

    expect(createPrepRiskView(state).summary).toContain('Risk: 7 Loot in 1 Treasury');
  });

  it('summarizes armed and fired traps plus Materials needed to rearm', () => {
    const state = createInitialGameState();
    state.traps[0][1] = { kind: 'spike-trap', usesRemaining: 1 };
    state.traps[0][2] = { kind: 'spike-trap', usesRemaining: 0 };
    state.traps[0][3] = { kind: 'spike-trap', usesRemaining: 0 };

    expect(createPrepRiskView(state).summary).toContain('Traps: 1 armed / 2 fired — need 2 Materials to fully rearm');
  });

  it('warns when the next wave can include Scouts and reachable armed traps exist', () => {
    const state = createInitialGameState();
    state.wave = 4;
    state.traps[0][1] = { kind: 'spike-trap', usesRemaining: 1 };

    expect(createPrepRiskView(state).summary).toContain('Scout risk: Scouts target reachable armed traps next wave');
  });

  it('warns about Inspector citations when the roster includes Inspectors and evidence is reachable', () => {
    const state = createInitialGameState();
    state.wave = 6;
    state.resources.rumor = 0;
    state.rooms[0][1] = 'treasury';
    state.traps[0][2] = { kind: 'spike-trap', usesRemaining: 1 };
    state.guardZones[0][3] = { row: 0, col: 3, radius: 3, capacity: 1 };

    expect(createPrepRiskView(state).summary)
      .toContain('Inspector risk: 3 reachable evidence tiles can file Rumor +1 citations; guard the evidence and exit routes before wave 7');
  });

  it('warns when the next wave can include veteran fighters that breach closed Doors', () => {
    const state = createInitialGameState();
    state.wave = 3;
    state.doors[0][1] = { state: 'closed' };
    state.doors[10][8] = { state: 'open' };

    expect(createPrepRiskView(state).summary)
      .toContain('Door risk: 1 closed Door can be opened by Thieves or veteran Fighters next wave');
  });

  it('keeps Door breach risk quiet before wave 4 and when every Door is already open', () => {
    const early = createInitialGameState();
    early.wave = 1;
    early.doors[0][1] = { state: 'closed' };

    const openOnly = createInitialGameState();
    openOnly.wave = 3;
    openOnly.doors[0][1] = { state: 'open' };

    expect(createPrepRiskView(early).summary).not.toContain('Door risk');
    expect(createPrepRiskView(openOnly).summary).not.toContain('Door risk');
  });

  it('keeps Inspector risk quiet before the late-wave Rumor threshold', () => {
    const state = createInitialGameState();
    state.wave = 3;
    state.resources.rumor = 11;
    state.traps[0][2] = { kind: 'spike-trap', usesRemaining: 1 };

    expect(createPrepRiskView(state).summary).not.toContain('Inspector risk');
  });

  it('summarizes open and occupied Lair beds when Lairs exist', () => {
    const state = createInitialGameState();
    state.rooms[0][1] = 'lair';
    state.rooms[0][2] = 'lair';
    state.guardZones[0][2] = { row: 0, col: 2, radius: 3, capacity: 1 };
    state.creatures = [
      { id: 'rat-1', kind: 'rat', row: 0, col: 1, hp: 3, cooldown: 0 },
    ];

    expect(createPrepRiskView(state).summary).toContain('Lair beds: 1 occupied / 1 open — 1 guarded, 0 unguarded');
  });

  it('uses a short Lair bed summary in compact prep risk text', () => {
    const state = createInitialGameState();
    state.rooms[0][1] = 'lair';
    state.rooms[0][2] = 'lair';
    state.creatures = [
      { id: 'rat-1', kind: 'rat', row: 0, col: 1, hp: 3, cooldown: 0 },
    ];

    const summary = createPrepRiskView(state, { compact: true }).summary;

    expect(summary).toContain('Lair: 1/2 beds used; 1 open, unguarded');
    expect(summary).not.toContain('Goblins prefer guarded open beds');
    expect(summary).not.toContain('rats use any open Lair');
  });

  it('creates tile labels for Lair bed availability and occupation', () => {
    const state = createInitialGameState();
    state.rooms[0][1] = 'lair';
    state.rooms[0][2] = 'lair';
    state.guardZones[0][2] = { row: 0, col: 2, radius: 3, capacity: 1 };
    state.creatures = [
      { id: 'rat-1', kind: 'rat', row: 0, col: 1, hp: 3, cooldown: 0 },
    ];

    expect(createPrepRiskView(state).tileLabels).toContainEqual({ row: 0, col: 1, text: 'RAT BED', color: '#d7c1a3' });
    expect(createPrepRiskView(state).tileLabels).toContainEqual({ row: 0, col: 2, text: 'GOB BED', color: '#9bd78e' });
  });

  it('creates tile labels for Treasury risk and fired trap maintenance', () => {
    const state = createInitialGameState();
    state.rooms[0][1] = 'treasury';
    state.traps[0][2] = { kind: 'spike-trap', usesRemaining: 0 };
    state.resources.loot = 5;

    expect(createPrepRiskView(state).tileLabels).toEqual([
      { row: 0, col: 1, text: 'RISK 5', color: '#ffd86b' },
      { row: 0, col: 2, text: 'REARM 1M', color: '#b8b1ff' },
    ]);
  });

  it('labels armed traps as route-cost tiles when specialists can path around them next wave', () => {
    const state = createInitialGameState();
    state.wave = 4;
    state.traps[0][1] = { kind: 'spike-trap', usesRemaining: 1 };

    expect(createPrepRiskView(state).tileLabels).toContainEqual({
      row: 0,
      col: 1,
      text: 'PATH +',
      color: '#ff8f70',
    });
  });

  it('labels reachable closed Doors as veteran breach risk before wave 4+', () => {
    const state = createInitialGameState();
    state.wave = 3;
    state.doors[0][1] = { state: 'closed' };

    expect(createPrepRiskView(state).tileLabels).toContainEqual({
      row: 0,
      col: 1,
      text: 'CAN OPEN',
      color: '#d2b6ff',
    });
  });

  it('does not warn or label unreachable armed traps as specialist pressure', () => {
    const state = createInitialGameState();
    state.wave = 4;
    state.tiles[6][6].kind = 'dug';
    state.traps[6][6] = { kind: 'spike-trap', usesRemaining: 1 };

    const view = createPrepRiskView(state);

    expect(view.summary).not.toContain('Scout risk');
    expect(view.tileLabels).not.toContainEqual({
      row: 6,
      col: 6,
      text: 'PATH +',
      color: '#ff8f70',
    });
  });
});
