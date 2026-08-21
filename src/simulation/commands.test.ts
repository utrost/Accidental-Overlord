import { describe, expect, it } from 'vitest';
import { creatureDefinitions } from '../content/creatures';
import { roomDefinitions } from '../content/rooms';
import { trapDefinitions } from '../content/traps';
import { GUARD_ZONE_MATERIAL_COST } from '../gameLogic';
import { applyGameCommand } from './commands';
import { createInitialGameState } from './state';

describe('applyGameCommand', () => {
  it('applies dig commands through validation and returns a player message', () => {
    const state = createInitialGameState();
    const before = { ...state.resources };

    const result = applyGameCommand(state, { type: 'dig', row: 1, col: 0 });

    expect(result).toMatchObject({ ok: true });
    expect(result.message).toContain('Dug');
    expect(state.tiles[1][0].kind).toBe('dug');
    expect(state.resources).toEqual({ loot: before.loot - 1, materials: before.materials + 2, rumor: before.rumor + 1 });
  });

  it('applies seal commands by spending materials, closing plain corridors, and preserving dig resources', () => {
    const state = createInitialGameState();
    state.resources.materials = 3;
    const beforeLoot = state.resources.loot;
    const beforeRumor = state.resources.rumor;

    const result = applyGameCommand(state, { type: 'seal', row: 10, col: 8 });

    expect(result).toEqual({
      ok: true,
      message: 'Corridor sealed. -2 Materials. Heroes can still reach the Turnip Box.',
      events: [{ type: 'message', text: 'Corridor sealed. -2 Materials. Heroes can still reach the Turnip Box.' }],
    });
    expect(state.tiles[10][8].kind).toBe('rock');
    expect(state.resources).toMatchObject({ loot: beforeLoot, materials: 1, rumor: beforeRumor });
  });

  it('rejects seal commands that would cut the Turnip route without mutating terrain', () => {
    const state = createInitialGameState();
    state.resources.materials = 3;

    const result = applyGameCommand(state, { type: 'seal', row: 0, col: 1 });

    expect(result).toEqual({
      ok: false,
      reason: 'turnip-route-blocked',
      message: 'Turnip route must stay open.',
      events: [{ type: 'message', text: 'Turnip route must stay open.' }],
    });
    expect(state.tiles[0][1].kind).toBe('dug');
    expect(state.resources.materials).toBe(3);
  });

  it('rejects invalid placement commands without mutating resources', () => {
    const state = createInitialGameState();
    const before = { ...state.resources };

    const result = applyGameCommand(state, { type: 'place-trap', row: 2, col: 2, trap: 'spike-trap' });

    expect(result).toEqual({ ok: false, reason: 'not-dug', message: 'Need dug earth for a Spike Trap.', events: [{ type: 'message', text: 'Need dug earth for a Spike Trap.' }] });
    expect(state.traps[2][2]).toBeNull();
    expect(state.resources).toEqual(before);
  });

  it('rejects remote dig commands without mutating resources or terrain', () => {
    const state = createInitialGameState();
    const before = { ...state.resources };

    const result = applyGameCommand(state, { type: 'dig', row: 5, col: 5 });

    expect(result).toEqual({
      ok: false,
      reason: 'not-adjacent-to-dungeon',
      message: 'Dig from an existing corridor or room.',
      events: [{ type: 'message', text: 'Dig from an existing corridor or room.' }],
    });
    expect(state.tiles[5][5].kind).toBe('rock');
    expect(state.resources).toEqual(before);
  });

  it('places rooms, guard zones, and traps with existing economy rules', () => {
    const state = createInitialGameState();
    state.resources.materials = 12;

    expect(applyGameCommand(state, { type: 'place-room', row: 0, col: 1, room: 'treasury' })).toMatchObject({ ok: true });
    expect(applyGameCommand(state, { type: 'place-guard-zone', row: 0, col: 2 })).toMatchObject({ ok: true });
    expect(applyGameCommand(state, { type: 'place-trap', row: 0, col: 3, trap: 'spike-trap' })).toMatchObject({ ok: true });

    expect(state.rooms[0][1]).toBe('treasury');
    expect(state.guardZones[0][2]).toEqual({ row: 0, col: 2, radius: 3, capacity: 1 });
    expect(state.traps[0][3]).toEqual({ kind: 'spike-trap', usesRemaining: trapDefinitions['spike-trap'].usesPerWave });
    expect(state.resources.materials).toBe(12 - roomDefinitions.treasury.materialCost - GUARD_ZONE_MATERIAL_COST - trapDefinitions['spike-trap'].materialCost);
  });

  it('places a closed Door by spending materials', () => {
    const state = createInitialGameState();
    state.resources.materials = 2;

    const result = applyGameCommand(state, { type: 'place-door', row: 10, col: 8 });

    expect(result).toEqual({
      ok: true,
      message: 'Door built. -2 Materials. Closed to most heroes; thieves and wave-4 veteran fighters can open it during a wave.',
      events: [{ type: 'message', text: 'Door built. -2 Materials. Closed to most heroes; thieves and wave-4 veteran fighters can open it during a wave.' }],
    });
    expect(state.doors[10][8]).toEqual({ state: 'closed' });
    expect(state.resources.materials).toBe(0);
  });

  it('describes connected Treasury clusters and their wave pressure when expanding a vault', () => {
    const state = createInitialGameState();
    state.resources.materials = 8;

    const first = applyGameCommand(state, { type: 'place-room', row: 0, col: 1, room: 'treasury' });
    const second = applyGameCommand(state, { type: 'place-room', row: 0, col: 2, room: 'treasury' });

    expect(first).toMatchObject({ ok: true });
    expect(first.message).toContain('Vault cluster: 1 tile');
    expect(first.message).toContain('+1 Rumor pressure at wave start');
    expect(second).toMatchObject({ ok: true });
    expect(second.message).toContain('Vault cluster: 2 connected tiles');
    expect(second.message).toContain('+3 Rumor pressure at wave start');
    expect(second.message).toContain('+1 vault pressure bonus');
  });

  it('places rats with caller-provided ids and inferred guard-zone home', () => {
    const state = createInitialGameState();
    state.resources.materials = 2;
    applyGameCommand(state, { type: 'place-guard-zone', row: 0, col: 1 });
    const beforeLoot = state.resources.loot;

    const result = applyGameCommand(state, { type: 'place-creature', row: 0, col: 2, creature: 'rat' }, { entityId: 'rat-42' });

    expect(result).toMatchObject({ ok: true, placedCreature: { id: 'rat-42', kind: 'rat', row: 0, col: 2, home: { row: 0, col: 1, radius: 3, capacity: 1 } } });
    expect(state.creatures).toHaveLength(1);
    expect(state.creatures[0].hp).toBe(creatureDefinitions.rat.hp);
    expect(state.resources.loot).toBe(beforeLoot - (creatureDefinitions.rat.cost.loot ?? 0));
  });

  it('reroutes new rats away from a full covering guard zone to the nearest open zone', () => {
    const state = createInitialGameState();
    const fullZone = { row: 0, col: 1, radius: 3, capacity: 1 };
    const openZone = { row: 0, col: 8, radius: 3, capacity: 1 };
    state.guardZones[0][1] = fullZone;
    state.guardZones[0][8] = openZone;
    state.creatures = [{ id: 'rat-old', kind: 'rat', row: 0, col: 1, hp: 3, cooldown: 0, home: fullZone }];

    const result = applyGameCommand(state, { type: 'place-creature', row: 0, col: 2, creature: 'rat' }, { entityId: 'rat-new' });

    expect(result).toMatchObject({ ok: true, placedCreature: { id: 'rat-new', home: openZone } });
    expect(result.message).toBe('Rat stationed for guard zone 0,8 because closer zones are full. It will walk home and respond inside that territory.');
  });

  it('leaves new rats unguarded when every guard zone is at capacity', () => {
    const state = createInitialGameState();
    const fullZone = { row: 0, col: 1, radius: 3, capacity: 1 };
    state.guardZones[0][1] = fullZone;
    state.creatures = [{ id: 'rat-old', kind: 'rat', row: 0, col: 1, hp: 3, cooldown: 0, home: fullZone }];

    const result = applyGameCommand(state, { type: 'place-creature', row: 0, col: 2, creature: 'rat' }, { entityId: 'rat-new' });

    expect(result).toMatchObject({ ok: true, placedCreature: { id: 'rat-new', home: undefined } });
    expect(result.message).toBe('Rat stationed without a guard zone because all zones are full. It will fight autonomously if heroes pass nearby.');
  });

  it('rejects placement commands in terminal run phases without mutating state', () => {
    const state = createInitialGameState();
    state.phase = 'run-won';
    const before = { ...state.resources };

    const result = applyGameCommand(state, { type: 'dig', row: 1, col: 0 });

    expect(result).toEqual({
      ok: false,
      reason: 'terminal-phase',
      message: 'The run is over. Press C or RESET before changing the cellar.',
      events: [{ type: 'message', text: 'The run is over. Press C or RESET before changing the cellar.' }],
    });
    expect(state.tiles[1][0].kind).toBe('rock');
    expect(state.resources).toEqual(before);
  });

  it('rejects direct goblin placement instead of silently creating a rat', () => {
    const state = createInitialGameState();
    const beforeLoot = state.resources.loot;

    const result = applyGameCommand(state, { type: 'place-creature', row: 0, col: 1, creature: 'goblin' });

    expect(result).toEqual({ ok: false, reason: 'unsupported-creature', message: 'That creature cannot be directly stationed yet.', events: [{ type: 'message', text: 'That creature cannot be directly stationed yet.' }] });
    expect(state.creatures).toHaveLength(0);
    expect(state.resources.loot).toBe(beforeLoot);
  });

  it('manually rearms a fired spike trap by spending reset materials', () => {
    const state = createInitialGameState();
    state.traps[0][1] = { kind: 'spike-trap', usesRemaining: 0 };
    state.resources.materials = 1;

    const result = applyGameCommand(state, { type: 'rearm-trap', row: 0, col: 1 });

    expect(result).toMatchObject({ ok: true });
    expect(result.message).toContain('rearmed');
    expect(state.traps[0][1]).toEqual({ kind: 'spike-trap', usesRemaining: trapDefinitions['spike-trap'].usesPerWave });
    expect(state.resources.materials).toBe(0);
  });

  it('rejects manual trap rearm when no trap exists, trap is armed, or materials are short', () => {
    const state = createInitialGameState();
    state.traps[0][1] = { kind: 'spike-trap', usesRemaining: 1 };
    state.traps[0][2] = { kind: 'spike-trap', usesRemaining: 0 };
    state.resources.materials = 0;

    expect(applyGameCommand(state, { type: 'rearm-trap', row: 0, col: 3 })).toMatchObject({ ok: false, reason: 'no-trap-present' });
    expect(applyGameCommand(state, { type: 'rearm-trap', row: 0, col: 1 })).toMatchObject({ ok: false, reason: 'trap-already-armed' });
    expect(applyGameCommand(state, { type: 'rearm-trap', row: 0, col: 2 })).toMatchObject({ ok: false, reason: 'insufficient-materials' });
  });
});
