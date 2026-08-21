import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../simulation/state';
import { createWavePreviewView } from './wavePreviewView';

describe('wave preview view model', () => {
  it('summarizes the next basic fighter wave during prep', () => {
    const state = createInitialGameState();

    const preview = createWavePreviewView(state);

    expect(preview.summary).toBe('Next wave: 3 heroes — 3 fighters.');
    expect(preview.bark).toBe('Bark: Bootprints in the carrot beds. Fighters are coming to thump the Turnip Box.');
    expect(preview.reason).toBe('Why: Wave 1, Rumor 0, no Treasury, no armed traps, no evidence tiles.');
  });

  it('previews one thief when the next wave can target Treasury', () => {
    const state = createInitialGameState();
    state.wave = 1;
    state.resources.rumor = 4;
    state.rooms[0][1] = 'treasury';

    const preview = createWavePreviewView(state);

    expect(preview.summary).toBe('Next wave: 4 heroes — 3 fighters, 1 thief.');
    expect(preview.bark).toBe('Bark: Someone bragged about the shiny boxes. Thieves are coming for Treasury Loot.');
    expect(preview.reason).toBe('Why: Wave 2, effective Rumor 5 after Treasury pressure, 1 Treasury, no armed traps, 1 evidence tile.');
  });

  it('previews extra specialists at higher Rumor when matching targets exist', () => {
    const state = createInitialGameState();
    state.wave = 3;
    state.resources.rumor = 13;
    state.rooms[0][1] = 'treasury';
    state.rooms[0][2] = 'treasury';
    state.traps[0][3] = { kind: 'spike-trap', usesRemaining: 1 };
    state.traps[0][4] = { kind: 'spike-trap', usesRemaining: 1 };

    const preview = createWavePreviewView(state);

    expect(preview.summary).toBe('Next wave: 7 heroes — 2 fighters, 2 thieves, 2 scouts, 1 inspector.');
    expect(preview.bark).toBe('Bark: The cellar looks organized. An Inspector is coming to file Rumor +1 evidence citations before escaping with paperwork.');
    expect(preview.reason).toBe('Why: Wave 4, effective Rumor 16 after Treasury pressure, 2 Treasuries, 2 armed traps, 4 evidence tiles; Inspector evidence can file Rumor +1 before escape.');
  });

  it('counts only reachable specialist targets so disconnected bait does not attract specialists', () => {
    const state = createInitialGameState();
    state.wave = 3;
    state.resources.rumor = 13;
    state.tiles[5][5].kind = 'dug';
    state.tiles[6][6].kind = 'dug';
    state.rooms[5][5] = 'treasury';
    state.traps[6][6] = { kind: 'spike-trap', usesRemaining: 1 };

    const preview = createWavePreviewView(state);

    expect(preview.summary).toBe('Next wave: 6 heroes — 6 fighters.');
    expect(preview.bark).toBe('Bark: Rumor is loud, but the bait is hidden. Fighters are marching at the turnips.');
    expect(preview.reason).toBe('Why: Wave 4, effective Rumor 14 after Treasury pressure, no reachable Treasury (1 total), no reachable armed traps (1 total), no reachable evidence tiles (2 total).');
  });

  it('hides during active waves and game over', () => {
    const active = createInitialGameState();
    active.phase = 'wave-active';
    const gameOver = createInitialGameState();
    gameOver.phase = 'game-over';

    expect(createWavePreviewView(active).summary).toBe('');
    expect(createWavePreviewView(active).bark).toBe('');
    expect(createWavePreviewView(gameOver).summary).toBe('');
    expect(createWavePreviewView(gameOver).bark).toBe('');
  });
});
